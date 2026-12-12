const pool = require('../config/db');
const categoryModel = require('../models/categoryModel');
const httpError = require('../utils/httpError');

// the table has a UNIQUE name, so MySQL itself refuses duplicates (also "dairy" vs "Dairy").
// we just turn its error into a friendly 409.
function duplicateName() {
  const message = 'A category with this name already exists';
  return httpError(409, message, { name: message });
}

async function list() {
  return categoryModel.findAllWithCounts(pool);
}

async function create(name) {
  try {
    const id = await categoryModel.create(pool, name);
    return { id, name, product_count: 0 };
  } catch (err) {
    throw err.code === 'ER_DUP_ENTRY' ? duplicateName() : err;
  }
}

async function rename(id, name) {
  const category = await categoryModel.findById(pool, id);
  if (!category) throw httpError(404, 'Category not found');

  try {
    await categoryModel.rename(pool, id, name);
    return { id, name };
  } catch (err) {
    throw err.code === 'ER_DUP_ENTRY' ? duplicateName() : err;
  }
}

async function remove(id) {
  const category = await categoryModel.findById(pool, id);
  if (!category) throw httpError(404, 'Category not found');

  const total = await categoryModel.countProducts(pool, id);
  if (total > 0) {
    const products = total === 1 ? '1 product' : `${total} products`;
    throw httpError(409, `"${category.name}" still has ${products}. Move them to another category first.`);
  }

  try {
    await categoryModel.remove(pool, id);
  } catch (err) {
    // a product was added at the same moment: the foreign key stops the delete
    if (err.code === 'ER_ROW_IS_REFERENCED_2') {
      throw httpError(409, `"${category.name}" still has products. Move them to another category first.`);
    }
    throw err;
  }
}

module.exports = { list, create, rename, remove };
