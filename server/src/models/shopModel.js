// SQL for the shops table. More queries are added in later steps.

// a new shop always starts as 'pending' (the table default) until the admin approves it
async function create(db, { ownerId, name, district, phone, address }) {
  const [result] = await db.query(
    'INSERT INTO shops (owner_id, name, district, phone, address) VALUES (?, ?, ?, ?, ?)',
    [ownerId, name, district, phone, address]
  );
  return result.insertId;
}

// shop columns + the owner's details, for the admin pages
const ADMIN_COLUMNS = `
  s.id, s.name, s.description, s.address, s.district, s.phone, s.logo_url,
  s.delivery_fee, s.min_order_amount, s.is_open, s.status, s.rejection_reason, s.created_at,
  u.full_name AS owner_name, u.email AS owner_email, u.phone AS owner_phone`;

// all shops, or only one status. Newest first.
async function findAllForAdmin(db, status) {
  let sql = `SELECT ${ADMIN_COLUMNS} FROM shops s JOIN users u ON u.id = s.owner_id`;
  const params = [];
  if (status) {
    sql += ' WHERE s.status = ?'; // the value still goes in as a ? placeholder
    params.push(status);
  }
  sql += ' ORDER BY s.created_at DESC';

  const [rows] = await db.query(sql, params);
  return rows;
}

async function findByIdForAdmin(db, id) {
  const [rows] = await db.query(
    `SELECT ${ADMIN_COLUMNS} FROM shops s JOIN users u ON u.id = s.owner_id WHERE s.id = ?`,
    [id]
  );
  return rows[0];
}

// Only updates the shop if it still has the status we expect.
// Returns false if someone else changed it in the meantime.
async function updateStatus(db, id, fromStatus, toStatus, reason) {
  const [result] = await db.query(
    'UPDATE shops SET status = ?, rejection_reason = ? WHERE id = ? AND status = ?',
    [toStatus, reason, id, fromStatus]
  );
  return result.affectedRows === 1;
}

module.exports = { create, findAllForAdmin, findByIdForAdmin, updateStatus };
