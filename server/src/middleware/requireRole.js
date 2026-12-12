const httpError = require('../utils/httpError');

// Use after verifyToken, e.g. requireRole('admin') or requireRole('shop_owner', 'admin').
// It returns a middleware that only lets those roles through.
function requireRole(...roles) {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(httpError(403, 'You do not have permission to do this'));
    }
    next();
  };
}

module.exports = requireRole;
