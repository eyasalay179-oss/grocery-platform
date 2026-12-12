const pool = require('../config/db');
const productModel = require('../models/productModel');
const shopModel = require('../models/shopModel');
const categoryModel = require('../models/categoryModel');
const { deleteImage } = require('./imageService');
const httpError = require('../utils/httpError');

// Business rules for a shop owner's own products.

async function getOwnShop(ownerId) {
  const shop = await shopModel.findByOwnerId(pool, ownerId);
  if (!shop) throw httpError(404, 'You do not have a shop yet');
  return shop;
}

// ownership check: the product must belong to the logged-in owner's shop
async function getOwnProduct(ownerId, productId) {
  const shop = await getOwnShop(ownerId);
  const product = await productModel.findById(pool, productId);
  if (!product) throw httpError(404, 'Product not found');
  if (product.shop_id !== shop.id) throw httpError(403, 'This product belongs to another shop');
  return product;
}

async function checkCategory(categoryId) {
  const category = await categoryModel.findById(pool, categoryId);
  if (!category) {
    throw httpError(400, 'Please fix the highlighted fields', { categoryId: 'Choose a category from the list' });
  }
}

async function list(ownerId) {
  const shop = await getOwnShop(ownerId);
  return productModel.findByShop(pool, shop.id);
}

async function create(ownerId, data, file) {
  const shop = await getOwnShop(ownerId);
  await checkCategory(data.categoryId);

  const id = await productModel.create(pool, shop.id, { ...data, imageUrl: file ? file.url : null });
  return productModel.findById(pool, id);
}

// a new photo replaces the old one; data.removeImage removes it without a new one
async function update(ownerId, productId, data, file) {
  const product = await getOwnProduct(ownerId, productId);
  await checkCategory(data.categoryId);

  let imageUrl = product.image_url;
  if (file) imageUrl = file.url;
  else if (data.removeImage) imageUrl = null;

  await productModel.update(pool, productId, { ...data, imageUrl });

  // delete the old file only after the database points to the new one
  if (imageUrl !== product.image_url) await deleteImage(product.image_url);

  return productModel.findById(pool, productId);
}

async function setAvailability(ownerId, productId, isAvailable) {
  await getOwnProduct(ownerId, productId);
  await productModel.updateAvailability(pool, productId, isAvailable);
  return productModel.findById(pool, productId);
}

async function remove(ownerId, productId) {
  const product = await getOwnProduct(ownerId, productId);
  await productModel.remove(pool, productId);
  await deleteImage(product.image_url);
}

module.exports = { list, getOwnProduct, create, update, setAvailability, remove };
