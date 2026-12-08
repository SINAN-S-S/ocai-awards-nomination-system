const mongoose = require('mongoose');

async function connectDB(uri) {
  const conn = await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });
  return conn;
}

module.exports = connectDB;

