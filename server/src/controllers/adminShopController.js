const adminShopService = require('../services/adminShopService');
const httpError = require('../utils/httpError');
const { isValidId } = require('../utils/validators');

const ALL_STATUSES = ['pending', 'approved', 'rejected', 'suspended'];
// the admin can move a shop to these (pending is only set by sign-up and resubmit)
const ADMIN_STATUSES = ['approved', 'rejected', 'suspended'];

async function list(req, res, next) {
  try {
    const { status } = req.query;
    if (status && !ALL_STATUSES.includes(status)) {
      throw httpError(400, 'Status must be pending, approved, rejected or suspended');
    }

    const shops = await adminShopService.listShops(status);
    res.json({ shops });
  } catch (err) {
    next(err);
  }
}

async function updateStatus(req, res, next) {
  try {
    if (!isValidId(req.params.id)) throw httpError(404, 'Shop not found');

    const body = req.body || {};
    const reason = typeof body.reason === 'string' ? body.reason.trim() : '';

    if (!ADMIN_STATUSES.includes(body.status)) {
      throw httpError(400, 'Status must be approved, rejected or suspended');
    }
    if (body.status === 'rejected' && !reason) {
      const message = 'A reason is needed to reject a shop';
      throw httpError(400, message, { reason: message });
    }
    if (reason.length > 255) {
      throw httpError(400, 'Use 255 characters or fewer', { reason: 'Use 255 characters or fewer' });
    }

    const shop = await adminShopService.changeStatus(Number(req.params.id), body.status, reason);
    res.json({ shop });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, updateStatus };
