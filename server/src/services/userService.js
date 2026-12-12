const bcrypt = require('bcryptjs');
const pool = require('../config/db');
const userModel = require('../models/userModel');
const httpError = require('../utils/httpError');

const EMAIL_TAKEN = 'An account with this email already exists';

// The logged-in user changes their own account.
// profile = { fullName, email, phone } or null, password = { currentPassword, newPassword } or null
async function updateMe(userId, profile, password) {
  const user = await userModel.findByIdWithPassword(pool, userId);
  if (!user) throw httpError(404, 'User not found');

  // a new password is only accepted from someone who knows the current one
  if (password) {
    const matches = await bcrypt.compare(password.currentPassword, user.password_hash);
    if (!matches) {
      const message = 'Your current password is not correct';
      throw httpError(400, message, { currentPassword: message });
    }
  }

  // the email must not belong to somebody else (keeping your own email is fine)
  if (profile) {
    const other = await userModel.findByEmail(pool, profile.email);
    if (other && other.id !== userId) throw httpError(409, EMAIL_TAKEN, { email: EMAIL_TAKEN });
  }

  if (profile) {
    try {
      await userModel.updateProfile(pool, userId, profile);
    } catch (err) {
      // two people took the same email at the same moment: the UNIQUE index stops the second one
      if (err.code === 'ER_DUP_ENTRY') throw httpError(409, EMAIL_TAKEN, { email: EMAIL_TAKEN });
      throw err;
    }
  }

  if (password) {
    // only the hash is saved, like at sign-up
    const passwordHash = await bcrypt.hash(password.newPassword, 10);
    await userModel.updatePassword(pool, userId, passwordHash);
  }

  return userModel.findById(pool, userId); // the safe columns, without the hash
}

module.exports = { updateMe };
