/**
 * Gamification achievement definitions and evaluator.
 */
const ACHIEVEMENTS = [
  {
    key: 'first_game',
    title: 'First Game',
    description: 'Complete your very first typing match in Solo or Multiplayer mode.',
    icon: 'Rocket',
  },
  {
    key: 'speed_beginner',
    title: 'Speed Beginner',
    description: 'Reach at least 40 WPM in a completed match.',
    icon: 'Zap',
  },
  {
    key: 'speed_master',
    title: 'Speed Master',
    description: 'Reach at least 80 WPM in a completed match.',
    icon: 'Flame',
  },
  {
    key: 'accuracy_master',
    title: 'Accuracy Master',
    description: 'Finish a match with 98% or higher typing accuracy.',
    icon: 'Target',
  },
  {
    key: 'typing_champion',
    title: 'Typing Champion',
    description: 'Achieve 100+ WPM with at least 95% accuracy.',
    icon: 'Crown',
  },
  {
    key: 'multiplayer_winner',
    title: 'Multiplayer Winner',
    description: 'Win a real-time multiplayer battle against other players.',
    icon: 'Trophy',
  },
  {
    key: 'ten_games',
    title: '10 Games Completed',
    description: 'Complete 10 total games across any mode.',
    icon: 'Award',
  },
  {
    key: 'fifty_games',
    title: '50 Games Completed',
    description: 'Complete 50 total games across any mode.',
    icon: 'Medal',
  },
];

/**
 * Evaluates which achievements a user qualifies for after a game.
 */
function evaluateAchievements({ userStats, gameResult }) {
  const unlocked = [];

  if (userStats.total_games >= 1) unlocked.push('first_game');
  if (gameResult.wpm >= 40 || userStats.best_wpm >= 40) unlocked.push('speed_beginner');
  if (gameResult.wpm >= 80 || userStats.best_wpm >= 80) unlocked.push('speed_master');
  if (gameResult.accuracy >= 98) unlocked.push('accuracy_master');
  if (gameResult.wpm >= 100 && gameResult.accuracy >= 95) unlocked.push('typing_champion');
  if (userStats.multiplayer_wins >= 1 || gameResult.isWin) unlocked.push('multiplayer_winner');
  if (userStats.total_games >= 10) unlocked.push('ten_games');
  if (userStats.total_games >= 50) unlocked.push('fifty_games');

  return ACHIEVEMENTS.filter((a) => unlocked.includes(a.key));
}

module.exports = {
  ACHIEVEMENTS,
  evaluateAchievements,
};
