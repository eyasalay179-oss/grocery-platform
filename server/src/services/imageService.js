const fs = require('fs/promises');
const path = require('path');

// Where photos live. Only this file and middleware/upload.js know about it,
// so moving photos into the database later (Phase 9) only changes these two files.
const UPLOADS_DIR = path.join(__dirname, '..', '..', 'uploads');

// delete a saved photo by its path, e.g. "/uploads/products/abc.jpg"
async function deleteImage(url) {
  if (!url || !url.startsWith('/uploads/')) return;
  const filePath = path.join(UPLOADS_DIR, url.slice('/uploads/'.length));
  if (!filePath.startsWith(UPLOADS_DIR + path.sep)) return; // never delete outside the uploads folder
  await fs.unlink(filePath).catch(() => {}); // already gone is fine
}

// the request failed after multer saved its photo: don't keep a photo nobody uses
async function discardUpload(file) {
  if (file) await fs.unlink(file.path).catch(() => {});
}

module.exports = { UPLOADS_DIR, deleteImage, discardUpload };
