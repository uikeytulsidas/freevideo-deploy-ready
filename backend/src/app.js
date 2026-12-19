const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const { FRONTEND_URL } = require('./config');
const apiRoutes = require('./routes');
const { apiLimiter } = require('./middleware/rateLimit.middleware');
const {
  notFoundHandler,
  errorHandler,
} = require('./middleware/error.middleware');

const app = express();

/*
  Important when using Cloudflare / Render / Railway / reverse proxy.
  This helps Express read real client IP correctly.
*/
app.set('trust proxy', 1);

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: 'cross-origin',
    },
  })
);

app.use(morgan('dev'));

app.use(
  express.json({
    limit: '1mb',
  })
);

/*
  Allowed frontend origins.

  Local:
  http://localhost:4321

  Production:
  https://freevideo.in
  https://www.freevideo.in
*/
const allowedOrigins = [
  'http://localhost:4321',
  'http://127.0.0.1:4321',
  'https://freevideo.in',
  'https://www.freevideo.in',
];

/*
  If FRONTEND_URL exists in config/env, also allow it.
  FRONTEND_URL supports a single URL or comma-separated URLs:
  FRONTEND_URL=http://localhost:4321,https://freevideo.in,https://www.freevideo.in
*/
String(FRONTEND_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean)
  .forEach((origin) => {
    if (!allowedOrigins.includes(origin)) {
      allowedOrigins.push(origin);
    }
  });

app.use(
  cors({
    origin(origin, callback) {
      /*
        Allow requests without origin:
        - Postman
        - curl
        - server-to-server requests
      */
      if (!origin) {
        return callback(null, true);
      }

      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error(`CORS blocked for origin: ${origin}`));
    },

    credentials: false,

    methods: ['GET', 'POST', 'OPTIONS'],

    allowedHeaders: ['Content-Type', 'Authorization'],

    /*
      Required so frontend can read filename from backend response.
      Important for video download name.
    */
    exposedHeaders: ['Content-Disposition'],
  })
);

app.get('/', (_req, res) => {
  res.json({
    success: true,
    message: 'FreeVideo.in backend is running.',
    endpoints: ['/api/health', '/api/info', '/api/download'],
  });
});

app.use('/api', apiLimiter, apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;

// 
