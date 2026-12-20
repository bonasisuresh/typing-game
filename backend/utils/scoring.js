/**
 * Server-side typing metrics, score calculation, and validation helpers.
 */

const DIFFICULTY_MULTIPLIER = {
  easy: 1.0,
  medium: 1.25,
  hard: 1.5,
};

/**
 * Calculates WPM, CPM, Accuracy, and Score from character counts and elapsed seconds.
 */
function calculateTypingMetrics({
  correctChars = 0,
  incorrectChars = 0,
  elapsedSeconds = 1,
  difficulty = 'medium',
  isWin = false,
}) {
  const safeSeconds = Math.max(1, Number(elapsedSeconds) || 1);
  const minutes = safeSeconds / 60;
  const totalTyped = Math.max(0, Number(correctChars) + Number(incorrectChars));

  // Standard WPM = (correct characters / 5) / minutes
  const wpm = Math.max(0, Math.round(correctChars / 5 / minutes));
  const cpm = Math.max(0, Math.round(totalTyped / minutes));
  const accuracy =
    totalTyped > 0 ? Number(((correctChars / totalTyped) * 100).toFixed(2)) : 100;

  const mult = DIFFICULTY_MULTIPLIER[String(difficulty).toLowerCase()] || 1.0;
  const winBonus = isWin ? 150 : 0;
  const score = Math.max(0, Math.round(wpm * (accuracy / 100) * 10 * mult + winBonus));

  return {
    wpm,
    cpm,
    accuracy,
    score,
    totalTyped,
  };
}

/**
 * Calculates XP earned from a completed game and determines player level.
 * Level formula: Level 1 starts at 0 XP; each level requires 250 * level XP.
 */
function calculateXpEarned({ wpm, accuracy, gameMode, isWin }) {
  let xp = 25 + Math.round(wpm * 0.6) + Math.round(accuracy * 0.25);
  if (gameMode === 'multiplayer') {
    xp += 20;
    if (isWin) xp += 60;
  }
  return xp;
}

function calculateLevelFromXp(totalXp) {
  let level = 1;
  let remaining = Math.max(0, Number(totalXp) || 0);
  while (remaining >= level * 250) {
    remaining -= level * 250;
    level += 1;
  }
  return {
    level,
    currentLevelXp: remaining,
    nextLevelXp: level * 250,
  };
}

module.exports = {
  calculateTypingMetrics,
  calculateXpEarned,
  calculateLevelFromXp,
};
