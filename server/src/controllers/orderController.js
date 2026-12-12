const orderService = require('../services/orderService');
const httpError = require('../utils/httpError');
const { toText } = require('../utils/formValues');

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

module.exports = { placeOrder };
