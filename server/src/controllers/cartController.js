const cartService = require('../services/cartService');
const httpError = require('../utils/httpError');
const { isValidId } = require('../utils/validators');
const { toBoolean } = require('../utils/formValues');

// a whole number, 1 or more ("2.5", "0" and "abc" are not)
function readQuantity(value) {
  const quantity = Number(value);
  if (!Number.isInteger(quantity) || quantity < 1) {
    throw httpError(400, 'Quantity must be a whole number of 1 or more');
  }
  return quantity;
}

function readItemId(params) {
  if (!isValidId(params.id)) throw httpError(404, 'Basket item not found');
  return Number(params.id);
}

// GET /api/cart
async function getCart(req, res, next) {
  try {
    const cart = await cartService.getCart(req.user.id);
    res.json({ cart });
  } catch (err) {
    next(err);
  }
}

// POST /api/cart/items   { productId, quantity (default 1), replaceCart (default false) }
async function addItem(req, res, next) {
  try {
    const body = req.body || {};
    if (!isValidId(body.productId)) throw httpError(400, 'productId must be a product id');
    const quantity = body.quantity === undefined ? 1 : readQuantity(body.quantity);

    const cart = await cartService.addItem(req.user.id, {
      productId: Number(body.productId),
      quantity,
      replaceCart: toBoolean(body.replaceCart),
    });
    res.status(201).json({ cart });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/cart/items/:id   { quantity }
async function updateItem(req, res, next) {
  try {
    const itemId = readItemId(req.params);
    const quantity = readQuantity(req.body?.quantity);
    const cart = await cartService.updateItem(req.user.id, itemId, quantity);
    res.json({ cart });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/cart/items/:id
async function removeItem(req, res, next) {
  try {
    const cart = await cartService.removeItem(req.user.id, readItemId(req.params));
    res.json({ cart });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/cart
async function clearCart(req, res, next) {
  try {
    const cart = await cartService.clearCart(req.user.id);
    res.json({ cart });
  } catch (err) {
    next(err);
  }
}

module.exports = { getCart, addItem, updateItem, removeItem, clearCart };
