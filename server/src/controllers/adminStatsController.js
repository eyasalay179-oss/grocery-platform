const adminStatsService = require('../services/adminStatsService');

// GET /api/admin/stats
async function getStats(req, res, next) {
  try {
    const stats = await adminStatsService.getStats();
    res.json({ stats });
  } catch (err) {
    next(err);
  }
}

module.exports = { getStats };
