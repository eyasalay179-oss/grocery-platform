// load .env first, so process.env is ready before anything else uses it
require('dotenv').config({ quiet: true });

const express = require('express');
const cors = require('cors');
const pool = require('./src/config/db');
const errorHandler = require('./src/middleware/errorHandler');
const { UPLOADS_DIR } = require('./src/services/imageService');
const authRoutes = require('./src/routes/auth');
const userRoutes = require('./src/routes/users');
const categoryRoutes = require('./src/routes/categories');
const adminRoutes = require('./src/routes/admin');
const myShopRoutes = require('./src/routes/myShop');
const shopRoutes = require('./src/routes/shops');
const productRoutes = require('./src/routes/products');
const cartRoutes = require('./src/routes/cart');
const orderRoutes = require('./src/routes/orders');

const app = express();

// only our React app may call this API from the browser
app.use(cors({ origin: process.env.CLIENT_URL }));
// read JSON request bodies into req.body
app.use(express.json());

// photos: /uploads/products/abc.jpg is the file server/uploads/products/abc.jpg
app.use(
  '/uploads',
  express.static(UPLOADS_DIR, {
    // the browser must trust our file type and never guess it (an upload can't run as a web page)
    setHeaders: (res) => res.set('X-Content-Type-Options', 'nosniff'),
  })
);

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
app.use('/api/users', userRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/my-shop', myShopRoutes);
app.use('/api/shops', shopRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);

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
