const pool = require('../config/db');
const shopModel = require('../models/shopModel');
const httpError = require('../utils/httpError');

// which status changes the admin may make
const ALLOWED_CHANGES = {
  pending: ['approved', 'rejected'],
  approved: ['suspended'],
  suspended: ['approved'], // reactivate
  rejected: [], // the owner fixes the shop and sends it again (back to pending)
};

async function listShops(status) {
  return shopModel.findAllForAdmin(pool, status);
}

async function changeStatus(id, newStatus, reason) {
  const shop = await shopModel.findByIdForAdmin(pool, id);
  if (!shop) throw httpError(404, 'Shop not found');

  if (!ALLOWED_CHANGES[shop.status].includes(newStatus)) {
    throw httpError(409, `A ${shop.status} shop can't be changed to ${newStatus}`);
  }

  // approving clears an old reason; reject and suspend keep the reason so the owner can see it
  const savedReason = newStatus === 'approved' ? null : reason || null;

  const changed = await shopModel.updateStatus(pool, id, shop.status, newStatus, savedReason);
  if (!changed) {
    throw httpError(409, 'This shop was just changed by someone else. Refresh and try again.');
  }

  return shopModel.findByIdForAdmin(pool, id);
}

module.exports = { listShops, changeStatus };
