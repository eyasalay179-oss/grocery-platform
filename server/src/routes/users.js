const express = require('express');
const verifyToken = require('../middleware/verifyToken');
const userController = require('../controllers/userController');

const router = express.Router();

// these paths are added to /api/users in index.js
router.put('/me', verifyToken, userController.updateMe); // any logged-in role

module.exports = router;
