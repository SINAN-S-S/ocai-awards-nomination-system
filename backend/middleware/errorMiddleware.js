const AppError = require('../utils/AppError');
const config = require('../config/env');

function notFound(req, _res, next) {
  next(new AppError(`Route not found: ${req.originalUrl}`, 404));
}

function errorHandler(err, _req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors || [];

  if (err.name === 'ValidationError') {
    statusCode = 400;
    message = 'Validation failed';
    errors = Object.values(err.errors).map((item) => ({
      field: item.path,
      message: item.message,
    }));
  } else if (err.name === 'CastError') {
    statusCode = 400;
    message = `Invalid identifier format for ${err.path}`;
  } else if (err.code === 11000) {
    statusCode = 409;
    const keyFields = Object.keys(err.keyPattern || {});
    if (keyFields.includes('email')) {
      message = 'An account with this email address already exists';
    } else if (keyFields.includes('userId') && keyFields.includes('awardId')) {
      message = 'You have already submitted a nomination for this award category';
    } else if (keyFields.includes('title')) {
      message = 'An award category with this title already exists';
    } else {
      message = 'Duplicate record conflict';
    }
  } else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid authentication token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Session expired. Please log in again';
  }

  if (statusCode === 500 && config.nodeEnv === 'production') {
    message = 'Internal Server Error';
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors,
  });
}

module.exports = {
  notFound,
  errorHandler,
};

