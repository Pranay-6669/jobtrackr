jest.mock('../models/Application', () => ({
  find: jest.fn(),
  create: jest.fn(),
  findByIdAndUpdate: jest.fn(),
}));

const express = require('express');
const request = require('supertest');
const Application = require('../models/Application');
const {
  getApplications,
  createApplication,
  updateApplication,
} = require('../controllers/applicationController');
const validateApplication = require('../middleware/validateApplication');
const { errorHandler } = require('../middleware/errorHandler');

function makeApp() {
  const app = express();
  app.use(express.json());
  app.get('/api/applications', getApplications);
  app.post('/api/applications', validateApplication(true), createApplication);
  app.put('/api/applications/:id', validateApplication(false), updateApplication);
  app.use(errorHandler);
  return app;
}

beforeEach(() => {
  jest.clearAllMocks();
});

test('treats a parenthesis in search as a literal instead of returning 500', async () => {
  Application.find.mockReturnValue({
    sort: jest.fn().mockResolvedValue([]),
  });

  const response = await request(makeApp())
    .get('/api/applications')
    .query({ search: '(' });

  expect(response.status).toBe(200);
  expect(Application.find).toHaveBeenCalledWith({
    $or: [
      { company: expect.any(RegExp) },
      { role: expect.any(RegExp) },
    ],
  });
});

test('returns 400 for a POST with no body instead of returning 500', async () => {
  const response = await request(makeApp()).post('/api/applications');

  expect(response.status).toBe(400);
  expect(response.body.message).toBe('Company name is required');
  expect(Application.create).not.toHaveBeenCalled();
});

test('reports an invalid appliedDate as a date error, not an invalid ID', async () => {
  const castError = Object.assign(
    new Error('Cast to date failed'),
    { name: 'CastError', path: 'appliedDate', kind: 'Date' }
  );
  Application.findByIdAndUpdate.mockRejectedValue(castError);

  const response = await request(makeApp())
    .put('/api/applications/valid-id')
    .send({ appliedDate: 'not-a-date' });

  expect(response.status).toBe(400);
  expect(response.body).toEqual({ message: 'Invalid appliedDate' });
});