const adminUserService = require('../services/adminUserService');
const httpError = require('../utils/httpError');
const { toText } = require('../utils/formValues');
const { isValidId } = require('../utils/validators');

const ROLES = ['customer', 'shop_owner', 'admin'];
const USER_STATUSES = ['active', 'suspended'];

// GET /api/admin/users?search=eyas&role=customer   (both are optional)
async function list(req, res, next) {
  try {
    const search = toText(req.query.search);
    if (search.length > 100) throw httpError(400, 'Search must be 100 characters or fewer');

    const role = req.query.role || undefined; // "?role=" with nothing after it means every role
    if (role !== undefined && !ROLES.includes(role)) {
      throw httpError(400, 'Role must be customer, shop_owner or admin');
    }

    const users = await adminUserService.listUsers({ search, role });
    res.json({ users });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/admin/users/:id/status   { status: "suspended" }  or  { status: "active" }
async function changeStatus(req, res, next) {
  try {
    if (!isValidId(req.params.id)) throw httpError(404, 'User not found');

    const status = req.body?.status;
    if (!USER_STATUSES.includes(status)) throw httpError(400, 'Status must be active or suspended');

    const user = await adminUserService.changeStatus(Number(req.params.id), status);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

module.exports = { list, changeStatus };
