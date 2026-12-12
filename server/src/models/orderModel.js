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

// The orders of one shop for the order board, newest first. status is optional (one status only).
// status_changed_at = when the order got its current status (its newest history row).
async function findByShop(db, shopId, status) {
  let sql = `
    SELECT o.id, o.status, o.total_amount, o.delivery_address, o.contact_phone, o.note,
           o.rejection_reason, o.created_at, u.full_name AS customer_name,
           (SELECT SUM(oi.quantity) FROM order_items oi WHERE oi.order_id = o.id) AS item_count,
           (SELECT MAX(h.changed_at) FROM order_status_history h WHERE h.order_id = o.id) AS status_changed_at
    FROM orders o
    JOIN users u ON u.id = o.customer_id
    WHERE o.shop_id = ?`;
  const params = [shopId];
  if (status) {
    sql += ' AND o.status = ?';
    params.push(status);
  }
  sql += ' ORDER BY o.id DESC';

  const [rows] = await db.query(sql, params);
  return rows;
}

// the items of those same orders in one query (the service puts them under their order)
async function findItemsByShop(db, shopId, status) {
  let sql = `
    SELECT oi.id, oi.order_id, oi.product_name, oi.unit_price, oi.quantity
    FROM order_items oi
    JOIN orders o ON o.id = oi.order_id
    WHERE o.shop_id = ?`;
  const params = [shopId];
  if (status) {
    sql += ' AND o.status = ?';
    params.push(status);
  }
  sql += ' ORDER BY oi.id';

  const [rows] = await db.query(sql, params);
  return rows;
}

// Numbers for the shop overview, all in one row.
// SUM(condition) counts the rows where the condition is true (true = 1, false = 0).
// "Today" comes from the time of the "delivered" history row, not from when the order was placed.
async function statsByShop(db, shopId) {
  const [rows] = await db.query(
    `SELECT
       COALESCE(SUM(o.status = 'pending'), 0) AS new_orders,
       COALESCE(SUM(o.status IN ('accepted', 'preparing', 'out_for_delivery')), 0) AS in_progress,
       COALESCE(SUM(o.status = 'delivered' AND d.changed_at >= CURDATE()), 0) AS delivered_today,
       COALESCE(SUM(CASE WHEN o.status = 'delivered' AND d.changed_at >= CURDATE()
                         THEN o.total_amount END), 0) AS sales_today
     FROM orders o
     LEFT JOIN order_status_history d ON d.order_id = o.id AND d.status = 'delivered'
     WHERE o.shop_id = ?`,
    [shopId]
  );
  return rows[0];
}

// "placed on this date": from 00:00 of that day up to (not including) 00:00 of the next day.
// It needs the date twice, so the queries below push it into params twice.
const PLACED_ON = 'o.created_at >= ? AND o.created_at < DATE_ADD(?, INTERVAL 1 DAY)';

// Every order on the platform for the admin, newest first. The three filters are optional.
// Only the fixed text below is added to the SQL; the values still go in as ? placeholders.
async function findAllForAdmin(db, { shopId, status, date }) {
  const where = [];
  const params = [];
  if (shopId) {
    where.push('o.shop_id = ?');
    params.push(shopId);
  }
  if (status) {
    where.push('o.status = ?');
    params.push(status);
  }
  if (date) {
    where.push(PLACED_ON);
    params.push(date, date);
  }

  let sql = `
    SELECT o.id, o.status, o.total_amount, o.created_at, o.shop_id,
           s.name AS shop_name, u.full_name AS customer_name
    FROM orders o
    JOIN shops s ON s.id = o.shop_id
    JOIN users u ON u.id = o.customer_id`;
  if (where.length > 0) sql += ` WHERE ${where.join(' AND ')}`;
  sql += ' ORDER BY o.id DESC';

  const [rows] = await db.query(sql, params);
  return rows;
}

// how many orders were placed on that date (without a date: ever), whatever the shop or status
async function countForAdmin(db, date) {
  let sql = 'SELECT COUNT(*) AS total FROM orders o';
  const params = [];
  if (date) {
    sql += ` WHERE ${PLACED_ON}`;
    params.push(date, date);
  }

  const [rows] = await db.query(sql, params);
  return rows[0].total;
}

// the orders placed today, counted per status: [{ status: 'pending', total: 2 }, ...]
async function countTodayByStatus(db) {
  const [rows] = await db.query(
    'SELECT status, COUNT(*) AS total FROM orders WHERE created_at >= CURDATE() GROUP BY status'
  );
  return rows;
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
  findByShop,
  findItemsByShop,
  statsByShop,
  findAllForAdmin,
  countForAdmin,
  countTodayByStatus,
};
