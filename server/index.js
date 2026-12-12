// load .env first, so process.env is ready before anything else uses it
require('dotenv').config({ quiet: true });

const express = require('express');
const cors = require('cors');
const pool = require('./src/config/db');
const errorHandler = require('./src/middleware/errorHandler');
const authRoutes = require('./src/routes/auth');
const categoryRoutes = require('./src/routes/categories');
const adminRoutes = require('./src/routes/admin');

const app = express();

// only our React app may call this API from the browser
app.use(cors({ origin: process.env.CLIENT_URL }));
// read JSON request bodies into req.body
app.use(express.json());

// health check: is the API running and can it reach the database?
app.get('/api/health', async (req, res, next) => {
  try {
    await pool.query('SELECT 1');
    res.json({ status: 'ok', database: 'connected' });
  } catch (err) {
    next(err);
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/admin', adminRoutes);

// unknown /api routes -> 404 in our normal error format
app.use('/api', (req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// must be last
app.use(errorHandler);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
