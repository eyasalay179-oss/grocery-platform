// Creates an error with an HTTP status, e.g. httpError(409, 'Email already used').
// "errors" is optional: { fieldName: 'message' } so the form can show it under the right field.
function httpError(status, message, errors) {
  const err = new Error(message);
  err.status = status;
  if (errors) err.errors = errors;
  return err;
}

module.exports = httpError;
