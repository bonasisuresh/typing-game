import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  PlusCircle,
  LogIn,
  Users,
  UserPlus,
  Mail,
  Check,
  X,
  Search,
  Swords,
} from 'lucide-react';
import api from '../services/api';
import { CATEGORIES, DIFFICULTIES, DURATIONS } from '../services/paragraphs';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';

export default function MultiplayerHomePage() {
  const { socket, connected } = useSocket();
  const { addToast } = useToast();
  const navigate = useNavigate();

  // Create Room state
  const [difficulty, setDifficulty] = useState('medium');
  const [duration, setDuration] = useState(60);
  const [category, setCategory] = useState('Random');
  const [creating, setCreating] = useState(false);

  // Join Room state
  const [joinCode, setJoinCode] = useState('');
  const [joining, setJoining] = useState(false);
  const [joinError, setJoinError] = useState('');

  // Friends & Invitations state
  const [friends, setFriends] = useState([]);
  const [invitations, setInvitations] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState([]);

  const loadSocialData = useCallback(async () => {
    try {
      const [fRes, iRes] = await Promise.all([
        api.get('/friends'),
        api.get('/friends/invitations'),
      ]);
      setFriends(fRes.data.friends || []);
      setInvitations(iRes.data.invitations || []);
    } catch {
      // Ignore if backend not ready
    }
  }, []);

  useEffect(() => {
    loadSocialData();
  }, [loadSocialData]);

  useEffect(() => {
    if (!socket) return;
    const onInvite = (inv) => {
      setInvitations((prev) => [inv, ...prev]);
    };
    socket.on('invitation:received', onInvite);
    return () => socket.off('invitation:received', onInvite);
  }, [socket]);

  const handleCreateRoom = () => {
    if (!socket || !connected) {
      addToast('Connecting to multiplayer server... please try again.', 'error');
      return;
    }
    setCreating(true);
    socket.emit('room:create', { difficulty, duration, category }, (res) => {
      setCreating(false);
      if (res?.ok && res.room) {
        navigate(`/multiplayer/room/${res.room.roomCode}`, { state: { room: res.room } });
      } else {
        addToast(res?.message || 'Failed to create room.', 'error');
      }
    });
  };

  const handleJoinRoom = async (e) => {
    e.preventDefault();
    setJoinError('');
    const code = joinCode.toUpperCase().trim();
    if (code.length !== 6) {
      setJoinError('Room code must be 6 characters.');
      return;
    }
    if (!socket || !connected) {
      setJoinError('Not connected to multiplayer server.');
      return;
    }

    setJoining(true);
    socket.emit('room:join', { roomCode: code }, (res) => {
      setJoining(false);
      if (res?.ok && res.room) {
        navigate(`/multiplayer/room/${res.room.roomCode}`, { state: { room: res.room } });
      } else {
        setJoinError(res?.message || 'Could not join room.');
      }
    });
  };

  const handleSearchUsers = async (q) => {
    setSearchQuery(q);
    if (!q.trim()) {
      setSearchResults([]);
      return;
    }
    try {
      const { data } = await api.get('/friends/search', { params: { q } });
      setSearchResults(data.users || []);
    } catch {
      setSearchResults([]);
    }
  };

  const handleAddFriend = async (friendId) => {
    try {
      const { data } = await api.post('/friends/add', { friendId });
      setFriends(data.friends || []);
      setSearchQuery('');
      setSearchResults([]);
      addToast('Friend added!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not add friend.', 'error');
    }
  };

  const handleRespondInvite = async (inv, status) => {
    try {
      await api.patch(`/friends/invitations/${inv.id}`, { status });
      setInvitations((prev) => prev.filter((item) => item.id !== inv.id));
      if (status === 'accepted') {
        navigate(`/multiplayer/room/${inv.room_code}`);
      }
    } catch {
      addToast('Could not update invitation.', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
            <Swords className="w-7 h-7 text-cyan-400" />
            Multiplayer Battle Lobby
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Create a private arena, join with a 6-character code, or accept friend invitations.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-900 border border-slate-800">
          <span
            className={`w-2 h-2 rounded-full ${connected ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`}
          />
          {connected ? 'Live Server Connected' : 'Connecting...'}
        </div>
      </div>

      {/* Main 3-Column Options */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* A. CREATE ROOM */}
        <div className="glass-card p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
                <PlusCircle className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-white">Create Room</h2>
                <p className="text-xs text-slate-400">Host a private match</p>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Difficulty</label>
              <div className="grid grid-cols-3 gap-2">
                {DIFFICULTIES.map((d) => (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setDifficulty(d.id)}
                    className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                      difficulty === d.id
                        ? 'bg-purple-600/25 border-purple-400 text-purple-200'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {d.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Duration</label>
              <div className="grid grid-cols-3 gap-2">
                {DURATIONS.map((sec) => (
                  <button
                    key={sec}
                    type="button"
                    onClick={() => setDuration(sec)}
                    className={`py-2 rounded-xl text-xs font-semibold border transition-all ${
                      duration === sec
                        ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {sec}s
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="arena-input py-2 text-xs"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            onClick={handleCreateRoom}
            disabled={creating || !connected}
            className="neon-btn-primary w-full"
          >
            <PlusCircle className="w-4 h-4" />
            {creating ? 'Creating Room...' : 'Create Private Room'}
          </button>
        </div>

        {/* B. JOIN ROOM */}
        <div className="glass-card p-6 space-y-5 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-500/30 flex items-center justify-center">
                <LogIn className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <h2 className="font-display text-lg font-bold text-white">Join Room</h2>
                <p className="text-xs text-slate-400">Enter a 6-character code</p>
              </div>
            </div>

            <form onSubmit={handleJoinRoom} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Room Code</label>
                <input
                  type="text"
                  maxLength={6}
                  value={joinCode}
                  onChange={(e) => {
                    setJoinCode(e.target.value.toUpperCase());
                    setJoinError('');
                  }}
                  placeholder="e.g. X7K9P2"
                  className="arena-input font-display text-center text-2xl tracking-[0.35em] uppercase"
                />
              </div>

              {joinError && (
                <div className="p-3 rounded-xl bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs">
                  {joinError}
                </div>
              )}

              <button
                type="submit"
                disabled={joining || !connected}
                className="neon-btn-primary w-full"
              >
                <LogIn className="w-4 h-4" />
                {joining ? 'Joining...' : 'Join Battle Room'}
              </button>
            </form>
          </div>

          <div className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 text-xs text-slate-400">
            Have an invitation link? Opening it directly will automatically place you into your
            friend&apos;s waiting room.
          </div>
        </div>

        {/* C. INVITE FRIENDS & INCOMING INVITATIONS */}
        <div className="glass-card p-6 space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-500/20 border border-blue-500/30 flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-white">Friends &amp; Invites</h2>
              <p className="text-xs text-slate-400">Add friends &amp; accept room invites</p>
            </div>
          </div>

          {/* Incoming Invitations */}
          <div className="space-y-2">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Mail className="w-3.5 h-3.5 text-cyan-400" />
              Incoming Invitations ({invitations.length})
            </h3>
            {invitations.length === 0 ? (
              <p className="text-xs text-slate-500 py-2">No pending invitations.</p>
            ) : (
              <div className="space-y-2 max-h-36 overflow-y-auto pr-1">
                {invitations.map((inv) => (
                  <div
                    key={inv.id}
                    className="flex items-center justify-between p-2.5 rounded-xl bg-slate-900/90 border border-cyan-500/30"
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-white truncate">
                        {inv.sender?.username || 'Player'}
                      </div>
                      <div className="text-[11px] text-cyan-400 font-mono">
                        Room: {inv.room_code}
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleRespondInvite(inv, 'accepted')}
                        className="p-1.5 rounded-lg bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30"
                        title="Accept"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleRespondInvite(inv, 'rejected')}
                        className="p-1.5 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/30"
                        title="Reject"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Search & Add Friends */}
          <div className="space-y-2 pt-2 border-t border-slate-800">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearchUsers(e.target.value)}
                placeholder="Search players to add friend..."
                className="arena-input py-2 pl-9 text-xs"
              />
            </div>

            {searchResults.length > 0 && (
              <div className="space-y-1.5 max-h-28 overflow-y-auto">
                {searchResults.map((u) => (
                  <div
                    key={u.id}
                    className="flex items-center justify-between p-2 rounded-lg bg-slate-900 border border-slate-800"
                  >
                    <span className="text-xs text-white font-medium">{u.username}</span>
                    <button
                      onClick={() => handleAddFriend(u.id)}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 text-xs hover:bg-cyan-500/30"
                    >
                      <UserPlus className="w-3.5 h-3.5" />
                      Add
                    </button>
                  </div>
                ))}
              </div>
            )}

            <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 pt-1">
              Friends List ({friends.length})
            </h3>
            {friends.length === 0 ? (
              <p className="text-xs text-slate-500">
                Search for players above to build your friends list.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-32 overflow-y-auto">
                {friends.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between p-2 rounded-xl bg-slate-900/70 border border-slate-800"
                  >
                    <div className="flex items-center gap-2">
                      <img
                        src={
                          f.profile_picture ||
                          `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${f.username}`
                        }
                        alt={f.username}
                        className="w-6 h-6 rounded-md"
                      />
                      <span className="text-xs font-medium text-white">{f.username}</span>
                    </div>
                    <span className="text-[11px] text-slate-400">Best: {f.best_wpm || 0} WPM</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
