const request = require('supertest');
const app = require('../app');
const { createTestUser } = require('./testHelpers');

describe('Authentication & Authorization API', () => {
  const validRegistration = {
    name: 'Elena Vance',
    email: 'elena.vance@example.com',
    mobile: '+1-555-0123',
    password: 'Password123',
    confirmPassword: 'Password123',
  };

  it('registers a new customer successfully and defaults role to customer', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validRegistration, role: 'admin' });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe('elena.vance@example.com');
    expect(res.body.data.user.role).toBe('customer');
    expect(res.body.data.user.password).toBeUndefined();
  });

  it('rejects duplicate email registration with 409 Conflict', async () => {
    await request(app).post('/api/auth/register').send(validRegistration);

    const res = await request(app).post('/api/auth/register').send(validRegistration);

    expect(res.status).toBe(409);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/already exists/i);
  });

  it('rejects registration when passwords do not match', async () => {
    const res = await request(app)
      .post('/api/auth/register')
      .send({ ...validRegistration, confirmPassword: 'DifferentPassword123' });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it('logs in an existing user and returns JWT', async () => {
    await request(app).post('/api/auth/register').send(validRegistration);

    const res = await request(app).post('/api/auth/login').send({
      email: validRegistration.email,
      password: validRegistration.password,
    });

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.token).toBeDefined();
    expect(res.body.data.user.email).toBe(validRegistration.email);
  });

  it('rejects login with invalid password', async () => {
    await request(app).post('/api/auth/register').send(validRegistration);

    const res = await request(app).post('/api/auth/login').send({
      email: validRegistration.email,
      password: 'WrongPassword99',
    });

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('rejects unauthenticated access to protected routes', async () => {
    const res = await request(app).get('/api/auth/me');

    expect(res.status).toBe(401);
    expect(res.body.success).toBe(false);
  });

  it('allows authenticated user to access /api/auth/me', async () => {
    const { token, user } = await createTestUser();

    const res = await request(app)
      .get('/api/auth/me')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.email).toBe(user.email);
  });

  it('blocks customer accounts from accessing admin endpoints with 403', async () => {
    const { token } = await createTestUser();

    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${token}`);

    expect(res.status).toBe(403);
    expect(res.body.success).toBe(false);
  });

  it('validates Indian mobile numbers and rejects invalid +91 lengths', async () => {
    const invalidRes = await request(app)
      .post('/api/auth/register')
      .send({
        ...validRegistration,
        email: 'invalid.mobile@example.com',
        mobile: '+91 12345',
      });

    expect(invalidRes.status).toBe(400);
    expect(invalidRes.body.success).toBe(false);

    const validRes = await request(app)
      .post('/api/auth/register')
      .send({
        ...validRegistration,
        email: 'indian.mobile@example.com',
        mobile: '+91 9876543210',
      });

    expect(validRes.status).toBe(201);
    expect(validRes.body.success).toBe(true);
  });
});

