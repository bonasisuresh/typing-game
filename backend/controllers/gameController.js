const userModel = require('../models/userModel');
const gameModel = require('../models/gameModel');
const { getRandomParagraph } = require('../utils/paragraphs');
const {
  calculateTypingMetrics,
  calculateXpEarned,
  calculateLevelFromXp,
} = require('../utils/scoring');
const { evaluateAchievements } = require('../utils/gamification');

/**
 * Generates a random paragraph for Solo Mode.
 */
async function getParagraph(req, res) {
  const { category = 'Random', difficulty = 'medium' } = req.query;
  const result = getRandomParagraph(category, difficulty);
  res.json(result);
}

/**
 * Helper used by both Solo API and Multiplayer Socket to persist a completed game
 * and update user stats, XP, level, and achievements.
 */
async function persistUserGameResult({
  userId,
  gameMode,
  difficulty = 'medium',
  category = 'Random',
  correctChars = 0,
  incorrectChars = 0,
  correctWords = 0,
  incorrectWords = 0,
  completionTime = 1,
  isWin = false,
  roomCode = null,
}) {
  const user = await userModel.findById(userId);
  if (!user) return null;

  const metrics = calculateTypingMetrics({
    correctChars,
    incorrectChars,
    elapsedSeconds: completionTime,
    difficulty,
    isWin,
  });

  const gameRecord = await gameModel.recordGame({
    user_id: userId,
    game_mode: gameMode,
    difficulty,
    category,
    wpm: metrics.wpm,
    cpm: metrics.cpm,
    accuracy: metrics.accuracy,
    score: metrics.score,
    correct_chars: correctChars,
    incorrect_chars: incorrectChars,
    correct_words: correctWords,
    incorrect_words: incorrectWords,
    completion_time: Number(Number(completionTime).toFixed(2)),
    is_win: Boolean(isWin),
    room_code: roomCode,
  });

  const prevGames = user.total_games || 0;
  const newTotalGames = prevGames + 1;
  const newBestWpm = Math.max(user.best_wpm || 0, metrics.wpm);
  const newAvgWpm = Number(
    (((Number(user.average_wpm) || 0) * prevGames + metrics.wpm) / newTotalGames).toFixed(2)
  );
  const newAvgAccuracy = Number(
    (((Number(user.average_accuracy) || 0) * prevGames + metrics.accuracy) / newTotalGames).toFixed(2)
  );
  const newMultiplayerWins = (user.multiplayer_wins || 0) + (isWin ? 1 : 0);

  const xpEarned = calculateXpEarned({
    wpm: metrics.wpm,
    accuracy: metrics.accuracy,
    gameMode,
    isWin,
  });
  const newXp = (user.xp || 0) + xpEarned;
  const levelInfo = calculateLevelFromXp(newXp);

  const updatedUser = await userModel.updateUser(userId, {
    best_wpm: newBestWpm,
    average_wpm: newAvgWpm,
    average_accuracy: newAvgAccuracy,
    total_games: newTotalGames,
    multiplayer_wins: newMultiplayerWins,
    xp: newXp,
    level: levelInfo.level,
  });

  const qualifiedAchievements = evaluateAchievements({
    userStats: updatedUser,
    gameResult: { wpm: metrics.wpm, accuracy: metrics.accuracy, isWin },
  });

  const existingAchievements = await gameModel.getUserAchievements(userId);
  const existingKeys = new Set(existingAchievements.map((a) => a.achievement_key));
  const newlyUnlocked = qualifiedAchievements.filter((a) => !existingKeys.has(a.key));

  if (newlyUnlocked.length > 0) {
    await gameModel.upsertAchievements(userId, newlyUnlocked);
  }

  return {
    game: gameRecord,
    user: updatedUser,
    xpEarned,
    newlyUnlockedAchievements: newlyUnlocked,
  };
}

/**
 * POST /api/games/solo
 * Saves a completed solo typing game for the authenticated user.
 */
async function submitSoloGame(req, res, next) {
  try {
    const {
      difficulty = 'medium',
      category = 'Random',
      correctChars,
      incorrectChars,
      correctWords = 0,
      incorrectWords = 0,
      completionTime,
    } = req.body;

    if (
      typeof correctChars !== 'number' ||
      typeof incorrectChars !== 'number' ||
      typeof completionTime !== 'number' ||
      correctChars < 0 ||
      incorrectChars < 0 ||
      completionTime <= 0
    ) {
      return res.status(400).json({ message: 'Invalid game result payload.' });
    }

    const result = await persistUserGameResult({
      userId: req.user.id,
      gameMode: 'solo',
      difficulty,
      category,
      correctChars,
      incorrectChars,
      correctWords,
      incorrectWords,
      completionTime,
      isWin: false,
    });

    res.status(201).json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getParagraph,
  submitSoloGame,
  persistUserGameResult,
};
