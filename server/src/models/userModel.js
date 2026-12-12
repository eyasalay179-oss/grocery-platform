// SQL for the users table only. No business rules here.
// "db" is the pool, or a connection when we are inside a transaction.
const escapeLike = require('../utils/escapeLike');

// columns that are safe to send to the client (no password_hash)
const PUBLIC_COLUMNS = 'id, full_name, email, phone, role, status, created_at';

async function findByEmail(db, email) {
  const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
  return rows[0]; // undefined when not found
}

async function findById(db, id) {
  const [rows] = await db.query(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = ?`, [id]);
  return rows[0];
}

async function create(db, { fullName, email, passwordHash, phone, role }) {
  const [result] = await db.query(
    'INSERT INTO users (full_name, email, password_hash, phone, role) VALUES (?, ?, ?, ?, ?)',
    [fullName, email, passwordHash, phone, role]
  );
  return result.insertId;
}

// The admin's user list, newest first. search (part of a name or email) and role are optional.
// Only the fixed text below is added to the SQL; the values still go in as ? placeholders.
async function findAllForAdmin(db, { search, role }) {
  const where = [];
  const params = [];
  if (search) {
    where.push('(full_name LIKE ? OR email LIKE ?)');
    const pattern = `%${escapeLike(search)}%`;
    params.push(pattern, pattern);
  }
  if (role) {
    where.push('role = ?');
    params.push(role);
  }

  let sql = `SELECT ${PUBLIC_COLUMNS} FROM users`;
  if (where.length > 0) sql += ` WHERE ${where.join(' AND ')}`;
  sql += ' ORDER BY created_at DESC, id DESC';

  const [rows] = await db.query(sql, params);
  return rows;
}

async function updateStatus(db, id, status) {
  await db.query('UPDATE users SET status = ? WHERE id = ?', [status, id]);
}

// The whole row, with password_hash. Only for checking the current password:
// what goes back to the client always comes from findById.
async function findByIdWithPassword(db, id) {
  const [rows] = await db.query('SELECT * FROM users WHERE id = ?', [id]);
  return rows[0];
}

async function updateProfile(db, id, { fullName, email, phone }) {
  await db.query('UPDATE users SET full_name = ?, email = ?, phone = ? WHERE id = ?', [fullName, email, phone, id]);
}

async function updatePassword(db, id, passwordHash) {
  await db.query('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, id]);
}

// How many accounts there are, in total and per role (admin overview).
// SUM(condition) counts the rows where the condition is true (true = 1, false = 0).
async function countByRole(db) {
  const [rows] = await db.query(
    `SELECT COUNT(*) AS total,
            COALESCE(SUM(role = 'customer'), 0) AS customers,
            COALESCE(SUM(role = 'shop_owner'), 0) AS shop_owners,
            COALESCE(SUM(role = 'admin'), 0) AS admins
     FROM users`
  );
  return rows[0];
}

module.exports = {
  findByEmail,
  findById,
  create,
  findAllForAdmin,
  updateStatus,
  findByIdWithPassword,
  updateProfile,
  updatePassword,
  countByRole,
};
