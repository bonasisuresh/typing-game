const { getSupabase } = require('../config/supabase');

async function createRoom({ roomCode, hostId, players, gameSettings, paragraph }) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('rooms')
    .insert({
      room_code: roomCode,
      host_id: hostId,
      players,
      game_settings: gameSettings,
      status: 'waiting',
      paragraph,
    })
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

async function findByCode(roomCode) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('rooms')
    .select('*')
    .eq('room_code', roomCode.toUpperCase().trim())
    .maybeSingle();

  if (error) throw error;
  return data;
}

async function updateRoom(roomCode, updates) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('rooms')
    .update({ ...updates, updated_at: new Date().toISOString() })
    .eq('room_code', roomCode.toUpperCase().trim())
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

module.exports = {
  createRoom,
  findByCode,
  updateRoom,
};
