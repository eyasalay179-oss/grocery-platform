const express = require('express');
const shopController = require('../controllers/shopController');

const router = express.Router();

// public: guests can browse shops without logging in
router.get('/', shopController.list);

module.exports = router;
