const pool = require('../config/db');
const orderModel = require('../models/orderModel');
const { getMyShop } = require('./myShopService');
const { returnStock } = require('./orderService');
const httpError = require('../utils/httpError');

// Business rules for the orders of the logged-in owner's shop.

// What the shop may do with an order: current status -> allowed next statuses (CLAUDE.md section 9).
// A change that is not in this table is refused, so an order can never go backwards.
// delivered, rejected and cancelled are not here: they are final.
const NEXT_STATUSES = {
  pending: ['accepted', 'rejected'],
  accepted: ['preparing', 'cancelled'],
  preparing: ['out_for_delivery'],
  out_for_delivery: ['delivered', 'cancelled'],
};

// these two end the order early: the reason is saved and the stock goes back
const CLOSING_STATUSES = ['rejected', 'cancelled'];

// "out_for_delivery" -> "out for delivery" (for messages)
function words(status) {
  return status.replaceAll('_', ' ');
}

// the shop's orders with their items; status is optional
async function listOrders(ownerId, status) {
  const shop = await getMyShop(ownerId);
  const orders = await orderModel.findByShop(pool, shop.id, status);
  const items = await orderModel.findItemsByShop(pool, shop.id, status);

  // put every item under its order
  return orders.map((order) => ({
    ...order,
    items: items.filter((item) => item.order_id === order.id),
  }));
}

async function changeStatus(ownerId, orderId, newStatus, reason) {
  const shop = await getMyShop(ownerId);

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // lock the order: if the customer is cancelling it right now, one of us waits for the other
    const order = await orderModel.lockById(conn, orderId);
    if (!order) throw httpError(404, 'Order not found');
    if (order.shop_id !== shop.id) throw httpError(403, 'This order belongs to another shop');

    const allowed = NEXT_STATUSES[order.status] || [];
    if (!allowed.includes(newStatus)) {
      throw httpError(409, `This order is ${words(order.status)} now, so it can't be changed to ${words(newStatus)}`);
    }

    // status, stock and history change together, or not at all
    const closing = CLOSING_STATUSES.includes(newStatus);
    await orderModel.updateStatus(conn, orderId, newStatus, closing ? reason : null);
    if (closing) await returnStock(conn, orderId);
    await orderModel.addStatus(conn, orderId, newStatus, ownerId);

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  return { id: orderId, status: newStatus };
}

module.exports = { listOrders, changeStatus };
