import supertest from 'supertest';
import app from '../../app';
import { pool } from '../helpers/test_helper';

const request = supertest(app);

describe('API Endpoints', () => {
  let userToken: string;
  let userId: number;
  let productId: number;
  let orderId: number;

  // Clean database before all tests
  beforeAll(async () => {
    await pool.query('DELETE FROM order_products');
    await pool.query('DELETE FROM orders');
    await pool.query('DELETE FROM products');
    await pool.query('DELETE FROM users');
  });

afterAll(async () => {
  await pool.query('DELETE FROM order_products');
  await pool.query('DELETE FROM orders');
  await pool.query('DELETE FROM products');
  await pool.query('DELETE FROM users');
});

  // ----------------- USERS -----------------
  it('POST /api/users - create user', async () => {
    const res = await request.post('/api/users').send({
      firstName: 'API',
      lastName: 'User',
      password: 'password123',
    });

    expect([200, 400]).toContain(res.status);

    if (res.status === 200) {
      expect(res.body.token).toBeDefined();
      expect(res.body.user.id).toBeDefined();
      userId = res.body.user.id;
      userToken = res.body.token;
    }
  });

  it('POST /api/users/authenticate - login user', async () => {
    const res = await request.post('/api/users/authenticate').send({
      firstName: 'API',
      password: 'password123',
    });

    expect(res.status).toBe(200);
    expect(res.body.token).toBeDefined();
    userToken = res.body.token;

    if (!userId && res.body.user) {
      userId = res.body.user.id;
    }
  });

  it('GET /api/users - get all users', async () => {
    const res = await request
      .get('/api/users')
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBeTrue();
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('GET /api/users/:id - get user by id', async () => {
    const res = await request
      .get(`/api/users/${userId}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.id).toBe(userId);
  });

  // ----------------- PRODUCTS -----------------
  it('POST /api/products - create product', async () => {
    const res = await request
      .post('/api/products')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        name: 'Test Product',
        price: 99.99,
        category: 'Electronics',
      });

    expect(res.status).toBe(200);
    expect(res.body.id).toBeDefined();
    productId = res.body.id;
  });

  it('GET /api/products - get all products', async () => {
    const res = await request.get('/api/products');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBeTrue();
    expect(res.body.length).toBeGreaterThan(0);
  });

  it('GET /api/products/:id - get product by id', async () => {
    const res = await request.get(`/api/products/${productId}`);
    expect(res.status).toBe(200);
    expect(res.body.id).toBe(productId);
  });

  it('GET /api/products/category/:category - get products by category', async () => {
    const res = await request.get('/api/products/category/Electronics');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBeTrue();
    expect(res.body.length).toBeGreaterThan(0);
    res.body.forEach((p: any) =>
      expect(p.category).toBe('Electronics')
    );
  });

  it('GET /api/products/top/popular - get top products', async () => {
    const res = await request.get('/api/products/top/popular');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBeTrue();
  });

  // ----------------- ORDERS -----------------
  it('POST /api/orders - create order', async () => {
    const res = await request
      .post('/api/orders')
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        user_id: userId,
        status: 'active',
      });

    expect(res.status).toBe(200);
    expect(res.body.id).toBeDefined();
    orderId = res.body.id;
  });

  it('POST /api/orders/:order_id/products - add product to order', async () => {
    const res = await request
      .post(`/api/orders/${orderId}/products`)
      .set('Authorization', `Bearer ${userToken}`)
      .send({
        product_id: productId,
        quantity: 2,
      });

    expect(res.status).toBe(200);
    expect(res.body.order_id).toBe(orderId);
    expect(res.body.product_id).toBe(productId);
  });

  it('GET /api/orders/current/:user_id - get current order', async () => {
    const res = await request
      .get(`/api/orders/current/${userId}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(res.body.user_id).toBe(userId);
    expect(res.body.status).toBe('active');
  });

  it('GET /api/orders/completed/:user_id - get completed orders', async () => {
    // غيّر الـ status للـ complete
    await pool.query('UPDATE orders SET status = $1 WHERE id = $2', [
      'complete',
      orderId,
    ]);

    const res = await request
      .get(`/api/orders/completed/${userId}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBeTrue();
    expect(res.body.some((o: any) => o.status === 'complete')).toBeTrue();
  });
});
