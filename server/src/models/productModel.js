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

module.exports = { findByShop, findById, create, update, updateAvailability, remove };
