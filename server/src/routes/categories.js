const express = require('express');
const categoryController = require('../controllers/categoryController');

const router = express.Router();

// public: anyone can see the categories (used by the admin page and the home page)
router.get('/', categoryController.list);

module.exports = router;
