const adminOrderService = require('../services/adminOrderService');
const httpError = require('../utils/httpError');
const { isValidId, isValidDate } = require('../utils/validators');
const { ORDER_STATUSES } = require('../utils/orderStatuses');

// GET /api/admin/orders?shopId=1&status=pending&date=2026-12-31   (all three are optional)
async function list(req, res, next) {
  try {
    // an empty filter ("?status=") means the same as no filter
    const shopId = req.query.shopId || undefined;
    const status = req.query.status || undefined;
    const date = req.query.date || undefined;

    if (shopId !== undefined && !isValidId(shopId)) throw httpError(400, 'shopId must be a shop id');
    if (status !== undefined && !ORDER_STATUSES.includes(status)) throw httpError(400, 'Unknown order status');
    if (date !== undefined && !isValidDate(date)) {
      throw httpError(400, 'date must be a real date written like 2026-12-31');
    }

    const result = await adminOrderService.listOrders({
      shopId: shopId ? Number(shopId) : null,
      status: status || null,
      date: date || null,
    });
    res.json(result); // { orders, total }
  } catch (err) {
    next(err);
  }
}

module.exports = { list };
