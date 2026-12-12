const shopService = require('../services/shopService');
const httpError = require('../utils/httpError');
const { toText } = require('../utils/formValues');

// GET /api/shops?district=Başakşehir   (no district = shops from every district)
async function list(req, res, next) {
  try {
    const district = toText(req.query.district);
    if (district.length > 60) throw httpError(400, 'District must be 60 characters or fewer');

    const shops = await shopService.listShops(district);
    res.json({ shops });
  } catch (err) {
    next(err);
  }
}

module.exports = { list };
