import request from 'supertest';
import { setupDB, teardownDB, clearDB } from './setup.js';
import buildApp from '../app.js';
import User from '../models/User.js';
import { STUDENT_EMAIL_ERROR } from '../utils/emailDomain.js';

let app;

beforeAll(async () => {
  await setupDB();
  app = buildApp();
});
afterAll(async () => teardownDB());
afterEach(async () => clearDB());

describe('Auth: registration', () => {
  test('rejects non-.edu.pk student with exact SRS message', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Bad Student',
      email: 'bad@gmail.com',
      password: 'password123',
      role: 'student',
    });
    expect(res.status).toBe(400);
    expect(res.body.message).toBe(STUDENT_EMAIL_ERROR);
  });

  test('accepts .edu.pk student', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Asad',
      email: 'asad@nust.edu.pk',
      password: 'password123',
      role: 'student',
    });
    expect(res.status).toBe(201);
    expect(res.body.user.emailVerified).toBe(false);
  });

  test('accepts any email for clients', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Client One',
      email: 'client@company.com',
      password: 'password123',
      role: 'client',
    });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('client');
  });

  test('blocks disposable emails', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'Temp',
      email: 'x@mailinator.com',
      password: 'password123',
      role: 'client',
    });
    expect(res.status).toBe(400);
  });

  test('rejects weak passwords', async () => {
    const res = await request(app).post('/api/auth/register').send({
      name: 'X',
      email: 'x@nust.edu.pk',
      password: 'short',
      role: 'student',
    });
    expect(res.status).toBe(400);
  });

  test('prevents duplicate registration', async () => {
    const body = { name: 'Alice Ahmed', email: 'a@nust.edu.pk', password: 'password123', role: 'student' };
    const first = await request(app).post('/api/auth/register').send(body);
    expect(first.status).toBe(201);
    const res = await request(app).post('/api/auth/register').send(body);
    expect(res.status).toBe(409);
  });
});

describe('Auth: login flow', () => {
  test('blocks login before email verification', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Alice Ahmed',
      email: 'a@nust.edu.pk',
      password: 'password123',
      role: 'student',
    });
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'a@nust.edu.pk', password: 'password123' });
    expect(res.status).toBe(403);
  });

  test('login after verification returns JWT and user', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Alice Ahmed',
      email: 'a@nust.edu.pk',
      password: 'password123',
      role: 'student',
    });
    const user = await User.findOne({ email: 'a@nust.edu.pk' });
    user.emailVerified = true;
    await user.save();
    const res = await request(app)
      .post('/api/auth/login')
      .send({ email: 'a@nust.edu.pk', password: 'password123' });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.role).toBe('student');
  });

  test('GET /api/auth/me requires token', async () => {
    const res = await request(app).get('/api/auth/me');
    expect(res.status).toBe(401);
  });
});

describe('Auth: email verification', () => {
  test('verifies account with valid token', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Alice Ahmed',
      email: 'a@nust.edu.pk',
      password: 'password123',
      role: 'student',
    });
    const user = await User.findOne({ email: 'a@nust.edu.pk' });
    const res = await request(app)
      .post('/api/auth/verify-email')
      .send({ email: user.email, token: user.emailVerifyToken });
    expect(res.status).toBe(200);
    expect(res.body.user.emailVerified).toBe(true);
  });

  test('rejects invalid verification token', async () => {
    await request(app).post('/api/auth/register').send({
      name: 'Alice Ahmed',
      email: 'a@nust.edu.pk',
      password: 'password123',
      role: 'student',
    });
    const res = await request(app)
      .post('/api/auth/verify-email')
      .send({ email: 'a@nust.edu.pk', token: 'wrong' });
    expect(res.status).toBe(400);
  });
});
