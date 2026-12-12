const express = require('express');
const verifyToken = require('../middleware/verifyToken');
const requireRole = require('../middleware/requireRole');
const adminShopController = require('../controllers/adminShopController');
const adminStatsController = require('../controllers/adminStatsController');
const adminUserController = require('../controllers/adminUserController');
const adminOrderController = require('../controllers/adminOrderController');
const categoryController = require('../controllers/categoryController');

const router = express.Router();

// every route in this file: logged in AND admin
router.use(verifyToken, requireRole('admin'));

// these paths are added to /api/admin in index.js
router.get('/stats', adminStatsController.getStats);

router.get('/shops', adminShopController.list);
router.patch('/shops/:id/status', adminShopController.updateStatus);

router.get('/users', adminUserController.list);
router.patch('/users/:id/status', adminUserController.changeStatus);

router.post('/categories', categoryController.create);
router.put('/categories/:id', categoryController.rename);
router.delete('/categories/:id', categoryController.remove);

router.get('/orders', adminOrderController.list);

module.exports = router;
