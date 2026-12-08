const User = require('../models/User');
const { generateToken } = require('../utils/token');

async function createTestUser(overrides = {}) {
  const user = await User.create({
    name: 'Test Customer',
    email: `customer_${Date.now()}_${Math.random().toString(36).slice(2, 7)}@example.com`,
    mobile: '+1-555-0199',
    password: 'Password123',
    role: 'customer',
    ...overrides,
  });

  const token = generateToken(user);
  return { user, token };
}

async function createTestAdmin(overrides = {}) {
  return createTestUser({
    name: 'Test Admin',
    email: `admin_${Date.now()}_${Math.random().toString(36).slice(2, 7)}@example.com`,
    role: 'admin',
    ...overrides,
  });
}

module.exports = {
  createTestUser,
  createTestAdmin,
};
