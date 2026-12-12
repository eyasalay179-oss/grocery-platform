const pool = require('../config/db');
const productModel = require('../models/productModel');
const httpError = require('../utils/httpError');

// Product details page. A hidden product, or one from a shop that is not approved -> 404.
async function getProduct(id) {
  const product = await productModel.findVisibleById(pool, id);
  if (!product) throw httpError(404, 'Product not found');
  return product;
}

module.exports = { getProduct };
