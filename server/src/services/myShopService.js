const pool = require('../config/db');
const shopModel = require('../models/shopModel');
const orderModel = require('../models/orderModel');
const productModel = require('../models/productModel');
const { deleteImage } = require('./imageService');
const httpError = require('../utils/httpError');

// Business rules for the logged-in owner's own shop (BR-08: one owner = one shop).

async function getMyShop(ownerId) {
  const shop = await shopModel.findByOwnerId(pool, ownerId);
  if (!shop) throw httpError(404, 'You do not have a shop yet');
  return shop;
}

async function updateProfile(ownerId, data, file) {
  const shop = await getMyShop(ownerId);
  const logoUrl = file ? file.url : shop.logo_url;

  await shopModel.updateProfile(pool, shop.id, { ...data, logoUrl });

  // resubmit: a rejected shop that saves its fixed details goes back to the admin as pending
  if (shop.status === 'rejected') {
    await shopModel.updateStatus(pool, shop.id, 'rejected', 'pending', null);
  }

  // delete the old logo only after the database points to the new one
  if (logoUrl !== shop.logo_url) await deleteImage(shop.logo_url);

  return shopModel.findByOwnerId(pool, ownerId);
}

// the "Accepting orders" switch
async function setOpen(ownerId, isOpen) {
  const shop = await getMyShop(ownerId);
  await shopModel.updateOpen(pool, shop.id, isOpen);
  return shopModel.findByOwnerId(pool, ownerId);
}

// the numbers and the low-stock list on the Overview page
async function getStats(ownerId) {
  const shop = await getMyShop(ownerId);
  const numbers = await orderModel.statsByShop(pool, shop.id);
  const lowStock = await productModel.findLowStock(pool, shop.id);
  return { ...numbers, low_stock: lowStock };
}

module.exports = { getMyShop, updateProfile, setOpen, getStats };
