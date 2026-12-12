const myShopService = require('../services/myShopService');
const { discardUpload } = require('../services/imageService');
const httpError = require('../utils/httpError');
const { toText, toNumber } = require('../utils/formValues');

// money with 2 decimals, or null when empty
function toMoney(value) {
  const number = toNumber(value);
  return number === null ? null : Math.round(number * 100) / 100;
}

// checks all profile fields at once, so the form can show every error under its field
function readProfile(body = {}) {
  const errors = {};
  const name = toText(body.name);
  const district = toText(body.district);
  const phone = toText(body.phone);
  const address = toText(body.address);
  const description = toText(body.description);
  const deliveryFee = toMoney(body.deliveryFee);
  const minOrderAmount = toMoney(body.minOrderAmount);

  if (!name) errors.name = 'Shop name is required';
  else if (name.length > 100) errors.name = 'Use 100 characters or fewer';

  if (!district) errors.district = 'District is required';
  else if (district.length > 60) errors.district = 'Use 60 characters or fewer';

  if (!phone) errors.phone = 'Phone is required';
  else if (phone.length > 20) errors.phone = 'Use 20 characters or fewer';

  if (!address) errors.address = 'Address is required';
  else if (address.length > 255) errors.address = 'Use 255 characters or fewer';

  if (description.length > 1000) errors.description = 'Use 1000 characters or fewer';

  // 0 is fine (free delivery / no minimum), below 0 is not
  if (deliveryFee === null) errors.deliveryFee = 'Delivery fee is required (0 = free delivery)';
  else if (!(deliveryFee >= 0 && deliveryFee <= 1000)) errors.deliveryFee = 'Use an amount from 0 to 1,000';

  if (minOrderAmount === null) errors.minOrderAmount = 'Minimum order is required (0 = no minimum)';
  else if (!(minOrderAmount >= 0 && minOrderAmount <= 100000)) {
    errors.minOrderAmount = 'Use an amount from 0 to 100,000';
  }

  if (Object.keys(errors).length > 0) {
    throw httpError(400, 'Please fix the highlighted fields', errors);
  }

  return { name, district, phone, address, description: description || null, deliveryFee, minOrderAmount };
}

async function getMyShop(req, res, next) {
  try {
    const shop = await myShopService.getMyShop(req.user.id);
    res.json({ shop });
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const shop = await myShopService.updateProfile(req.user.id, readProfile(req.body), req.file);
    res.json({ shop });
  } catch (err) {
    await discardUpload(req.file); // nothing was saved, so the new logo goes too
    next(err);
  }
}

async function setOpen(req, res, next) {
  try {
    const isOpen = req.body?.isOpen;
    if (typeof isOpen !== 'boolean') throw httpError(400, 'isOpen must be true or false');

    const shop = await myShopService.setOpen(req.user.id, isOpen);
    res.json({ shop });
  } catch (err) {
    next(err);
  }
}

// GET /api/my-shop/stats
async function getStats(req, res, next) {
  try {
    const stats = await myShopService.getStats(req.user.id);
    res.json({ stats });
  } catch (err) {
    next(err);
  }
}

module.exports = { getMyShop, updateProfile, setOpen, getStats };
