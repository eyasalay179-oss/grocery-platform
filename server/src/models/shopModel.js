// SQL for the shops table. More queries are added in later steps.

// a new shop always starts as 'pending' (the table default) until the admin approves it
async function create(db, { ownerId, name, district, phone, address }) {
  const [result] = await db.query(
    'INSERT INTO shops (owner_id, name, district, phone, address) VALUES (?, ?, ?, ?, ?)',
    [ownerId, name, district, phone, address]
  );
  return result.insertId;
}

// the shop of one owner (in GP1 an owner has exactly one shop)
async function findByOwnerId(db, ownerId) {
  const [rows] = await db.query(
    `SELECT id, owner_id, name, description, address, district, phone, logo_url, delivery_fee,
            min_order_amount, is_open, status, rejection_reason, created_at
     FROM shops WHERE owner_id = ?`,
    [ownerId]
  );
  return rows[0];
}

// the fields the owner can change on the Shop profile page
async function updateProfile(db, id, shop) {
  await db.query(
    `UPDATE shops
     SET name = ?, district = ?, phone = ?, address = ?, description = ?,
         delivery_fee = ?, min_order_amount = ?, logo_url = ?
     WHERE id = ?`,
    [
      shop.name, shop.district, shop.phone, shop.address, shop.description,
      shop.deliveryFee, shop.minOrderAmount, shop.logoUrl, id,
    ]
  );
}

async function updateOpen(db, id, isOpen) {
  await db.query('UPDATE shops SET is_open = ? WHERE id = ?', [isOpen, id]);
}

// Shops customers may see: approved ones only (closed shops too, the page shows them faded).
// product_count = products the customer can see. Open shops come first.
async function findApproved(db, district) {
  let sql = `
    SELECT s.id, s.name, s.address, s.district, s.logo_url, s.delivery_fee, s.min_order_amount, s.is_open,
           (SELECT COUNT(*) FROM products p
            WHERE p.shop_id = s.id AND p.is_available = TRUE) AS product_count
    FROM shops s
    WHERE s.status = 'approved'`;
  const params = [];
  if (district) {
    sql += ' AND s.district = ?';
    params.push(district);
  }
  sql += ' ORDER BY s.is_open DESC, s.id';

  const [rows] = await db.query(sql, params);
  return rows;
}

// one shop for its public page, only if it is approved
async function findApprovedById(db, id) {
  const [rows] = await db.query(
    `SELECT id, name, description, address, district, logo_url, delivery_fee, min_order_amount, is_open
     FROM shops WHERE id = ? AND status = 'approved'`,
    [id]
  );
  return rows[0];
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

// for the admin overview: shops customers can see (approved) and shops waiting for the admin (pending)
async function countByStatus(db) {
  const [rows] = await db.query(
    `SELECT COALESCE(SUM(status = 'approved'), 0) AS active_shops,
            COALESCE(SUM(status = 'pending'), 0) AS pending_shops
     FROM shops`
  );
  return rows[0];
}

module.exports = {
  create,
  findByOwnerId,
  updateProfile,
  updateOpen,
  findApproved,
  findApprovedById,
  findAllForAdmin,
  findByIdForAdmin,
  updateStatus,
  countByStatus,
};
