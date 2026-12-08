const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';
const mongoUri = process.env.MONGODB_URI || process.env.MONGO_URI;

if (nodeEnv !== 'test') {
  if (!mongoUri) {
    throw new Error('MONGODB_URI (or MONGO_URI) environment variable is required');
  }
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET environment variable is required');
  }
}

const config = {
  port: parseInt(process.env.PORT, 10) || 5000,
  nodeEnv,
  mongoUri: mongoUri || 'mongodb://127.0.0.1:27017/ocai_awards_2026',
  jwtSecret: process.env.JWT_SECRET || 'ocai_awards_2026_test_secret_key',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
};

module.exports = config;

