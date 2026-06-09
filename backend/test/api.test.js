const request = require('supertest');
const app = require('../app');

test('GET /api/health mengembalikan status API', async () => {
  const res = await request(app).get('/api/health');

  expect(res.statusCode).toBe(200);
  expect(res.body.message).toContain('API Sistem Donasi NGO berjalan');
});

test('POST /api/auth/login menolak input kosong', async () => {
  const res = await request(app).post('/api/auth/login').send({});

  expect(res.statusCode).toBe(400);
  expect(res.body.message).toBeDefined();
});

test('POST /api/auth/register menolak role Koordinator', async () => {
  const res = await request(app).post('/api/auth/register').send({
    name: 'Koordinator Baru',
    email: 'koordinatorbaru@mail.com',
    password: 'Password123!',
    role: 'Koordinator'
  });

  expect(res.statusCode).toBe(400);
});

test('GET /api/programs menolak request tanpa token', async () => {
  const res = await request(app).get('/api/programs');

  expect(res.statusCode).toBe(401);
  expect(res.body.success).toBe(false);
  expect(res.body.message).toBeDefined();
});

test('GET /api/tidak-ada mengembalikan 404', async () => {
  const res = await request(app).get('/api/tidak-ada');

  expect(res.statusCode).toBe(404);
  expect(res.body.success).toBe(false);
  expect(res.body.message).toContain('Endpoint tidak ditemukan');
});