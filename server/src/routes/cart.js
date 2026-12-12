const express = require('express');
const verifyToken = require('../middleware/verifyToken');
const requireRole = require('../middleware/requireRole');
const cartController = require('../controllers/cartController');

const router = express.Router();

// only logged-in customers have a basket
router.use(verifyToken, requireRole('customer'));

router.get('/', cartController.getCart);
router.delete('/', cartController.clearCart);
router.post('/items', cartController.addItem);
router.patch('/items/:id', cartController.updateItem);
router.delete('/items/:id', cartController.removeItem);

module.exports = router;
