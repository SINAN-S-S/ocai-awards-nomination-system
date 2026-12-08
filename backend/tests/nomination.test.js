const request = require('supertest');
const app = require('../app');
const Award = require('../models/Award');
const { createTestUser } = require('./testHelpers');

describe('Nomination Business Logic & API', () => {
  let award1;
  let award2;
  let award3;
  let inactiveAward;

  beforeEach(async () => {
    [award1, award2, award3, inactiveAward] = await Award.create([
      {
        title: 'Digital Innovator Award',
        description: 'Recognizes outstanding digital product and software creators.',
        eligibilityCriteria: 'Open to innovators aged 8 and above.',
        isActive: true,
      },
      {
        title: 'Young Changemaker Award',
        description: 'Honors youth driving social and civic community initiatives.',
        eligibilityCriteria: 'Open to community builders.',
        isActive: true,
      },
      {
        title: 'Creative Storytelling Award',
        description: 'Celebrates excellence in visual arts, media, and storytelling.',
        eligibilityCriteria: 'Original portfolio published within two years.',
        isActive: true,
      },
      {
        title: 'Closed Archive Award',
        description: 'Inactive award category not accepting new nominations.',
        eligibilityCriteria: 'Closed for 2026.',
        isActive: false,
      },
    ]);
  });

  function buildPayload(awardId, overrides = {}) {
    return {
      nominationType: 'self',
      nomineeName: 'Jordan Blake',
      awardId: String(awardId),
      ageGroup: '18+',
      mobile: '+1-555-0144',
      email: 'jordan.blake@example.com',
      socialMediaUrl: 'https://linkedin.com/in/jordan-blake-demo',
      biography:
        'Developed a free community mentorship platform connecting 1,200 students with industry mentors.',
      ...overrides,
    };
  }

  it('creates a valid nomination and generates a unique OCAI-2026-XXXXX ID', async () => {
    const { token } = await createTestUser();

    const res1 = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${token}`)
      .send(buildPayload(award1._id));

    expect(res1.status).toBe(201);
    expect(res1.body.success).toBe(true);
    expect(res1.body.data.nominationId).toMatch(/^OCAI-2026-\d{5}$/);
    expect(res1.body.data.status).toBe('Pending');

    const res2 = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${token}`)
      .send(buildPayload(award2._id));

    expect(res2.status).toBe(201);
    expect(res2.body.data.nominationId).toMatch(/^OCAI-2026-\d{5}$/);
    expect(res2.body.data.nominationId).not.toBe(res1.body.data.nominationId);
  });

  it('rejects nomination with missing required fields', async () => {
    const { token } = await createTestUser();

    const res = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${token}`)
      .send({
        nominationType: 'self',
        awardId: String(award1._id),
      });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  it('prevents duplicate nomination by the same user in the same award category', async () => {
    const { token } = await createTestUser();

    const first = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${token}`)
      .send(buildPayload(award1._id));
    expect(first.status).toBe(201);

    const duplicate = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${token}`)
      .send(buildPayload(award1._id));

    expect(duplicate.status).toBe(409);
    expect(duplicate.body.success).toBe(false);
    expect(duplicate.body.message).toMatch(/already submitted/i);
  });

  it('enforces maximum of two distinct award categories per user', async () => {
    const { token } = await createTestUser();

    const first = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${token}`)
      .send(buildPayload(award1._id));
    expect(first.status).toBe(201);

    const second = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${token}`)
      .send(buildPayload(award2._id));
    expect(second.status).toBe(201);

    const third = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${token}`)
      .send(buildPayload(award3._id));

    expect(third.status).toBe(422);
    expect(third.body.success).toBe(false);
    expect(third.body.message).toMatch(/maximum two/i);
  });

  it('requires complete guardian details when nominee ageGroup is 8-17', async () => {
    const { token } = await createTestUser();

    const missingGuardian = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${token}`)
      .send(
        buildPayload(award1._id, {
          nominationType: 'someone_else',
          ageGroup: '8-17',
        })
      );

    expect(missingGuardian.status).toBe(400);
    expect(missingGuardian.body.success).toBe(false);

    const withGuardian = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${token}`)
      .send(
        buildPayload(award1._id, {
          nominationType: 'someone_else',
          ageGroup: '8-17',
          guardianDetails: {
            name: 'Claire Blake',
            relationship: 'Mother',
            mobile: '+1-555-0155',
            email: 'claire.blake@example.com',
          },
        })
      );

    expect(withGuardian.status).toBe(201);
    expect(withGuardian.body.data.guardianDetails.name).toBe('Claire Blake');
  });

  it('rejects nominations for inactive award categories', async () => {
    const { token } = await createTestUser();

    const res = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${token}`)
      .send(buildPayload(inactiveAward._id));

    expect(res.status).toBe(422);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/inactive/i);
  });

  it('isolates customer nominations so users only see their own records', async () => {
    const userA = await createTestUser({ email: 'usera@example.com' });
    const userB = await createTestUser({ email: 'userb@example.com' });

    const createdA = await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userA.token}`)
      .send(buildPayload(award1._id, { nomineeName: 'Nominee Alpha' }));
    expect(createdA.status).toBe(201);

    await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${userB.token}`)
      .send(buildPayload(award2._id, { nomineeName: 'Nominee Beta' }));

    const listA = await request(app)
      .get('/api/nominations/me')
      .set('Authorization', `Bearer ${userA.token}`);

    expect(listA.status).toBe(200);
    expect(listA.body.data).toHaveLength(1);
    expect(listA.body.data[0].nomineeName).toBe('Nominee Alpha');

    const crossFetch = await request(app)
      .get(`/api/nominations/${createdA.body.data._id}`)
      .set('Authorization', `Bearer ${userB.token}`);

    expect(crossFetch.status).toBe(404);
  });

  it('supports customer dashboard summary and paginated filtered My Nominations', async () => {
    const { token } = await createTestUser();

    await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${token}`)
      .send(buildPayload(award1._id, { nomineeName: 'First Nominee', ageGroup: '18+' }));

    await request(app)
      .post('/api/nominations')
      .set('Authorization', `Bearer ${token}`)
      .send(buildPayload(award2._id, { nomineeName: 'Second Nominee', ageGroup: '18+' }));

    const dashRes = await request(app)
      .get('/api/nominations/dashboard')
      .set('Authorization', `Bearer ${token}`);

    expect(dashRes.status).toBe(200);
    expect(dashRes.body.data.stats).toMatchObject({
      totalNominations: 2,
      pendingNominations: 2,
      acceptedNominations: 0,
      rejectedNominations: 0,
      categoriesUsed: 2,
      remainingCategories: 0,
    });

    const pageRes = await request(app)
      .get('/api/nominations/me?page=1&limit=1&status=Pending&search=First')
      .set('Authorization', `Bearer ${token}`);

    expect(pageRes.status).toBe(200);
    expect(pageRes.body.data).toHaveLength(1);
    expect(pageRes.body.data[0].nomineeName).toBe('First Nominee');
    expect(pageRes.body.pagination.totalRecords).toBe(1);
  });
});

