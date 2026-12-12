// SQL for the users table only. No business rules here.
// "db" is the pool, or a connection when we are inside a transaction.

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

module.exports = { findByEmail, findById, create };
