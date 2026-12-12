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

// ids in URLs must be whole numbers above 0 ("abc" or "-1" are not)
function isValidId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0;
}

// a real calendar date written as YYYY-MM-DD ("12/12/2026" and "2026-02-31" are not)
function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split('-').map(Number);
  // JavaScript turns 31 February into 3 March, so check that the date stayed the same
  const date = new Date(year, month - 1, day);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

module.exports = { isValidEmail, isStrongPassword, isFilled, isValidId, isValidDate };
