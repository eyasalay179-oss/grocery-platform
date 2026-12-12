const shopService = require('../services/shopService');
const httpError = require('../utils/httpError');
const { toText } = require('../utils/formValues');
const { isValidId } = require('../utils/validators');

function readShopId(params) {
  if (!isValidId(params.id)) throw httpError(404, 'Shop not found');
  return Number(params.id);
}

// GET /api/shops?district=Başakşehir   (no district = shops from every district)
async function list(req, res, next) {
  try {
    const district = toText(req.query.district);
    if (district.length > 60) throw httpError(400, 'District must be 60 characters or fewer');

    const shops = await shopService.listShops(district);
    res.json({ shops });
  } catch (err) {
    next(err);
  }
}

// GET /api/shops/:id
async function getOne(req, res, next) {
  try {
    const { shop, categories } = await shopService.getShop(readShopId(req.params));
    res.json({ shop, categories });
  } catch (err) {
    next(err);
  }
}

// GET /api/shops/:id/products?search=milk&categoryId=1   (both are optional)
async function listProducts(req, res, next) {
  try {
    const shopId = readShopId(req.params);

    const search = toText(req.query.search);
    if (search.length > 100) throw httpError(400, 'Search must be 100 characters or fewer');

    const categoryId = toText(req.query.categoryId);
    if (categoryId && !isValidId(categoryId)) throw httpError(400, 'categoryId must be a category id');

    const products = await shopService.listShopProducts(shopId, {
      search,
      categoryId: categoryId ? Number(categoryId) : null,
    });
    res.json({ products });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getOne, listProducts };
