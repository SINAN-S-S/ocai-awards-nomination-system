const fs = require('fs');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'ocai_awards_2026_test_secret_key';
process.env.JWT_EXPIRES_IN = '1d';

let mongoServer;

beforeAll(async () => {
  const localMongodPath = 'C:\\Program Files\\MongoDB\\Server\\8.2\\bin\\mongod.exe';
  const options = fs.existsSync(localMongodPath)
    ? { binary: { systemBinary: localMongodPath, version: '8.2.2' } }
    : {};

  mongoServer = await MongoMemoryServer.create(options);
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
});

afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
});
