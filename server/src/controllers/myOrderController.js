const myOrderService = require('../services/myOrderService');
const httpError = require('../utils/httpError');
const { toText } = require('../utils/formValues');
const { isValidId } = require('../utils/validators');

// every status an order can have (for the ?status= filter)
const ALL_STATUSES = ['pending', 'accepted', 'rejected', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];
// the ones a shop can choose ("pending" is only set when the customer places the order)
const SHOP_STATUSES = ['accepted', 'rejected', 'preparing', 'out_for_delivery', 'delivered', 'cancelled'];

// GET /api/my-shop/orders   or   /api/my-shop/orders?status=pending
async function list(req, res, next) {
  try {
    const status = req.query.status || undefined; // "?status=" with nothing after it means all
    if (status !== undefined && !ALL_STATUSES.includes(status)) {
      throw httpError(400, 'Unknown order status');
    }

    const orders = await myOrderService.listOrders(req.user.id, status);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/my-shop/orders/:id/status   { status, reason }
async function changeStatus(req, res, next) {
  try {
    if (!isValidId(req.params.id)) throw httpError(404, 'Order not found');

    const body = req.body || {};
    if (!SHOP_STATUSES.includes(body.status)) {
      throw httpError(400, `status must be one of: ${SHOP_STATUSES.join(', ')}`);
    }

    // rejecting and cancelling need a reason, so the customer knows why
    const reason = toText(body.reason);
    if (body.status === 'rejected' || body.status === 'cancelled') {
      let message = '';
      if (!reason) message = 'Write a reason for the customer';
      else if (reason.length > 255) message = 'Use 255 characters or fewer';
      if (message) throw httpError(400, message, { reason: message });
    }

    const order = await myOrderService.changeStatus(req.user.id, Number(req.params.id), body.status, reason);
    res.json({ order });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, changeStatus };
