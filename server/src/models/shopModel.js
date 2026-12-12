// SQL for the shops table. More queries are added in later steps.

// a new shop always starts as 'pending' (the table default) until the admin approves it
async function create(db, { ownerId, name, district, phone, address }) {
  const [result] = await db.query(
    'INSERT INTO shops (owner_id, name, district, phone, address) VALUES (?, ?, ?, ?, ?)',
    [ownerId, name, district, phone, address]
  );
  return result.insertId;
}

module.exports = { create };
