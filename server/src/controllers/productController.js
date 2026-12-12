const productService = require('../services/productService');
const httpError = require('../utils/httpError');
const { isValidId } = require('../utils/validators');

// GET /api/products/:id   (public product details page)
async function getOne(req, res, next) {
  try {
    if (!isValidId(req.params.id)) throw httpError(404, 'Product not found');

    const product = await productService.getProduct(Number(req.params.id));
    res.json({ product });
  } catch (err) {
    next(err);
  }
}

module.exports = { getOne };
