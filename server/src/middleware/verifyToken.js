const jwt = require('jsonwebtoken');
const httpError = require('../utils/httpError');

// Checks the "Authorization: Bearer <token>" header.
// If the token is valid, req.user = { id, role } for the next handlers.
function verifyToken(req, res, next) {
  const header = req.headers.authorization || '';
  const [type, token] = header.split(' ');

  if (type !== 'Bearer' || !token) {
    return next(httpError(401, 'Please log in first'));
  }

  try {
    // throws if the token was changed or has expired
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id: payload.id, role: payload.role };
    next();
  } catch (err) {
    const message = err.name === 'TokenExpiredError'
      ? 'Your session has expired. Please log in again.'
      : 'Invalid token. Please log in again.';
    next(httpError(401, message));
  }
}

module.exports = verifyToken;
