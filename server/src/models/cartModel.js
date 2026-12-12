// SQL for the cart_items table.

// The customer's basket lines with the product's current data and its shop.
// Price and stock come from the products table, so the basket always shows today's values.
async function findByCustomer(db, customerId) {
  const [rows] = await db.query(
    `SELECT ci.id, ci.product_id, ci.quantity,
            p.name, p.unit, p.price, p.stock_quantity, p.is_available, p.image_url, p.shop_id,
            s.name AS shop_name, s.delivery_fee, s.min_order_amount,
            s.is_open AS shop_is_open, s.status AS shop_status
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     JOIN shops s ON s.id = p.shop_id
     WHERE ci.customer_id = ?
     ORDER BY ci.id`,
    [customerId]
  );
  return rows;
}

async function findById(db, id) {
  const [rows] = await db.query(
    'SELECT id, customer_id, product_id, quantity FROM cart_items WHERE id = ?',
    [id]
  );
  return rows[0];
}

// Adds the product, or sets the new quantity if it is already in the basket.
// The UNIQUE key (customer_id, product_id) is what tells MySQL "it is already there".
async function upsert(db, customerId, productId, quantity) {
  await db.query(
    `INSERT INTO cart_items (customer_id, product_id, quantity) VALUES (?, ?, ?)
     ON DUPLICATE KEY UPDATE quantity = ?`,
    [customerId, productId, quantity, quantity]
  );
}

async function updateQuantity(db, id, quantity) {
  await db.query('UPDATE cart_items SET quantity = ? WHERE id = ?', [quantity, id]);
}

async function remove(db, id) {
  await db.query('DELETE FROM cart_items WHERE id = ?', [id]);
}

// returns how many lines were deleted (placing an order checks this)
async function clear(db, customerId) {
  const [result] = await db.query('DELETE FROM cart_items WHERE customer_id = ?', [customerId]);
  return result.affectedRows;
}

module.exports = { findByCustomer, findById, upsert, updateQuantity, remove, clear };
