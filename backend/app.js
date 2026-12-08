const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const config = require('./config/env');
const connectDB = require('./config/db');
const { apiLimiter } = require('./middleware/rateLimitMiddleware');
const { notFound, errorHandler } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const awardRoutes = require('./routes/awardRoutes');
const nominationRoutes = require('./routes/nominationRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();

// Trust Vercel / reverse proxy headers for accurate rate-limiting IP detection
app.set('trust proxy', 1);

const allowedOrigins = String(config.clientUrl || '')
  .split(',')
  .map((origin) => origin.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(helmet());
app.use(
  cors({
    origin(origin, callback) {
      if (!origin) {
        return callback(null, true);
      }
      const normalized = origin.replace(/\/+$/, '');
      if (allowedOrigins.includes(normalized)) {
        return callback(null, true);
      }
      return callback(null, false);
    },
    credentials: true,
  })
);
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true }));

// Ensure MongoDB is connected on serverless cold starts before handling API requests
app.use(async (_req, _res, next) => {
  try {
    if (config.nodeEnv !== 'test') {
      await connectDB(config.mongoUri);
    }
    next();
  } catch (error) {
    next(error);
  }
});

app.use('/api', apiLimiter);

app.get('/', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'OCAI Awards 2026 API is running',
    data: { health: '/api/health' },
  });
});

app.get('/api/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'OCAI Awards 2026 API is running',
    data: { status: 'ok' },
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/awards', awardRoutes);
app.use('/api/nominations', nominationRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
