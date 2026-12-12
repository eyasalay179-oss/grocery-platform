const pool = require('../config/db');
const shopModel = require('../models/shopModel');

// Public shop pages (home page now, the shop page in Step 10).

// pending, rejected and suspended shops are never in this list (BR-02)
async function listShops(district) {
  return shopModel.findApproved(pool, district);
}

module.exports = { listShops };
