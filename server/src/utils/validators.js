// Small input checks used by the controllers

// something@something.something, no spaces
function isValidEmail(email) {
  return typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

// at least 8 characters and at least one number
function isStrongPassword(password) {
  return typeof password === 'string' && password.length >= 8 && /\d/.test(password);
}

// not missing and not only spaces
function isFilled(value) {
  return typeof value === 'string' && value.trim() !== '';
}

module.exports = { isValidEmail, isStrongPassword, isFilled };
