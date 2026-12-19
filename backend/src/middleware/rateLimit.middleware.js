const rateLimit = require('express-rate-limit');
const { API_RATE_LIMIT, DOWNLOAD_RATE_LIMIT } = require('../config');

const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: API_RATE_LIMIT,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many requests. Please try again later.',
  },
});

const downloadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: DOWNLOAD_RATE_LIMIT,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Download limit reached. Please try again later.',
  },
});

module.exports = {
  apiLimiter,
  downloadLimiter,
};
