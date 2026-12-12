const userService = require('../services/userService');
const httpError = require('../utils/httpError');
const { toText } = require('../utils/formValues');
const { isValidEmail, isStrongPassword } = require('../utils/validators');

const PROFILE_FIELDS = ['fullName', 'email', 'phone'];
const PASSWORD_FIELDS = ['currentPassword', 'newPassword'];

// the "Personal info" card: all three fields are checked together
function readProfile(body) {
  const errors = {};
  const fullName = toText(body.fullName);
  const email = toText(body.email).toLowerCase();
  const phone = toText(body.phone);

  if (!fullName) errors.fullName = 'Full name is required';
  else if (fullName.length > 100) errors.fullName = 'Use 100 characters or fewer';

  if (!isValidEmail(email)) errors.email = 'Enter a valid email address';
  else if (email.length > 120) errors.email = 'Use 120 characters or fewer';

  if (!phone) errors.phone = 'Phone is required';
  else if (phone.length > 20) errors.phone = 'Use 20 characters or fewer';

  if (Object.keys(errors).length > 0) {
    throw httpError(400, 'Please fix the highlighted fields', errors);
  }
  return { fullName, email, phone };
}

// the "Change password" card
function readPassword(body) {
  const errors = {};
  const { currentPassword, newPassword } = body;

  // typeof check: bcrypt crashes if a password is not text (e.g. a number)
  if (typeof currentPassword !== 'string' || !currentPassword) {
    errors.currentPassword = 'Enter your current password';
  }
  if (!isStrongPassword(newPassword)) {
    errors.newPassword = 'Use 8 or more characters with a number';
  } else if (newPassword === currentPassword) {
    errors.newPassword = 'Choose a password that is different from your current one';
  }

  if (Object.keys(errors).length > 0) {
    throw httpError(400, 'Please fix the highlighted fields', errors);
  }
  return { currentPassword, newPassword };
}

// PUT /api/users/me
//   { fullName, email, phone }          saves the profile
//   { currentPassword, newPassword }    changes the password
// Anything else in the body (role, status, ...) is ignored.
async function updateMe(req, res, next) {
  try {
    const body = req.body || {};
    const hasProfile = PROFILE_FIELDS.some((field) => body[field] !== undefined);
    const hasPassword = PASSWORD_FIELDS.some((field) => body[field] !== undefined);
    if (!hasProfile && !hasPassword) throw httpError(400, 'Send your profile details or your passwords');

    const profile = hasProfile ? readProfile(body) : null;
    const password = hasPassword ? readPassword(body) : null;

    // req.user.id comes from the token, so nobody can edit another account
    const user = await userService.updateMe(req.user.id, profile, password);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

module.exports = { updateMe };
