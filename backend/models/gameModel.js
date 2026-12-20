const { getSupabase } = require('../config/supabase');

async function recordGame(gameData) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('game_history')
    .insert(gameData)
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

async function getUserGameHistory(userId, limit = 25) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('game_history')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);

  if (error) throw error;
  return data || [];
}

async function getUserAchievements(userId) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('user_achievements')
    .select('*')
    .eq('user_id', userId)
    .order('unlocked_at', { ascending: true });

  if (error) throw error;
  return data || [];
}

async function upsertAchievements(userId, achievements) {
  if (!achievements.length) return [];
  const supabase = getSupabase();
  const rows = achievements.map((a) => ({
    user_id: userId,
    achievement_key: a.key,
    title: a.title,
    description: a.description,
  }));

  const { data, error } = await supabase
    .from('user_achievements')
    .upsert(rows, { onConflict: 'user_id,achievement_key', ignoreDuplicates: true })
    .select('*');

  if (error) throw error;
  return data || [];
}

async function getLeaderboard(filter = 'all') {
  const supabase = getSupabase();

  if (filter === 'all') {
    const { data, error } = await supabase
      .from('users')
      .select(
        'id, username, profile_picture, best_wpm, average_wpm, average_accuracy, total_games, multiplayer_wins, level, xp'
      )
      .gt('total_games', 0)
      .order('best_wpm', { ascending: false })
      .order('average_accuracy', { ascending: false })
      .limit(50);

    if (error) throw error;
    return data || [];
  }

  // Time-filtered leaderboard (daily, weekly, monthly) computed from game_history
  const now = new Date();
  let since = new Date(0);
  if (filter === 'daily') {
    since = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  } else if (filter === 'weekly') {
    since = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  } else if (filter === 'monthly') {
    since = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
  }

  const { data: games, error } = await supabase
    .from('game_history')
    .select(
      'user_id, wpm, accuracy, is_win, users(id, username, profile_picture, level, xp)'
    )
    .gte('created_at', since.toISOString());

  if (error) throw error;

  const byUser = new Map();
  for (const g of games || []) {
    if (!g.users) continue;
    const entry = byUser.get(g.user_id) || {
      id: g.users.id,
      username: g.users.username,
      profile_picture: g.users.profile_picture,
      level: g.users.level,
      xp: g.users.xp,
      best_wpm: 0,
      total_acc: 0,
      total_games: 0,
      multiplayer_wins: 0,
    };

    entry.best_wpm = Math.max(entry.best_wpm, g.wpm);
    entry.total_acc += Number(g.accuracy);
    entry.total_games += 1;
    if (g.is_win) entry.multiplayer_wins += 1;
    byUser.set(g.user_id, entry);
  }

  return Array.from(byUser.values())
    .map((u) => ({
      id: u.id,
      username: u.username,
      profile_picture: u.profile_picture,
      level: u.level,
      xp: u.xp,
      best_wpm: u.best_wpm,
      average_accuracy: Number((u.total_acc / u.total_games).toFixed(2)),
      total_games: u.total_games,
      multiplayer_wins: u.multiplayer_wins,
    }))
    .sort((a, b) => b.best_wpm - a.best_wpm || b.average_accuracy - a.average_accuracy)
    .slice(0, 50);
}

module.exports = {
  recordGame,
  getUserGameHistory,
  getUserAchievements,
  upsertAchievements,
  getLeaderboard,
};
