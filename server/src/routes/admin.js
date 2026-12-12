const express = require('express');
const verifyToken = require('../middleware/verifyToken');
const requireRole = require('../middleware/requireRole');
const adminShopController = require('../controllers/adminShopController');
const categoryController = require('../controllers/categoryController');

const router = express.Router();

// every route in this file: logged in AND admin
router.use(verifyToken, requireRole('admin'));

// these paths are added to /api/admin in index.js
router.get('/shops', adminShopController.list);
router.patch('/shops/:id/status', adminShopController.updateStatus);

router.post('/categories', categoryController.create);
router.put('/categories/:id', categoryController.rename);
router.delete('/categories/:id', categoryController.remove);

module.exports = router;
