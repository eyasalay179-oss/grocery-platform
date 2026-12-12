const pool = require('../config/db');
const shopModel = require('../models/shopModel');
const categoryModel = require('../models/categoryModel');
const productModel = require('../models/productModel');
const httpError = require('../utils/httpError');

// Public shop pages: the home page list and the shop page.

// pending, rejected and suspended shops are never in this list (BR-02)
async function listShops(district) {
  return shopModel.findApproved(pool, district);
}

// for customers a shop that is not approved simply does not exist
async function getVisibleShop(id) {
  const shop = await shopModel.findApprovedById(pool, id);
  if (!shop) throw httpError(404, 'Shop not found');
  return shop;
}

// the shop page: the shop + the categories for its tabs
async function getShop(id) {
  const shop = await getVisibleShop(id);
  const categories = await categoryModel.findUsedByShop(pool, id);
  return { shop, categories };
}

async function listShopProducts(id, filters) {
  await getVisibleShop(id);
  return productModel.findVisibleByShop(pool, id, filters);
}

module.exports = { listShops, getShop, listShopProducts };
