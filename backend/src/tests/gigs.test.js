import request from 'supertest';
import { setupDB, teardownDB, clearDB } from './setup.js';
import buildApp from '../app.js';
import User from '../models/User.js';
import { verifyAndLogin } from './helpers.js';

let app;
beforeAll(async () => {
  await setupDB();
  app = buildApp();
});
afterAll(async () => teardownDB());
afterEach(async () => clearDB());

async function makeStudent() {
  await request(app).post('/api/auth/register').send({
    name: 'Asad',
    email: 'asad@nust.edu.pk',
    password: 'password123',
    role: 'student',
  });
  return verifyAndLogin(app, User, { email: 'asad@nust.edu.pk', password: 'password123' });
}

async function makeClient() {
  await request(app).post('/api/auth/register').send({
    name: 'Client',
    email: 'client@acme.com',
    password: 'password123',
    role: 'client',
  });
  return verifyAndLogin(app, User, { email: 'client@acme.com', password: 'password123' });
}

describe('Gigs', () => {
  test('clients cannot create gigs', async () => {
    const { token } = await makeClient();
    const res = await request(app)
      .post('/api/gigs')
      .set('Authorization', `Bearer ${token}`)
      .send({ title: 'x', description: 'y', price: 10, deliveryDays: 2 });
    expect(res.status).toBe(403);
  });

  test('student creates and lists gig', async () => {
    const { token } = await makeStudent();
    const create = await request(app)
      .post('/api/gigs')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Build a React app',
        description: 'I will build a beautiful React SPA',
        price: 50,
        deliveryDays: 5,
        skills: ['React', 'Tailwind'],
      });
    expect(create.status).toBe(201);

    const list = await request(app).get('/api/gigs');
    expect(list.status).toBe(200);
    expect(list.body.items.length).toBe(1);
    expect(list.body.items[0].title).toMatch(/React/);
  });

  test('filters by skill and price', async () => {
    const { token } = await makeStudent();
    await request(app).post('/api/gigs').set('Authorization', `Bearer ${token}`).send({
      title: 'React',
      description: 'x',
      price: 50,
      deliveryDays: 1,
      skills: ['React'],
    });
    await request(app).post('/api/gigs').set('Authorization', `Bearer ${token}`).send({
      title: 'Node',
      description: 'y',
      price: 200,
      deliveryDays: 1,
      skills: ['Node'],
    });

    const r1 = await request(app).get('/api/gigs?skill=React');
    expect(r1.body.items.length).toBe(1);

    const r2 = await request(app).get('/api/gigs?maxPrice=100');
    expect(r2.body.items.length).toBe(1);
    expect(r2.body.items[0].price).toBe(50);
  });
});
