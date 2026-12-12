const pool = require('../config/db');
const userModel = require('../models/userModel');
const shopModel = require('../models/shopModel');
const categoryModel = require('../models/categoryModel');
const orderModel = require('../models/orderModel');
const { ORDER_STATUSES } = require('../utils/orderStatuses');

// The numbers on the admin's Overview page (FR-33).
async function getStats() {
  const users = await userModel.countByRole(pool);
  const shops = await shopModel.countByStatus(pool);
  const categories = await categoryModel.countAll(pool);
  const rows = await orderModel.countTodayByStatus(pool);

  // start every status at 0, so the page gets all seven even when no order has that status today
  const ordersByStatus = {};
  for (const status of ORDER_STATUSES) ordersByStatus[status] = 0;

  let ordersToday = 0;
  for (const row of rows) {
    ordersByStatus[row.status] = row.total;
    ordersToday += row.total;
  }

  return {
    users: users.total,
    customers: users.customers,
    shop_owners: users.shop_owners,
    admins: users.admins,
    active_shops: shops.active_shops,
    pending_shops: shops.pending_shops,
    categories,
    orders_today: ordersToday,
    orders_by_status: ordersByStatus,
  };
}

module.exports = { getStats };
