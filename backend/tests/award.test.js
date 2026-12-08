const request = require('supertest');
const app = require('../app');
const Award = require('../models/Award');

describe('Awards Public API', () => {
  beforeEach(async () => {
    await Award.create([
      {
        title: 'Digital Innovator Award',
        description: 'Honors creators building impactful digital software solutions.',
        eligibilityCriteria: 'Open to builders with a launched software project.',
        isActive: true,
      },
      {
        title: 'Green Sustainability Award',
        description: 'Recognizes environmental conservation and climate action leaders.',
        eligibilityCriteria: 'Demonstrated measurable ecological impact.',
        isActive: true,
      },
      {
        title: 'Archived Heritage Award',
        description: 'Historical recognition category from a previous cycle.',
        eligibilityCriteria: 'Closed for current submissions.',
        isActive: false,
      },
    ]);
  });

  it('fetches paginated awards from database', async () => {
    const res = await request(app).get('/api/awards?page=1&limit=2');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.pagination).toEqual({
      currentPage: 1,
      totalPages: 2,
      totalRecords: 3,
      limit: 2,
    });
  });

  it('searches awards by keyword', async () => {
    const res = await request(app).get('/api/awards?search=Sustainability');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].title).toBe('Green Sustainability Award');
  });

  it('filters active awards only when isActive=true', async () => {
    const res = await request(app).get('/api/awards?isActive=true');

    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.data.every((award) => award.isActive === true)).toBe(true);
  });
});

