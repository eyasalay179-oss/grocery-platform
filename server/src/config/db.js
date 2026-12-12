const mysql = require('mysql2/promise');

// A pool keeps a few connections open and reuses them,
// instead of opening a new connection for every request.
const pool = mysql.createPool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10,
  decimalNumbers: true, // return DECIMAL columns (prices) as numbers, not strings
  // MySQL 8 needs this to log in after a restart. Only safe on our own PC,
  // so it is off for a remote database (that one uses TLS in deployment).
  allowPublicKeyRetrieval: process.env.DB_HOST === 'localhost',
  // BOOLEAN columns are TINYINT(1) in MySQL (0 or 1): give them to us as true / false
  typeCast(field, next) {
    if (field.type === 'TINY' && field.length === 1) {
      const value = field.string(); // null stays null (e.g. from a LEFT JOIN)
      return value === null ? null : value === '1';
    }
    return next();
  },
});

module.exports = pool;
