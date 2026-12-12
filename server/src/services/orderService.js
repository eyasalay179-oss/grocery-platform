const pool = require('../config/db');
const cartModel = require('../models/cartModel');
const productModel = require('../models/productModel');
const orderModel = require('../models/orderModel');
const httpError = require('../utils/httpError');
const { round2 } = require('../utils/money');

// price × quantity for every line, added up
function sumLines(lines) {
  return round2(lines.reduce((sum, line) => sum + line.price * line.quantity, 0));
}

function checkMinimum(subtotal, shop) {
  if (subtotal < shop.min_order_amount) {
    const missing = round2(shop.min_order_amount - subtotal);
    throw httpError(
      400,
      `The minimum order at ${shop.name} is ₺${shop.min_order_amount.toFixed(2)}. Add ₺${missing.toFixed(2)} more.`
    );
  }
}

// Place order (CLAUDE.md section 10). The basket is read from the database, never from the request.
async function placeOrder(customerId, { deliveryAddress, contactPhone, note }) {
  // 1. the customer's basket with today's product data and the shop
  const rows = await cartModel.findByCustomer(pool, customerId);
  if (rows.length === 0) throw httpError(400, 'Your basket is empty');

  // 2. one shop, approved and open, minimum reached
  const shop = {
    id: rows[0].shop_id,
    name: rows[0].shop_name,
    delivery_fee: rows[0].delivery_fee,
    min_order_amount: rows[0].min_order_amount,
  };
  if (rows.some((row) => row.shop_id !== shop.id)) {
    throw httpError(400, 'Your basket has items from more than one shop');
  }
  if (rows[0].shop_status !== 'approved' || !rows[0].shop_is_open) {
    throw httpError(400, `${shop.name} is not taking orders right now`);
  }
  checkMinimum(sumLines(rows), shop);

  // every order locks its products in the same order (by id), so two orders can't deadlock
  const lines = [...rows].sort((a, b) => a.product_id - b.product_id);

  // 3. one connection for the whole transaction
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // 4. lock each product, check it, take the stock
    const items = [];
    for (const line of lines) {
      const product = await productModel.lockForOrder(conn, line.product_id);
      if (!product || !product.is_available) {
        throw httpError(409, `${line.name} is not sold any more. Remove it from your basket.`);
      }
      if (product.stock_quantity === 0) {
        throw httpError(409, `${line.name} is sold out. Remove it from your basket.`);
      }
      if (product.stock_quantity < line.quantity) {
        throw httpError(409, `Only ${product.stock_quantity} left of ${line.name}. Lower the quantity.`);
      }
      await productModel.reduceStock(conn, product.id, line.quantity);
      // snapshot: name and price as they are right now
      items.push({ productId: product.id, name: product.name, price: product.price, quantity: line.quantity });
    }

    // 5. totals from the locked database prices (a price may have changed while we waited for a lock)
    const subtotal = sumLines(items);
    checkMinimum(subtotal, shop);
    const totalAmount = round2(subtotal + shop.delivery_fee);

    const orderId = await orderModel.create(conn, {
      customerId,
      shopId: shop.id,
      status: 'pending',
      subtotal,
      deliveryFee: shop.delivery_fee,
      totalAmount,
      deliveryAddress,
      contactPhone,
      note,
    });
    for (const item of items) {
      await orderModel.addItem(conn, orderId, item);
    }
    await orderModel.addStatus(conn, orderId, 'pending', customerId);

    // the basket is used up. If the number of deleted lines is not the number we ordered,
    // the basket changed meanwhile (a double click already ordered it), so this one must not be saved.
    const deleted = await cartModel.clear(conn, customerId);
    if (deleted !== lines.length) {
      throw httpError(409, 'Your basket changed while the order was being placed. Check it and try again.');
    }

    // 6. save everything together
    await conn.commit();
    return {
      id: orderId,
      status: 'pending',
      subtotal,
      delivery_fee: shop.delivery_fee,
      total_amount: totalAmount,
      shop_id: shop.id,
      shop_name: shop.name,
    };
  } catch (err) {
    // 7. something failed: undo everything (stock, order, items, history, basket)
    await conn.rollback();
    throw err;
  } finally {
    // give the connection back to the pool, whatever happened
    conn.release();
  }
}

async function listOrders(customerId) {
  return orderModel.findByCustomer(pool, customerId);
}

// One order with its items and status history, only for the customer who placed it
async function getOrder(customerId, orderId) {
  const order = await orderModel.findById(pool, orderId);
  if (!order) throw httpError(404, 'Order not found');
  if (order.customer_id !== customerId) throw httpError(403, 'This order belongs to another customer');

  const items = await orderModel.findItems(pool, orderId);
  const history = await orderModel.findHistory(pool, orderId);
  return {
    ...order,
    items: items.map((item) => ({ ...item, line_total: round2(item.unit_price * item.quantity) })),
    history,
  };
}

// BR-03: the quantities of an order go back to the products.
// A product that was deleted since then has product_id NULL and is skipped.
async function returnStock(db, orderId) {
  const items = await orderModel.findItems(db, orderId);
  const lines = items
    .filter((item) => item.product_id !== null)
    .sort((a, b) => a.product_id - b.product_id); // same order as placeOrder, so no deadlock
  for (const line of lines) {
    await productModel.returnStock(db, line.product_id, line.quantity);
  }
}

// The customer may cancel only while the order is still pending (BR-04)
async function cancelOrder(customerId, orderId) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // lock the order first: if the shop is accepting it right now, one of us waits for the other
    const order = await orderModel.lockById(conn, orderId);
    if (!order) throw httpError(404, 'Order not found');
    if (order.customer_id !== customerId) throw httpError(403, 'This order belongs to another customer');
    if (order.status !== 'pending') {
      throw httpError(409, 'This order can no longer be cancelled. You can only cancel before the shop accepts.');
    }

    // status, stock and history change together, or not at all
    await orderModel.updateStatus(conn, orderId, 'cancelled', null);
    await returnStock(conn, orderId);
    await orderModel.addStatus(conn, orderId, 'cancelled', customerId);

    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  return getOrder(customerId, orderId);
}

// returnStock is also used when the shop rejects or cancels an order (myOrderService)
module.exports = { placeOrder, listOrders, getOrder, cancelOrder, returnStock };
