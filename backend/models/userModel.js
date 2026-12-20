const { getSupabase } = require('../config/supabase');

const SAFE_USER_FIELDS =
  'id, username, email, profile_picture, best_wpm, average_wpm, average_accuracy, total_games, multiplayer_wins, xp, level, created_at, updated_at';

async function findByEmail(email) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', email.toLowerCase().trim())
    .maybeSingle();

  if (error) throw error;
  return data;
}

async function findByUsername(username) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('username', username.trim())
    .maybeSingle();

  if (error) throw error;
  return data;
}

async function findById(id) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('users')
    .select(SAFE_USER_FIELDS)
    .eq('id', id)
    .maybeSingle();

  if (error) throw error;
  return data;
}

async function createUser({ username, email, passwordHash, profilePicture }) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('users')
    .insert({
      username: username.trim(),
      email: email.toLowerCase().trim(),
      password_hash: passwordHash,
      profile_picture: profilePicture || '',
    })
    .select(SAFE_USER_FIELDS)
    .single();

  if (error) throw error;
  return data;
}

async function updateUser(id, updates) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('users')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select(SAFE_USER_FIELDS)
    .single();

  if (error) throw error;
  return data;
}

async function searchUsers(query, excludeUserId) {
  const supabase = getSupabase();
  let req = supabase
    .from('users')
    .select('id, username, profile_picture, level, best_wpm')
    .ilike('username', `%${query.trim()}%`)
    .limit(15);

  if (excludeUserId) {
    req = req.neq('id', excludeUserId);
  }

  const { data, error } = await req;
  if (error) throw error;
  return data || [];
}

module.exports = {
  findByEmail,
  findByUsername,
  findById,
  createUser,
  updateUser,
  searchUsers,
};
