const express = require('express');
const verifyToken = require('../middleware/verifyToken');
const requireRole = require('../middleware/requireRole');
const imageUpload = require('../middleware/upload');
const myProductController = require('../controllers/myProductController');

const router = express.Router();
const uploadProductImage = imageUpload('products');

// every route in this file: logged in AND shop owner.
// This runs before multer, so nobody else can even upload a file.
router.use(verifyToken, requireRole('shop_owner'));

// these paths are added to /api/my-shop in index.js
router.get('/products', myProductController.list);
router.get('/products/:id', myProductController.getOne);
// add and edit come as multipart/form-data: the text fields + an optional photo in "image"
router.post('/products', uploadProductImage, myProductController.create);
router.put('/products/:id', uploadProductImage, myProductController.update);
router.patch('/products/:id/availability', myProductController.setAvailability);
router.delete('/products/:id', myProductController.remove);

module.exports = router;
