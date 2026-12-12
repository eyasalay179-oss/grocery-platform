const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const multer = require('multer');
const httpError = require('../utils/httpError');
const { UPLOADS_DIR } = require('../services/imageService');

// allowed photo types and the file ending we give them
const TYPES = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };
const MAX_SIZE = 2 * 1024 * 1024; // 2 MB

function imageError(message) {
  return httpError(400, message, { image: message });
}

// imageUpload('products') gives a middleware that saves one photo (form field "image")
// in uploads/products and puts its public path in req.file.url
function imageUpload(folder) {
  const dir = path.join(UPLOADS_DIR, folder);
  fs.mkdirSync(dir, { recursive: true }); // create the folder the first time

  const upload = multer({
    storage: multer.diskStorage({
      destination: dir,
      // random name: photos never overwrite each other and the user can't choose the path
      filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${TYPES[file.mimetype]}`);
      },
    }),
    limits: { fileSize: MAX_SIZE, files: 1 },
    fileFilter: (req, file, cb) => {
      if (TYPES[file.mimetype]) return cb(null, true);
      cb(imageError('Use a JPG, PNG or WEBP image'));
    },
  }).single('image');

  // run multer, then turn its errors into our normal 400 answers
  return (req, res, next) => {
    upload(req, res, (err) => {
      if (err && err.code === 'LIMIT_FILE_SIZE') return next(imageError('The photo must be 2 MB or smaller'));
      if (err instanceof multer.MulterError) return next(imageError('Send one photo in the "image" field'));
      if (err) return next(err);

      if (req.file) req.file.url = `/uploads/${folder}/${req.file.filename}`;
      next();
    });
  };
}

module.exports = imageUpload;
