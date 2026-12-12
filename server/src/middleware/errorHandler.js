// Central error handler. Controllers call next(err) and every error ends up here.
// Express knows this is an error handler because it has 4 parameters.
function errorHandler(err, req, res, next) {
  const status = err.status || 500;

  // log real server errors so we can debug them
  if (status === 500) {
    console.error(err);
  }

  // never send internal details (like SQL errors) to the client
  const message = status === 500 ? 'Something went wrong on the server' : err.message;

  const body = { message };
  // field errors (from httpError) let the form show each message under its field
  if (err.errors) body.errors = err.errors;
  // a short code the client can act on, e.g. DIFFERENT_SHOP (never for 500, those may be SQL codes)
  if (err.code && status !== 500) body.code = err.code;

  res.status(status).json(body);
}

module.exports = errorHandler;
