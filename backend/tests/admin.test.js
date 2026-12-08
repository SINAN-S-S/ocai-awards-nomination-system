const request = require('supertest');
const app = require('../app');
const Award = require('../models/Award');
const Nomination = require('../models/Nomination');
const { createTestAdmin, createTestUser } = require('./testHelpers');

describe('Admin Management API', () => {
  let adminToken;
  let customerUser;
  let customerToken;
  let award;
  let nomination;

  beforeEach(async () => {
    const admin = await createTestAdmin();
    adminToken = admin.token;

    const customer = await createTestUser({
      name: 'Rohan Sharma',
      email: 'rohan.sharma@example.com',
    });
    customerUser = customer.user;
    customerToken = customer.token;

    award = await Award.create({
      title: 'STEM Discovery Award',
      description: 'Honors applied research and engineering discoveries.',
      eligibilityCriteria: 'Open to documented STEM contributors.',
      isActive: true,
    });

    nomination = await Nomination.create({
      nominationId: 'OCAI-2026-00001',
      userId: customerUser._id,
      nominationType: 'self',
      nomineeName: 'Rohan Sharma',
      awardId: award._id,
      ageGroup: '18+',
      mobile: '+1-555-0177',
      email: 'rohan.sharma@example.com',
      socialMediaUrl: 'https://github.com/rohan-stem-demo',
      biography:
        'Published low-power microcontroller telemetry software for rural weather stations.',
      status: 'Pending',
    });
  });

  it('returns accurate real-time dashboard statistics', async () => {
    const res = await request(app)
      .get('/api/admin/dashboard')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.stats).toMatchObject({
      totalUsers: 1,
      totalNominations: 1,
      pendingNominations: 1,
      acceptedNominations: 0,
      rejectedNominations: 0,
      totalAwards: 1,
      activeAwards: 1,
    });
  });

  it('fetches paginated nominations with search and status filtering', async () => {
    const res = await request(app)
      .get('/api/admin/nominations?search=OCAI-2026-00001&status=Pending&page=1&limit=10')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].nomineeName).toBe('Rohan Sharma');
    expect(res.body.pagination.totalRecords).toBe(1);
  });

  it('accepts a pending nomination with admin remarks and prevents re-review', async () => {
    const acceptRes = await request(app)
      .patch(`/api/admin/nominations/${nomination._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        status: 'Accepted',
        adminRemarks: 'Verified open-source telemetry repository and rural deployment.',
      });

    expect(acceptRes.status).toBe(200);
    expect(acceptRes.body.data.status).toBe('Accepted');
    expect(acceptRes.body.data.adminRemarks).toBe(
      'Verified open-source telemetry repository and rural deployment.'
    );

    const repeatRes = await request(app)
      .patch(`/api/admin/nominations/${nomination._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        status: 'Rejected',
        adminRemarks: 'Attempted status override.',
      });

    expect(repeatRes.status).toBe(422);
    expect(repeatRes.body.success).toBe(false);
  });

  it('rejects a pending nomination with admin remarks', async () => {
    const rejectRes = await request(app)
      .patch(`/api/admin/nominations/${nomination._id}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        status: 'Rejected',
        adminRemarks: 'Insufficient supporting documentation.',
      });

    expect(rejectRes.status).toBe(200);
    expect(rejectRes.body.data.status).toBe('Rejected');
    expect(rejectRes.body.data.adminRemarks).toBe('Insufficient supporting documentation.');
  });

  it('creates and updates award categories', async () => {
    const createRes = await request(app)
      .post('/api/admin/awards')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Civic Tech Excellence Award',
        description: 'Honors digital public-service tools improving civic transparency.',
        eligibilityCriteria: 'Launched civic software tool.',
        isActive: true,
      });

    expect(createRes.status).toBe(201);
    expect(createRes.body.data.title).toBe('Civic Tech Excellence Award');

    const updateRes = await request(app)
      .patch(`/api/admin/awards/${createRes.body.data._id}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Civic Tech Leadership Award',
        isActive: false,
      });

    expect(updateRes.status).toBe(200);
    expect(updateRes.body.data.title).toBe('Civic Tech Leadership Award');
    expect(updateRes.body.data.isActive).toBe(false);
  });

  it('enforces admin authorization on user management and never exposes passwords', async () => {
    const forbiddenRes = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(forbiddenRes.status).toBe(403);

    const usersRes = await request(app)
      .get('/api/admin/users')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(usersRes.status).toBe(200);
    expect(usersRes.body.data).toHaveLength(1);
    expect(usersRes.body.data[0].email).toBe('rohan.sharma@example.com');
    expect(usersRes.body.data[0].nominationCount).toBe(1);
    expect(usersRes.body.data[0].password).toBeUndefined();

    const userNomsRes = await request(app)
      .get(`/api/admin/users/${customerUser._id}/nominations`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(userNomsRes.status).toBe(200);
    expect(userNomsRes.body.data.nominations).toHaveLength(1);
  });

  it('filters nominations by awardId and handles invalid ObjectId cleanly', async () => {
    const filteredRes = await request(app)
      .get(`/api/admin/nominations?awardId=${award._id}`)
      .set('Authorization', `Bearer ${adminToken}`);

    expect(filteredRes.status).toBe(200);
    expect(filteredRes.body.data).toHaveLength(1);

    const invalidIdRes = await request(app)
      .get('/api/admin/nominations/not-a-valid-id')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(invalidIdRes.status).toBe(400);
    expect(invalidIdRes.body.success).toBe(false);
  });
});

