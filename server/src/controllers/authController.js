const authService = require('../services/authService');
const httpError = require('../utils/httpError');
const { isValidEmail, isStrongPassword, isFilled } = require('../utils/validators');

// only these two can sign up; admin is created by a script, never from the client
const ALLOWED_ROLES = ['customer', 'shop_owner'];

async function register(req, res, next) {
  try {
    const body = req.body || {};
    const email = String(body.email || '').trim().toLowerCase();
    const errors = {};

    if (!ALLOWED_ROLES.includes(body.role)) errors.role = 'Choose customer or shop owner';
    if (!isFilled(body.fullName)) errors.fullName = 'Full name is required';
    if (!isValidEmail(email)) errors.email = 'Enter a valid email address';
    if (!isFilled(body.phone)) errors.phone = 'Phone is required';
    if (!isStrongPassword(body.password)) {
      errors.password = 'Use 8 or more characters with a number';
    }

    // extra fields only for shop owners
    if (body.role === 'shop_owner') {
      if (!isFilled(body.shopName)) errors.shopName = 'Shop name is required';
      if (!isFilled(body.district)) errors.district = 'District is required';
      if (!isFilled(body.shopPhone)) errors.shopPhone = 'Shop phone is required';
      if (!isFilled(body.address)) errors.address = 'Address is required';
    }

    if (Object.keys(errors).length > 0) {
      throw httpError(400, 'Please fix the highlighted fields', errors);
    }

    const result = await authService.register({
      role: body.role,
      fullName: body.fullName.trim(),
      email,
      phone: body.phone.trim(),
      password: body.password,
      shopName: body.shopName?.trim(),
      district: body.district?.trim(),
      shopPhone: body.shopPhone?.trim(),
      address: body.address?.trim(),
    });

    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const body = req.body || {};
    const email = String(body.email || '').trim().toLowerCase();

    // typeof check: bcrypt crashes if the password is not text (e.g. a number)
    if (!email || typeof body.password !== 'string' || !body.password) {
      throw httpError(400, 'Email and password are required');
    }

    const result = await authService.login(email, body.password);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function me(req, res, next) {
  try {
    // req.user was set by verifyToken
    const user = await authService.getMe(req.user.id);
    res.json({ user });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, me };
