import request from 'supertest';
import buildApp from '../app.js';

export function makeApp() {
  return buildApp();
}

export async function registerUser(app, { name, email, password, role }) {
  return request(app).post('/api/auth/register').send({ name, email, password, role });
}

export async function verifyAndLogin(app, User, { email, password }) {
  const user = await User.findOne({ email });
  user.emailVerified = true;
  user.emailVerifyToken = null;
  await user.save();
  const res = await request(app).post('/api/auth/login').send({ email, password });
  return { token: res.body.token, user: res.body.user };
}
