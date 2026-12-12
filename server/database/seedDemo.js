// Demo data that matches the design (PDF pages 3, 5 and 19), so the app looks real in the demo.
// Run from the server folder:
//   node database/seedDemo.js 'YourDemoPassword1'
// Every demo account gets that password. Safe to run twice: anything that already exists is skipped.
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env'), quiet: true });

const bcrypt = require('bcryptjs');
const pool = require('../src/config/db');
const { isStrongPassword } = require('../src/utils/validators');

// phone numbers are placeholders, like in the design
const OWNER_PHONE = '05XX XXX XX XX';
const SHOP_PHONE = '0212 XXX XX XX';

const CUSTOMER = { fullName: 'Eyas Alay', email: 'eyas@example.com', daysAgo: 14 };

// Yıldız Market products (PDF page 5): same names, units, prices and stock
const YILDIZ_PRODUCTS = [
  { name: 'Whole milk', unit: '1 L', price: 39.5, stock: 40, category: 'Dairy',
    description: 'Fresh whole milk in a glass bottle.' },
  { name: 'White cheese', unit: '500 g', price: 145, stock: 12, category: 'Dairy',
    description: 'Ezine type, full fat. Traditional white cheese from a local dairy. Keep refrigerated at 2–6 °C and eat within 5 days after opening.' },
  { name: 'Yoghurt', unit: '1 kg', price: 62.5, stock: 3, category: 'Dairy',
    description: 'Plain set yoghurt.' },
  { name: 'Village bread', unit: '1 loaf', price: 25, stock: 20, category: 'Bakery',
    description: 'Sourdough bread, baked every morning.' },
  { name: 'Simit', unit: '2 pieces', price: 30, stock: 2, category: 'Bakery',
    description: 'Sesame bread rings, fresh from the oven.' },
  { name: 'Tomatoes', unit: '1 kg', price: 44.9, stock: 30, category: 'Fruits & vegetables',
    description: 'Ripe local tomatoes.' },
  { name: 'Apples', unit: '1 kg', price: 52, stock: 25, category: 'Fruits & vegetables',
    description: 'Crisp red apples.' },
  { name: 'Kaşar cheese', unit: '400 g', price: 189.9, stock: 0, category: 'Dairy',
    description: 'Mild kaşar cheese, good for toast.' },
  { name: 'Ayran', unit: '6 × 200 ml', price: 54, stock: 18, category: 'Drinks',
    description: 'Salted yoghurt drink, six small bottles.' },
];

// approved shops in Başakşehir (PDF page 3). Each owner manages one shop.
const APPROVED_SHOPS = [
  { owner: { fullName: 'Kemal Yıldız', email: 'kemal@example.com' },
    name: 'Yıldız Market', district: 'Başakşehir', address: '2. Kısım, Block A No 4',
    description: 'Family shop since 2009.', deliveryFee: 20, minOrder: 150, isOpen: true, daysAgo: 27,
    products: YILDIZ_PRODUCTS },
  { owner: { fullName: 'Osman Çelik', email: 'osman@example.com' },
    name: 'Anadolu Bakkal', district: 'Başakşehir', address: '4. Etap, Block C No 12',
    description: 'Your corner shop for daily needs.', deliveryFee: 0, minOrder: 200, isOpen: true, daysAgo: 40 },
  { owner: { fullName: 'Fatma Şahin', email: 'fatma@example.com' },
    name: 'Taze Manav', district: 'Başakşehir', address: 'Kayaşehir, Block D No 3',
    description: 'Fresh fruit and vegetables every morning.', deliveryFee: 15, minOrder: 100, isOpen: true, daysAgo: 35 },
  { owner: { fullName: 'Emre Kardeş', email: 'emre@example.com' },
    name: 'Kardeşler Market', district: 'Başakşehir', address: 'Güvercintepe, Block B No 18',
    description: 'A big neighbourhood market run by two brothers.', deliveryFee: 25, minOrder: 250, isOpen: true, daysAgo: 50 },
  { owner: { fullName: 'Ahmet Doğan', email: 'ahmet@example.com' },
    name: 'Fırın Ahmet', district: 'Başakşehir', address: '1. Etap, Block E No 2',
    description: 'Bread and simit from our own oven.', deliveryFee: 0, minOrder: 60, isOpen: true, daysAgo: 30 },
  { owner: { fullName: 'Leyla Arslan', email: 'leyla@example.com' },
    name: 'Mahalle Şarküteri', district: 'Başakşehir', address: 'Ziya Gökalp, Block F No 9',
    description: 'Cheese, olives and cold cuts.', deliveryFee: 20, minOrder: 180, isOpen: false, daysAgo: 20 },
];

// applications waiting for the admin (PDF page 19): today, yesterday, 2 days ago
const PENDING_SHOPS = [
  { owner: { fullName: 'Hasan Toprak', email: 'hasan@example.com' },
    name: 'Güneş Bakkal', district: 'Başakşehir', address: 'Altınşehir, Block A No 6',
    deliveryFee: 15, minOrder: 120, daysAgo: 0 },
  { owner: { fullName: 'Elif Sarı', email: 'elif@example.com' },
    name: 'Doğa Manav', district: 'Kadıköy', address: 'Moda, Block B No 11', phone: '0216 XXX XX XX',
    deliveryFee: 10, minOrder: 100, daysAgo: 1 },
  { owner: { fullName: 'Burak Erdem', email: 'burak@example.com' },
    name: 'Köşe Market', district: 'Fatih', address: 'Aksaray, Block C No 5',
    deliveryFee: 20, minOrder: 150, daysAgo: 2 },
];

let added = 0;
let skipped = 0;

// Returns the user's id (new or existing).
// Returns null if the email is already used by a different role, so we don't attach a shop to it.
async function addUser(user, password) {
  const [rows] = await pool.query('SELECT id, role FROM users WHERE email = ?', [user.email]);
  if (rows.length > 0) {
    if (rows[0].role !== user.role) {
      console.log(`  WARNING ${user.email} already exists as ${rows[0].role}, so it was not used`);
      return null;
    }
    console.log(`  skip    user ${user.email} (already exists)`);
    skipped++;
    return rows[0].id;
  }

  // hashed per user, so each one gets its own salt (same password, different hash)
  const passwordHash = await bcrypt.hash(password, 10);
  const [result] = await pool.query(
    `INSERT INTO users (full_name, email, password_hash, phone, role, created_at)
     VALUES (?, ?, ?, ?, ?, NOW() - INTERVAL ? DAY)`,
    [user.fullName, user.email, passwordHash, user.phone, user.role, user.daysAgo]
  );
  console.log(`  added   user ${user.email}`);
  added++;
  return result.insertId;
}

// Returns the shop's id (new or existing). One owner = one shop, so we look it up by owner.
async function addShop(ownerId, shop, status) {
  const [rows] = await pool.query('SELECT id, name, status FROM shops WHERE owner_id = ?', [ownerId]);
  if (rows.length > 0) {
    console.log(`  skip    shop ${rows[0].name} (already exists, ${rows[0].status})`);
    skipped++;
    return rows[0].id;
  }

  const [result] = await pool.query(
    `INSERT INTO shops (owner_id, name, description, address, district, phone,
       delivery_fee, min_order_amount, is_open, status, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW() - INTERVAL ? DAY)`,
    [
      ownerId, shop.name, shop.description || null, shop.address, shop.district, shop.phone || SHOP_PHONE,
      shop.deliveryFee, shop.minOrder, shop.isOpen ?? true, status, shop.daysAgo,
    ]
  );
  console.log(`  added   shop ${shop.name} (${status})`);
  added++;
  return result.insertId;
}

async function addProduct(shopId, product, categoryIds) {
  const [rows] = await pool.query('SELECT id FROM products WHERE shop_id = ? AND name = ?', [shopId, product.name]);
  if (rows.length > 0) {
    console.log(`  skip    product ${product.name} (already exists)`);
    skipped++;
    return;
  }

  const categoryId = categoryIds[product.category];
  if (!categoryId) {
    console.log(`  WARNING category "${product.category}" not found, so ${product.name} was not added`);
    return;
  }

  await pool.query(
    `INSERT INTO products (shop_id, category_id, name, description, price, stock_quantity, unit)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [shopId, categoryId, product.name, product.description, product.price, product.stock, product.unit]
  );
  console.log(`  added   product ${product.name}`);
  added++;
}

// adds the owner, the shop and (if the shop has any) its products
async function addShopWithOwner(shop, status, password, categoryIds) {
  const ownerId = await addUser(
    { ...shop.owner, phone: OWNER_PHONE, role: 'shop_owner', daysAgo: shop.daysAgo },
    password
  );
  if (!ownerId) return;

  const shopId = await addShop(ownerId, shop, status);
  for (const product of shop.products || []) {
    await addProduct(shopId, product, categoryIds);
  }
}

async function main() {
  const password = process.argv[2];
  if (!isStrongPassword(password)) {
    console.log("Usage: node database/seedDemo.js 'YourDemoPassword1'");
    console.log('The password needs 8 or more characters with a number. Every demo account gets it.');
    process.exitCode = 1;
    return;
  }

  // the categories come from seed.sql: turn them into { 'Dairy': 1, 'Bakery': 2, ... }
  const [categories] = await pool.query('SELECT id, name FROM categories');
  if (categories.length === 0) {
    console.log('No categories found. Run seed.sql in MySQL Workbench first.');
    process.exitCode = 1;
    return;
  }
  const categoryIds = {};
  for (const c of categories) categoryIds[c.name] = c.id;

  console.log('Customer');
  await addUser({ ...CUSTOMER, phone: OWNER_PHONE, role: 'customer' }, password);

  console.log('Approved shops');
  for (const shop of APPROVED_SHOPS) {
    await addShopWithOwner(shop, 'approved', password, categoryIds);
  }

  console.log('Pending applications');
  for (const shop of PENDING_SHOPS) {
    await addShopWithOwner(shop, 'pending', password, categoryIds);
  }

  console.log(`\nDone: ${added} added, ${skipped} skipped.`);
  console.log('Log in with any demo email (for example eyas@example.com or kemal@example.com) and the password you used.');
}

main()
  .catch((err) => {
    console.error('Seeding failed:', err.message);
    process.exitCode = 1;
  })
  .finally(() => pool.end()); // close the pool so the script can exit
