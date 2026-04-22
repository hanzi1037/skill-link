import request from 'supertest';
import { setupDB, teardownDB, clearDB } from './setup.js';
import buildApp from '../app.js';
import User from '../models/User.js';
import Payment from '../models/Payment.js';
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

describe('Order & escrow flow', () => {
  test('end-to-end: create -> escrow -> deliver -> approve -> receipt', async () => {
    const s = await makeStudent();
    const c = await makeClient();

    // Student creates gig
    const gigRes = await request(app)
      .post('/api/gigs')
      .set('Authorization', `Bearer ${s.token}`)
      .send({ title: 'Logo', description: 'Clean logo', price: 40, deliveryDays: 3 });
    const gigId = gigRes.body.gig._id;

    // Client places order
    const orderRes = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${c.token}`)
      .send({ gigId, requirements: 'Modern look' });
    expect(orderRes.status).toBe(201);
    const orderId = orderRes.body.order._id;
    expect(orderRes.body.payment.status).toBe('pending');

    // Client confirms payment (escrow funded)
    const confirm = await request(app)
      .post(`/api/orders/${orderId}/confirm-payment`)
      .set('Authorization', `Bearer ${c.token}`);
    expect(confirm.status).toBe(200);
    expect(confirm.body.payment.status).toBe('in_escrow');
    expect(confirm.body.order.status).toBe('in_progress');

    // Student delivers
    const deliver = await request(app)
      .post(`/api/orders/${orderId}/deliver`)
      .set('Authorization', `Bearer ${s.token}`)
      .send({ note: 'Here is the logo' });
    expect(deliver.status).toBe(200);
    expect(deliver.body.order.status).toBe('delivered');

    // Client cannot approve with wrong role
    const wrongApprove = await request(app)
      .post(`/api/orders/${orderId}/approve`)
      .set('Authorization', `Bearer ${s.token}`);
    expect(wrongApprove.status).toBe(403);

    // Client approves -> release
    const approve = await request(app)
      .post(`/api/orders/${orderId}/approve`)
      .set('Authorization', `Bearer ${c.token}`);
    expect(approve.status).toBe(200);
    expect(approve.body.payment.status).toBe('released');
    expect(approve.body.order.status).toBe('completed');

    // Receipt PDF available
    const paymentId = approve.body.payment._id;
    const receipt = await request(app)
      .get(`/api/payments/${paymentId}/receipt`)
      .set('Authorization', `Bearer ${c.token}`);
    expect(receipt.status).toBe(200);
    expect(receipt.headers['content-type']).toMatch(/pdf/);

    // Student earnings incremented
    const studentDoc = await User.findOne({ email: 'asad@nust.edu.pk' });
    expect(studentDoc.earningsTotal).toBe(40);
  });

  test('client cannot order own gig (impossible since clients cannot create gigs)', async () => {
    const s = await makeStudent();
    const gig = await request(app)
      .post('/api/gigs')
      .set('Authorization', `Bearer ${s.token}`)
      .send({ title: 'X', description: 'Y', price: 10, deliveryDays: 1 });
    const res = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${s.token}`)
      .send({ gigId: gig.body.gig._id });
    expect(res.status).toBe(403); // student role can't create orders
  });
});

describe('Review flow', () => {
  test('client reviews completed order and student rating updates', async () => {
    const s = await makeStudent();
    const c = await makeClient();
    const gig = await request(app)
      .post('/api/gigs')
      .set('Authorization', `Bearer ${s.token}`)
      .send({ title: 'X', description: 'Y', price: 10, deliveryDays: 1 });
    const order = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${c.token}`)
      .send({ gigId: gig.body.gig._id });
    await request(app)
      .post(`/api/orders/${order.body.order._id}/confirm-payment`)
      .set('Authorization', `Bearer ${c.token}`);
    await request(app)
      .post(`/api/orders/${order.body.order._id}/deliver`)
      .set('Authorization', `Bearer ${s.token}`);
    await request(app)
      .post(`/api/orders/${order.body.order._id}/approve`)
      .set('Authorization', `Bearer ${c.token}`);

    const rev = await request(app)
      .post('/api/reviews')
      .set('Authorization', `Bearer ${c.token}`)
      .send({ orderId: order.body.order._id, rating: 5, comment: 'Great!' });
    expect(rev.status).toBe(201);

    const studentDoc = await User.findOne({ email: 'asad@nust.edu.pk' });
    expect(studentDoc.ratingAvg).toBe(5);
    expect(studentDoc.ratingCount).toBe(1);
  });
});

describe('Chat auth', () => {
  test('returns conversation for parties of order, 403 for strangers', async () => {
    const s = await makeStudent();
    const c = await makeClient();
    const gig = await request(app)
      .post('/api/gigs')
      .set('Authorization', `Bearer ${s.token}`)
      .send({ title: 'X', description: 'Y', price: 10, deliveryDays: 1 });
    const order = await request(app)
      .post('/api/orders')
      .set('Authorization', `Bearer ${c.token}`)
      .send({ gigId: gig.body.gig._id });
    const orderId = order.body.order._id;

    const conv = await request(app)
      .get(`/api/messages/conversations/by-order/${orderId}`)
      .set('Authorization', `Bearer ${c.token}`);
    expect(conv.status).toBe(200);

    // A third user tries to access
    await request(app).post('/api/auth/register').send({
      name: 'Other',
      email: 'other@x.com',
      password: 'password123',
      role: 'client',
    });
    const other = await verifyAndLogin(app, User, {
      email: 'other@x.com',
      password: 'password123',
    });
    const bad = await request(app)
      .get(`/api/messages/conversations/by-order/${orderId}`)
      .set('Authorization', `Bearer ${other.token}`);
    expect(bad.status).toBe(403);
  });
});
