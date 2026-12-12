const pool = require('../config/db');
const orderModel = require('../models/orderModel');

// The admin's "All orders" page: orders of every shop.
// filters = { shopId, status, date }, each one can be null.
async function listOrders(filters) {
  const orders = await orderModel.findAllForAdmin(pool, filters);
  // total looks only at the date, so the page can say "8 of 72 orders today"
  const total = await orderModel.countForAdmin(pool, filters.date);
  return { orders, total };
}

module.exports = { listOrders };
