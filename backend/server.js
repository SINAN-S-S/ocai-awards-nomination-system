const app = require('./app');
const config = require('./config/env');
const connectDB = require('./config/db');

async function startServer() {
  try {
    const conn = await connectDB(config.mongoUri);
    console.log(`MongoDB connected successfully (database: ${conn.connection.name})`);

    app.listen(config.port, () => {
      console.log(`Server running in ${config.nodeEnv} mode on port ${config.port}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();

