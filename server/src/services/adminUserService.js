const pool = require('../config/db');
const userModel = require('../models/userModel');
const httpError = require('../utils/httpError');

// Rules for the admin's Users page.

async function listUsers(filters) {
  return userModel.findAllForAdmin(pool, filters);
}

// suspend an account (status "suspended") or let it log in again (status "active")
async function changeStatus(userId, newStatus) {
  const user = await userModel.findById(pool, userId);
  if (!user) throw httpError(404, 'User not found');

  // an admin can't lock out another admin, or themselves
  if (user.role === 'admin') throw httpError(403, "Admin accounts can't be suspended");

  await userModel.updateStatus(pool, userId, newStatus);
  return userModel.findById(pool, userId);
}

module.exports = { listUsers, changeStatus };
