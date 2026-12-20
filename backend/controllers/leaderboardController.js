const gameModel = require('../models/gameModel');

async function getLeaderboard(req, res, next) {
  try {
    const { filter = 'all' } = req.query;
    const validFilters = ['daily', 'weekly', 'monthly', 'all'];
    const normalizedFilter = validFilters.includes(filter) ? filter : 'all';

    const leaderboard = await gameModel.getLeaderboard(normalizedFilter);
    res.json({ filter: normalizedFilter, leaderboard });
  } catch (err) {
    next(err);
  }
}

module.exports = { getLeaderboard };
