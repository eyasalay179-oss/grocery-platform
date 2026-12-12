// SQL for the categories table only.

// every category with how many products use it (LEFT JOIN so empty categories show 0)
async function findAllWithCounts(db) {
  const [rows] = await db.query(
    `SELECT c.id, c.name, COUNT(p.id) AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id
     GROUP BY c.id, c.name
     ORDER BY c.id`
  );
  return rows;
}

// categories with at least one visible product in this shop (the tabs on the shop page)
async function findUsedByShop(db, shopId) {
  const [rows] = await db.query(
    `SELECT DISTINCT c.id, c.name
     FROM categories c
     JOIN products p ON p.category_id = c.id
     WHERE p.shop_id = ? AND p.is_available = TRUE
     ORDER BY c.name`,
    [shopId]
  );
  return rows;
}

async function findById(db, id) {
  const [rows] = await db.query('SELECT id, name FROM categories WHERE id = ?', [id]);
  return rows[0];
}

async function countProducts(db, id) {
  const [rows] = await db.query('SELECT COUNT(*) AS total FROM products WHERE category_id = ?', [id]);
  return rows[0].total;
}

async function create(db, name) {
  const [result] = await db.query('INSERT INTO categories (name) VALUES (?)', [name]);
  return result.insertId;
}

async function rename(db, id, name) {
  await db.query('UPDATE categories SET name = ? WHERE id = ?', [name, id]);
}

async function remove(db, id) {
  await db.query('DELETE FROM categories WHERE id = ?', [id]);
}

// how many categories there are (admin overview)
async function countAll(db) {
  const [rows] = await db.query('SELECT COUNT(*) AS total FROM categories');
  return rows[0].total;
}

module.exports = { findAllWithCounts, findUsedByShop, findById, countProducts, create, rename, remove, countAll };
