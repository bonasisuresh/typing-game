const { getSupabase } = require('../config/supabase');

async function getFriends(userId) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('friends')
    .select(
      'id, friend_id, status, created_at, friend:users!friends_friend_id_fkey(id, username, profile_picture, best_wpm, level)'
    )
    .eq('user_id', userId)
    .eq('status', 'accepted');

  if (error) throw error;
  return (data || []).map((row) => ({
    friendshipId: row.id,
    ...row.friend,
  }));
}

async function addFriend(userId, friendId) {
  const supabase = getSupabase();
  // Create bidirectional accepted friendship for smooth UX
  const { error } = await supabase.from('friends').upsert(
    [
      { user_id: userId, friend_id: friendId, status: 'accepted' },
      { user_id: friendId, friend_id: userId, status: 'accepted' },
    ],
    { onConflict: 'user_id,friend_id' }
  );
  if (error) throw error;
  return true;
}

async function createInvitation({ senderId, receiverId, roomCode }) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('friend_invitations')
    .insert({
      sender_id: senderId,
      receiver_id: receiverId,
      room_code: roomCode.toUpperCase().trim(),
      status: 'pending',
    })
    .select(
      'id, room_code, status, created_at, sender:users!friend_invitations_sender_id_fkey(id, username, profile_picture, level)'
    )
    .single();

  if (error) throw error;
  return data;
}

async function getIncomingInvitations(userId) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('friend_invitations')
    .select(
      'id, room_code, status, created_at, sender:users!friend_invitations_sender_id_fkey(id, username, profile_picture, level)'
    )
    .eq('receiver_id', userId)
    .eq('status', 'pending')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data || [];
}

async function respondToInvitation(invitationId, userId, status) {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('friend_invitations')
    .update({ status })
    .eq('id', invitationId)
    .eq('receiver_id', userId)
    .select('*')
    .single();

  if (error) throw error;
  return data;
}

module.exports = {
  getFriends,
  addFriend,
  createInvitation,
  getIncomingInvitations,
  respondToInvitation,
};
