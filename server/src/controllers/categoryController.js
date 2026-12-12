const categoryService = require('../services/categoryService');
const httpError = require('../utils/httpError');
const { isValidId } = require('../utils/validators');

// trims and checks the name, so add and rename follow the same rules
function readName(body) {
  const name = typeof body?.name === 'string' ? body.name.trim() : '';
  if (!name) {
    throw httpError(400, 'Category name is required', { name: 'Category name is required' });
  }
  if (name.length > 60) {
    throw httpError(400, 'Use 60 characters or fewer', { name: 'Use 60 characters or fewer' });
  }
  return name;
}

function readId(params) {
  if (!isValidId(params.id)) throw httpError(404, 'Category not found');
  return Number(params.id);
}

async function list(req, res, next) {
  try {
    const categories = await categoryService.list();
    res.json({ categories });
  } catch (err) {
    next(err);
  }
}

async function create(req, res, next) {
  try {
    const category = await categoryService.create(readName(req.body));
    res.status(201).json({ category });
  } catch (err) {
    next(err);
  }
}

async function rename(req, res, next) {
  try {
    const category = await categoryService.rename(readId(req.params), readName(req.body));
    res.json({ category });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    await categoryService.remove(readId(req.params));
    res.json({ message: 'Category deleted' });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, create, rename, remove };
