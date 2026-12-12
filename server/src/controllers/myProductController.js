const myProductService = require('../services/myProductService');
const { discardUpload } = require('../services/imageService');
const httpError = require('../utils/httpError');
const { isValidId } = require('../utils/validators');

// A form with a file (multipart) sends every field as text, e.g. price "39.50" and isAvailable "true".
// These helpers turn the text into real values.
function text(value) {
  return typeof value === 'string' ? value.trim() : '';
}

// null = the field was left empty
function toNumber(value) {
  if (value === undefined || value === null || String(value).trim() === '') return null;
  return Number(value);
}

function toBoolean(value) {
  return value === true || value === 'true';
}

// checks all product fields at once, so the form can show every error under its field
function readProduct(body = {}) {
  const errors = {};
  const name = text(body.name);
  const unit = text(body.unit);
  const description = text(body.description);
  let price = toNumber(body.price);
  const stock = toNumber(body.stockQuantity);

  if (!name) errors.name = 'Product name is required';
  else if (name.length > 100) errors.name = 'Use 100 characters or fewer';

  if (!isValidId(body.categoryId)) errors.categoryId = 'Choose a category';

  if (!unit) errors.unit = 'Unit is required, e.g. 500 g or 1 piece';
  else if (unit.length > 20) errors.unit = 'Use 20 characters or fewer';

  if (description.length > 1000) errors.description = 'Use 1000 characters or fewer';

  if (price === null) {
    errors.price = 'Price is required';
  } else {
    price = Math.round(price * 100) / 100; // money has 2 decimals
    if (!(price > 0)) errors.price = 'Price must be more than 0';
    else if (price > 100000) errors.price = 'Price must be ₺100,000 or less';
  }

  if (stock === null) errors.stockQuantity = 'Stock quantity is required';
  else if (!Number.isInteger(stock) || stock < 0) errors.stockQuantity = 'Use a whole number, 0 or more';
  else if (stock > 100000) errors.stockQuantity = 'Use 100,000 or less';

  if (Object.keys(errors).length > 0) {
    throw httpError(400, 'Please fix the highlighted fields', errors);
  }

  return {
    name,
    categoryId: Number(body.categoryId),
    unit,
    description: description || null,
    price,
    stockQuantity: stock,
    // shown to customers unless the form says otherwise
    isAvailable: body.isAvailable === undefined ? true : toBoolean(body.isAvailable),
    removeImage: toBoolean(body.removeImage),
  };
}

function readId(params) {
  if (!isValidId(params.id)) throw httpError(404, 'Product not found');
  return Number(params.id);
}

async function list(req, res, next) {
  try {
    const products = await myProductService.list(req.user.id);
    res.json({ products });
  } catch (err) {
    next(err);
  }
}

async function getOne(req, res, next) {
  try {
    const product = await myProductService.getOwnProduct(req.user.id, readId(req.params));
    res.json({ product });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const product = await myProductService.create(req.user.id, readProduct(req.body), req.file);
    res.status(201).json({ product });
  } catch (err) {
    await discardUpload(req.file); // the product was not saved, so its photo goes too
    next(err);
  }
}

async function update(req, res, next) {
  try {
    const id = readId(req.params);
    const product = await myProductService.update(req.user.id, id, readProduct(req.body), req.file);
    res.json({ product });
  } catch (err) {
    await discardUpload(req.file);
    next(err);
  }
}

// the "Available" switch on the products table
async function setAvailability(req, res, next) {
  try {
    const id = readId(req.params);
    const isAvailable = req.body?.isAvailable;
    if (typeof isAvailable !== 'boolean') throw httpError(400, 'isAvailable must be true or false');

    const product = await myProductService.setAvailability(req.user.id, id, isAvailable);
    res.json({ product });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await myProductService.remove(req.user.id, readId(req.params));
    res.json({ message: 'Product deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, getOne, create, update, setAvailability, remove };
