const userModel = require('../models/userModel');
const gameModel = require('../models/gameModel');
const { validateUsername } = require('../middleware/validateMiddleware');
const { ACHIEVEMENTS } = require('../utils/gamification');
const { calculateLevelFromXp } = require('../utils/scoring');

async function getProfile(req, res, next) {
  try {
    const targetId = req.params.userId || req.user.id;
    const user = await userModel.findById(targetId);
    if (!user) {
      return res.status(404).json({ message: 'Player profile not found.' });
    }

    const [history, unlockedRows] = await Promise.all([
      gameModel.getUserGameHistory(targetId, 30),
      gameModel.getUserAchievements(targetId),
    ]);

    const unlockedMap = new Map(unlockedRows.map((a) => [a.achievement_key, a.unlocked_at]));
    const achievements = ACHIEVEMENTS.map((def) => ({
      ...def,
      unlocked: unlockedMap.has(def.key),
      unlockedAt: unlockedMap.get(def.key) || null,
    }));

    const levelProgress = calculateLevelFromXp(user.xp || 0);

    res.json({
      user,
      levelProgress,
      history,
      achievements,
    });
  } catch (err) {
    next(err);
  }
}

async function updateProfile(req, res, next) {
  try {
    const { username, profilePicture } = req.body;
    const updates = {};

    if (username !== undefined && username !== req.user.username) {
      if (!validateUsername(username)) {
        return res.status(400).json({
          message: 'Username must be 3-24 characters (letters, numbers, underscores only).',
        });
      }
      const existing = await userModel.findByUsername(username);
      if (existing && existing.id !== req.user.id) {
        return res.status(409).json({ message: 'Username is already taken.' });
      }
      updates.username = username.trim();
    }

    if (typeof profilePicture === 'string') {
      updates.profile_picture = profilePicture.trim();
    }

    if (Object.keys(updates).length === 0) {
      return res.json({ user: req.user });
    }

    const updated = await userModel.updateUser(req.user.id, updates);
    res.json({ user: updated });
  } catch (err) {
    next(err);
  }
}

module.exports = { getProfile, updateProfile };
