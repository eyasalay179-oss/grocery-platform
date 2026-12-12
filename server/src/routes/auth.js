const express = require('express');
const authController = require('../controllers/authController');
const verifyToken = require('../middleware/verifyToken');

const router = express.Router();

// these paths are added to /api/auth in index.js
router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', verifyToken, authController.me); // any logged-in role

module.exports = router;
