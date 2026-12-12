// SQL for the orders, order_items and order_status_history tables.

// payment_method is left to its default: cash_on_delivery (the only one in GP1)
async function create(db, order) {
  const [result] = await db.query(
    `INSERT INTO orders
       (customer_id, shop_id, status, subtotal, delivery_fee, total_amount,
        delivery_address, contact_phone, note)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      order.customerId, order.shopId, order.status, order.subtotal, order.deliveryFee,
      order.totalAmount, order.deliveryAddress, order.contactPhone, order.note,
    ]
  );
  return result.insertId;
}

// name and price are copies, so editing or deleting the product later never changes this order
async function addItem(db, orderId, item) {
  await db.query(
    `INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity)
     VALUES (?, ?, ?, ?, ?)`,
    [orderId, item.productId, item.name, item.price, item.quantity]
  );
}

// one row per status change, for the timeline on the order page
async function addStatus(db, orderId, status, changedBy) {
  await db.query(
    'INSERT INTO order_status_history (order_id, status, changed_by) VALUES (?, ?, ?)',
    [orderId, status, changedBy]
  );
}

// The customer's orders for the "My orders" list, newest first.
// item_count adds up the quantities (2 milk + 1 cheese = 3 items).
async function findByCustomer(db, customerId) {
  const [rows] = await db.query(
    `SELECT o.id, o.status, o.total_amount, o.created_at, o.shop_id,
            s.name AS shop_name, s.logo_url AS shop_logo_url,
            (SELECT SUM(oi.quantity) FROM order_items oi WHERE oi.order_id = o.id) AS item_count
     FROM orders o
     JOIN shops s ON s.id = o.shop_id
     WHERE o.customer_id = ?
     ORDER BY o.id DESC`,
    [customerId]
  );
  return rows;
}

// one order with the shop's name, phone and logo (for the order details page)
async function findById(db, id) {
  const [rows] = await db.query(
    `SELECT o.id, o.customer_id, o.shop_id, o.status, o.subtotal, o.delivery_fee, o.total_amount,
            o.payment_method, o.delivery_address, o.contact_phone, o.note, o.rejection_reason, o.created_at,
            s.name AS shop_name, s.phone AS shop_phone, s.logo_url AS shop_logo_url
     FROM orders o
     JOIN shops s ON s.id = o.shop_id
     WHERE o.id = ?`,
    [id]
  );
  return rows[0];
}

async function findItems(db, orderId) {
  const [rows] = await db.query(
    'SELECT id, product_id, product_name, unit_price, quantity FROM order_items WHERE order_id = ? ORDER BY id',
    [orderId]
  );
  return rows;
}

// oldest first, so the timeline reads from top to bottom
async function findHistory(db, orderId) {
  const [rows] = await db.query(
    'SELECT status, changed_at FROM order_status_history WHERE order_id = ? ORDER BY id',
    [orderId]
  );
  return rows;
}

// Reads the order and LOCKS its row until the transaction ends, so two status changes
// (the customer cancels, the shop accepts) can't happen at the same moment.
async function lockById(db, id) {
  const [rows] = await db.query(
    'SELECT id, customer_id, shop_id, status FROM orders WHERE id = ? FOR UPDATE',
    [id]
  );
  return rows[0];
}

// reason is only filled for rejected orders and orders the shop cancelled
async function updateStatus(db, id, status, reason) {
  await db.query('UPDATE orders SET status = ?, rejection_reason = ? WHERE id = ?', [status, reason, id]);
}

module.exports = {
  create,
  addItem,
  addStatus,
  findByCustomer,
  findById,
  findItems,
  findHistory,
  lockById,
  updateStatus,
};
