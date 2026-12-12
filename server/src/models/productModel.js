// SQL for the products table.

// product columns + the name of its category
const COLUMNS = `
  p.id, p.shop_id, p.category_id, c.name AS category_name, p.name, p.description,
  p.price, p.stock_quantity, p.unit, p.image_url, p.is_available, p.created_at`;

const FROM = 'FROM products p JOIN categories c ON c.id = p.category_id';

// all products of one shop, in the order they were added
async function findByShop(db, shopId) {
  const [rows] = await db.query(`SELECT ${COLUMNS} ${FROM} WHERE p.shop_id = ? ORDER BY p.id`, [shopId]);
  return rows;
}

async function findById(db, id) {
  const [rows] = await db.query(`SELECT ${COLUMNS} ${FROM} WHERE p.id = ?`, [id]);
  return rows[0];
}

// In LIKE, % and _ are wildcards. A backslash in front makes them normal characters,
// so searching "50%" really looks for "50%".
function escapeLike(text) {
  return text.replace(/[\\%_]/g, '\\$&');
}

// Products customers can see in one shop, with an optional search and category.
// Sorted by category name, so products of the same category stay together.
async function findVisibleByShop(db, shopId, { search, categoryId }) {
  let sql = `SELECT ${COLUMNS} ${FROM} WHERE p.shop_id = ? AND p.is_available = TRUE`;
  const params = [shopId];
  if (search) {
    sql += ' AND p.name LIKE ?';
    params.push(`%${escapeLike(search)}%`);
  }
  if (categoryId) {
    sql += ' AND p.category_id = ?';
    params.push(categoryId);
  }
  sql += ' ORDER BY c.name, p.name';

  const [rows] = await db.query(sql, params);
  return rows;
}

// One product for its details page: visible, and its shop is approved.
// Also brings the shop name and whether the shop is open.
async function findVisibleById(db, id) {
  const [rows] = await db.query(
    `SELECT ${COLUMNS}, s.name AS shop_name, s.is_open AS shop_is_open
     ${FROM} JOIN shops s ON s.id = p.shop_id
     WHERE p.id = ? AND p.is_available = TRUE AND s.status = 'approved'`,
    [id]
  );
  return rows[0];
}

async function create(db, shopId, product) {
  const [result] = await db.query(
    `INSERT INTO products
       (shop_id, category_id, name, description, price, stock_quantity, unit, image_url, is_available)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      shopId, product.categoryId, product.name, product.description, product.price,
      product.stockQuantity, product.unit, product.imageUrl, product.isAvailable,
    ]
  );
  return result.insertId;
}

async function update(db, id, product) {
  await db.query(
    `UPDATE products
     SET category_id = ?, name = ?, description = ?, price = ?, stock_quantity = ?,
         unit = ?, image_url = ?, is_available = ?
     WHERE id = ?`,
    [
      product.categoryId, product.name, product.description, product.price, product.stockQuantity,
      product.unit, product.imageUrl, product.isAvailable, id,
    ]
  );
}

async function updateAvailability(db, id, isAvailable) {
  await db.query('UPDATE products SET is_available = ? WHERE id = ?', [isAvailable, id]);
}

// order_items keep their copy (product_id becomes NULL), cart_items are removed by the foreign key
async function remove(db, id) {
  await db.query('DELETE FROM products WHERE id = ?', [id]);
}

// Reads one product and LOCKS its row until the transaction ends (commit or rollback).
// Another order that wants the same product has to wait here until we are done.
async function lockForOrder(db, id) {
  const [rows] = await db.query(
    'SELECT id, name, price, stock_quantity, is_available FROM products WHERE id = ? FOR UPDATE',
    [id]
  );
  return rows[0];
}

async function reduceStock(db, id, quantity) {
  await db.query('UPDATE products SET stock_quantity = stock_quantity - ? WHERE id = ?', [quantity, id]);
}

// a cancelled or rejected order gives its quantities back
async function returnStock(db, id, quantity) {
  await db.query('UPDATE products SET stock_quantity = stock_quantity + ? WHERE id = ?', [quantity, id]);
}

// Products of a shop that are nearly or completely sold out, emptiest first.
// 3 or fewer is the same rule as "Only 3 left" on the shop page. Hidden products don't count.
async function findLowStock(db, shopId) {
  const [rows] = await db.query(
    `SELECT id, name, unit, image_url, stock_quantity
     FROM products
     WHERE shop_id = ? AND is_available = TRUE AND stock_quantity <= 3
     ORDER BY stock_quantity, name
     LIMIT 5`,
    [shopId]
  );
  return rows;
}

module.exports = {
  findByShop,
  findById,
  findVisibleByShop,
  findVisibleById,
  create,
  update,
  updateAvailability,
  remove,
  lockForOrder,
  reduceStock,
  returnStock,
  findLowStock,
};
