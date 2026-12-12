const express = require('express');
const productController = require('../controllers/productController');

const router = express.Router();

// public: the product details page works without logging in
router.get('/:id', productController.getOne);

module.exports = router;
