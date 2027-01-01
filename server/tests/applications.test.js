require('dotenv').config();
const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../app');
const Application = require('../models/Application');

beforeAll(async () => {
  if (!process.env.TEST_MONGO_URI) {
    throw new Error('TEST_MONGO_URI must be set in .env to run tests safely');
  }
  await mongoose.connect(process.env.TEST_MONGO_URI);
});

beforeEach(async () => {
  await Application.deleteMany({});
});

afterAll(async () => {
  await mongoose.connection.close();
});

describe('JobTrackr API', () => {
  test('POST /api/applications creates an application (201)', async () => {
    const res = await request(app).post('/api/applications').send({
      company: 'Google',
      role: 'SWE Intern',
      status: 'Applied',
      link: 'https://careers.google.com',
      notes: 'Referred by alumni',
    });

    expect(res.statusCode).toBe(201);
    expect(res.body.company).toBe('Google');
    expect(res.body.role).toBe('SWE Intern');
    expect(res.body.status).toBe('Applied');
  });

  test('POST /api/applications rejects missing required fields or bad URL (400)', async () => {
    const missingRes = await request(app).post('/api/applications').send({
      company: 'Meta',
    });
    expect(missingRes.statusCode).toBe(400);

    const badUrlRes = await request(app).post('/api/applications').send({
      company: 'Meta',
      role: 'Frontend Intern',
      link: 'not-a-valid-url',
    });
    expect(badUrlRes.statusCode).toBe(400);
  });

  test('GET /api/applications lists, searches, and filters applications (200)', async () => {
    await Application.create([
      { company: 'Stripe', role: 'Backend Intern', status: 'Interview' },
      { company: 'Spotify', role: 'Data Intern', status: 'Applied' },
    ]);

    const allRes = await request(app).get('/api/applications');
    expect(allRes.statusCode).toBe(200);
    expect(allRes.body).toHaveLength(2);

    const filterRes = await request(app).get('/api/applications?status=Interview');
    expect(filterRes.statusCode).toBe(200);
    expect(filterRes.body).toHaveLength(1);
    expect(filterRes.body[0].company).toBe('Stripe');

    const searchRes = await request(app).get('/api/applications?search=spot');
    expect(searchRes.statusCode).toBe(200);
    expect(searchRes.body).toHaveLength(1);
    expect(searchRes.body[0].company).toBe('Spotify');
  });

  test('PUT /api/applications/:id updates status (200)', async () => {
    const created = await Application.create({
      company: 'Airbnb',
      role: 'Product Intern',
      status: 'Applied',
    });

    const res = await request(app)
      .put(`/api/applications/${created._id}`)
      .send({ status: 'Offer' });

    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('Offer');
  });

  test('DELETE /api/applications/:id deletes application and returns 404 after', async () => {
    const created = await Application.create({
      company: 'Netflix',
      role: 'UI Intern',
    });

    const delRes = await request(app).delete(`/api/applications/${created._id}`);
    expect(delRes.statusCode).toBe(200);

    const getRes = await request(app).get(`/api/applications/${created._id}`);
    expect(getRes.statusCode).toBe(404);
  });

  test('Invalid ID returns 400 and unknown route returns 404', async () => {
    const badIdRes = await request(app).get('/api/applications/not-an-id');
    expect(badIdRes.statusCode).toBe(400);

    const notFoundRes = await request(app).get('/api/unknown-route');
    expect(notFoundRes.statusCode).toBe(404);
  });
});
