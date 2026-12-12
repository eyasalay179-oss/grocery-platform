const pool = require('../config/db');
const cartModel = require('../models/cartModel');
const productModel = require('../models/productModel');
const httpError = require('../utils/httpError');

// money with 2 decimals (44.9 * 3 gives 134.70000000000002 in JavaScript)
function round2(value) {
  return Math.round(value * 100) / 100;
}

// what is wrong with a basket line, or null. Any problem blocks checkout.
function lineProblem(row) {
  if (!row.is_available) return 'Not sold any more. Remove it from your basket.';
  if (row.stock_quantity === 0) return 'Sold out. Remove it from your basket.';
  if (row.quantity > row.stock_quantity) return `Only ${row.stock_quantity} left. Lower the quantity.`;
  return null;
}

const EMPTY_CART = {
  shop: null,
  items: [],
  item_count: 0,
  subtotal: 0,
  delivery_fee: 0,
  total: 0,
  can_checkout: false,
};

// Turns the SQL rows into the basket the client shows: lines, totals and "can I check out?"
function buildCart(rows) {
  if (rows.length === 0) return EMPTY_CART;

  // the one-shop rule means every line has the same shop
  const first = rows[0];
  const shop = {
    id: first.shop_id,
    name: first.shop_name,
    delivery_fee: first.delivery_fee,
    min_order_amount: first.min_order_amount,
    accepting_orders: first.shop_status === 'approved' && first.shop_is_open,
  };

  const items = rows.map((row) => ({
    id: row.id,
    product_id: row.product_id,
    name: row.name,
    unit: row.unit,
    image_url: row.image_url,
    price: row.price,
    quantity: row.quantity,
    stock_quantity: row.stock_quantity,
    line_total: round2(row.price * row.quantity),
    problem: lineProblem(row),
  }));

  const subtotal = round2(items.reduce((sum, item) => sum + item.line_total, 0));
  const canCheckout =
    shop.accepting_orders && items.every((item) => !item.problem) && subtotal >= shop.min_order_amount;

  return {
    shop,
    items,
    item_count: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal,
    delivery_fee: shop.delivery_fee,
    total: round2(subtotal + shop.delivery_fee),
    can_checkout: canCheckout,
  };
}

async function getCart(customerId) {
  const rows = await cartModel.findByCustomer(pool, customerId);
  return buildCart(rows);
}

// can the basket hold `quantity` of this product? (never more than the stock)
function checkStock(product, quantity) {
  if (product.stock_quantity === 0) throw httpError(409, `${product.name} is sold out`);
  if (quantity > product.stock_quantity) {
    throw httpError(409, `Only ${product.stock_quantity} left of ${product.name}`);
  }
}

async function addItem(customerId, { productId, quantity, replaceCart }) {
  // findVisibleById only finds available products of approved shops
  const product = await productModel.findVisibleById(pool, productId);
  if (!product) throw httpError(404, 'Product not found');
  if (!product.shop_is_open) throw httpError(409, `${product.shop_name} is closed right now`);

  const rows = await cartModel.findByCustomer(pool, customerId);
  const otherShop = rows.find((row) => row.shop_id !== product.shop_id);

  // one shop per basket (FR-13). The client asks the customer, then may send replaceCart: true
  if (otherShop && !replaceCart) {
    const err = httpError(409, `Your basket has items from ${otherShop.shop_name}`);
    err.code = 'DIFFERENT_SHOP';
    throw err;
  }

  // already in the basket? then the new quantity is the old one + the new one
  const line = rows.find((row) => row.product_id === product.id);
  const newQuantity = (line ? line.quantity : 0) + quantity;
  checkStock(product, newQuantity);

  // emptying the old basket and adding the new product happen together, or not at all
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();
    if (otherShop) await cartModel.clear(conn, customerId);
    await cartModel.upsert(conn, customerId, product.id, newQuantity);
    await conn.commit();
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }

  return getCart(customerId);
}

// a basket line, only if it belongs to this customer
async function getOwnLine(customerId, itemId) {
  const line = await cartModel.findById(pool, itemId);
  if (!line) throw httpError(404, 'Basket item not found');
  if (line.customer_id !== customerId) throw httpError(403, 'This basket item belongs to another customer');
  return line;
}

async function updateItem(customerId, itemId, quantity) {
  const line = await getOwnLine(customerId, itemId);
  const product = await productModel.findVisibleById(pool, line.product_id);
  if (!product) throw httpError(409, 'This product is not sold any more. Remove it from your basket.');
  checkStock(product, quantity);

  await cartModel.updateQuantity(pool, line.id, quantity);
  return getCart(customerId);
}

async function removeItem(customerId, itemId) {
  const line = await getOwnLine(customerId, itemId);
  await cartModel.remove(pool, line.id);
  return getCart(customerId);
}

async function clearCart(customerId) {
  await cartModel.clear(pool, customerId);
  return EMPTY_CART;
}

module.exports = { getCart, addItem, updateItem, removeItem, clearCart };
