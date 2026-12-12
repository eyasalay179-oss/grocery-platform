const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const userModel = require('../models/userModel');
const shopModel = require('../models/shopModel');
const httpError = require('../utils/httpError');

function createToken(user) {
  // payload is only id and role, never personal data
  return jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });
}

async function register(data) {
  const existing = await userModel.findByEmail(pool, data.email);
  if (existing) {
    throw httpError(409, 'An account with this email already exists', {
      email: 'An account with this email already exists',
    });
  }

  // 10 = salt rounds: how much work hashing takes (slower = harder to crack)
  const passwordHash = await bcrypt.hash(data.password, 10);

  // user + shop must be saved together, or not at all
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const userId = await userModel.create(conn, {
      fullName: data.fullName,
      email: data.email,
      passwordHash,
      phone: data.phone,
      role: data.role,
    });

    if (data.role === 'shop_owner') {
      await shopModel.create(conn, {
        ownerId: userId,
        name: data.shopName,
        district: data.district,
        phone: data.shopPhone,
        address: data.address,
      });
    }

    await conn.commit();

    const user = await userModel.findById(pool, userId);
    return { token: createToken(user), user };
  } catch (err) {
    await conn.rollback();
    // two sign-ups with the same email at the same moment: the UNIQUE index catches the second one
    if (err.code === 'ER_DUP_ENTRY') {
      throw httpError(409, 'An account with this email already exists', {
        email: 'An account with this email already exists',
      });
    }
    throw err;
  } finally {
    conn.release(); // always give the connection back to the pool
  }
}

async function login(email, password) {
  const user = await userModel.findByEmail(pool, email);

  // same message for wrong email and wrong password, so nobody can find out which emails exist
  const passwordOk = user && (await bcrypt.compare(password, user.password_hash));
  if (!passwordOk) {
    throw httpError(401, 'Invalid email or password');
  }

  // checked after the password, so only the real owner learns the account is suspended
  if (user.status === 'suspended') {
    throw httpError(403, 'Your account is suspended. Please contact support.');
  }

  const { password_hash, ...safeUser } = user; // remove the hash before sending
  return { token: createToken(safeUser), user: safeUser };
}

async function getMe(userId) {
  const user = await userModel.findById(pool, userId);
  if (!user) throw httpError(404, 'User not found');
  return user;
}

module.exports = { register, login, getMe };
