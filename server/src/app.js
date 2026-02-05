const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const authRoutes = require('./routes/auth');
const ssoRoutes = require('./routes/sso');
const metricsRoutes = require('./routes/metrics');
const usersRoutes = require('./routes/users');
const contentRoutes = require('./routes/content');
const { authenticate } = require('./middleware/auth');

const app = express();

const allowedOrigins = (process.env.CORS_ORIGIN || 'http://localhost:4200')
  .split(',')
  .map((item) => item.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true
  })
);
app.use(express.json());
app.use(morgan('dev'));

app.get('/', (_req, res) => {
  res.json({ status: 'ok', service: 'smartwnnr-api' });
});

app.use('/api/auth', authRoutes);
app.use('/api/auth', ssoRoutes);
app.use('/api/metrics', authenticate, metricsRoutes);
app.use('/api/users', authenticate, usersRoutes);
app.use('/api/content', authenticate, contentRoutes);

app.use((req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
});

module.exports = app;
