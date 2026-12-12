// Creates the admin account. Run from the server folder:
//   node database/createAdmin.js "Admin" admin@komsu.app YourPassword1
// Credentials come from the command line, never from the code.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const bcrypt = require('bcryptjs');
const pool = require('../src/config/db');
const userModel = require('../src/models/userModel');
const { isValidEmail, isStrongPassword } = require('../src/utils/validators');

async function main() {
  const [fullName, rawEmail, password] = process.argv.slice(2);
  const email = String(rawEmail || '').trim().toLowerCase();

  if (!fullName || !isValidEmail(email) || !isStrongPassword(password)) {
    console.log('Usage: node database/createAdmin.js "Full name" email password');
    console.log('The password needs 8 or more characters with a number.');
    process.exitCode = 1;
    return;
  }

  // safe to run twice: never overwrite an existing account
  const existing = await userModel.findByEmail(pool, email);
  if (existing) {
    console.log(`An account with ${email} already exists (role: ${existing.role}). Nothing changed.`);
    return;
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const id = await userModel.create(pool, { fullName, email, passwordHash, phone: null, role: 'admin' });
  console.log(`Admin created: ${email} (id ${id})`);
}

main()
  .catch((err) => {
    console.error('Could not create the admin:', err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end()); // close the pool so the script can exit
