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

module.exports = { create, addItem, addStatus };
