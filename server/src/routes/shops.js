const express = require('express');
const shopController = require('../controllers/shopController');

const router = express.Router();

// public: guests can browse shops without logging in
router.get('/', shopController.list);
router.get('/:id', shopController.getOne);
router.get('/:id/products', shopController.listProducts);

module.exports = router;
