const request = require('supertest');
const app = require('../server');

describe('Feedback API', () => {
  let token;

  beforeAll(async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({
        email: 'admin@example.com',
        password: 'password'
      });
    token = response.body.token;
  });

  test('should create feedback', async () => {
    const response = await request(app)
      .post('/api/feedback')
      .send({
        title: 'Test Feedback',
        description: 'Test Description',
        category: 'bug',
        customer_email: 'test@example.com',
        customer_phone: '1234567890'
      });

    expect(response.status).toBe(201);
    expect(response.body.title).toBe('Test Feedback');
  });

  test('should get feedback with auth', async () => {
    const response = await request(app)
      .get('/api/feedback')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(Array.isArray(response.body)).toBe(true);
  });
});