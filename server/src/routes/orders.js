const express = require('express');
const verifyToken = require('../middleware/verifyToken');
const requireRole = require('../middleware/requireRole');
const orderController = require('../controllers/orderController');

const router = express.Router();

// a customer's own orders (shop owners will use /api/my-shop/orders)
router.use(verifyToken, requireRole('customer'));

router.post('/', orderController.placeOrder);

module.exports = router;
