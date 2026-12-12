const orderService = require('../services/orderService');
const httpError = require('../utils/httpError');
const { toText } = require('../utils/formValues');
const { isValidId } = require('../utils/validators');

// checks all checkout fields at once, so the form can show every error under its field
function readCheckout(body = {}) {
  const errors = {};
  const deliveryAddress = toText(body.deliveryAddress);
  const contactPhone = toText(body.contactPhone);
  const note = toText(body.note);

  if (!deliveryAddress) errors.deliveryAddress = 'Delivery address is required';
  else if (deliveryAddress.length > 255) errors.deliveryAddress = 'Use 255 characters or fewer';

  if (!contactPhone) errors.contactPhone = 'Phone is required';
  else if (contactPhone.length > 20) errors.contactPhone = 'Use 20 characters or fewer';

  if (note.length > 255) errors.note = 'Use 255 characters or fewer';

  if (Object.keys(errors).length > 0) {
    throw httpError(400, 'Please fix the highlighted fields', errors);
  }
  return { deliveryAddress, contactPhone, note: note || null };
}

function readOrderId(params) {
  if (!isValidId(params.id)) throw httpError(404, 'Order not found');
  return Number(params.id);
}

// POST /api/orders   { deliveryAddress, contactPhone, note }
// No items or prices in the body: the server takes them from the basket in the database.
async function placeOrder(req, res, next) {
  try {
    const checkout = readCheckout(req.body);
    const order = await orderService.placeOrder(req.user.id, checkout);
    res.status(201).json({ order });
  } catch (err) {
    next(err);
  }
}

// GET /api/orders   (only the orders of the logged-in customer)
async function list(req, res, next) {
  try {
    const orders = await orderService.listOrders(req.user.id);
    res.json({ orders });
  } catch (err) {
    next(err);
  }
}

// GET /api/orders/:id
async function getOne(req, res, next) {
  try {
    const order = await orderService.getOrder(req.user.id, readOrderId(req.params));
    res.json({ order });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/orders/:id/cancel
async function cancel(req, res, next) {
  try {
    const order = await orderService.cancelOrder(req.user.id, readOrderId(req.params));
    res.json({ order });
  } catch (err) {
    next(err);
  }
}

module.exports = { placeOrder, list, getOne, cancel };
