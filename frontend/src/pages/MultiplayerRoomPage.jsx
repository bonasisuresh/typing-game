import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import {
  Copy,
  Share2,
  Play,
  CheckCircle2,
  Clock,
  Crown,
  Trophy,
  Medal,
  RotateCcw,
  ArrowLeft,
  Send,
  LayoutDashboard,
  Users,
} from 'lucide-react';
import api from '../services/api';
import { CATEGORIES, DIFFICULTIES, DURATIONS } from '../services/paragraphs';
import { useAuth } from '../context/AuthContext';
import { useSocket } from '../context/SocketContext';
import { useToast } from '../context/ToastContext';
import TypingBox from '../components/TypingBox';
import CountdownOverlay from '../components/CountdownOverlay';

export default function MultiplayerRoomPage() {
  const { roomCode } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const { socket, connected } = useSocket();
  const { addToast } = useToast();

  const [room, setRoom] = useState(location.state?.room || null);
  const [joinError, setJoinError] = useState('');
  const [countdown, setCountdown] = useState(null); // { count, label }
  const [typedText, setTypedText] = useState('');
  const [timeLeft, setTimeLeft] = useState(60);
  const [livePlayers, setLivePlayers] = useState([]);
  const [results, setResults] = useState(null);
  const [friends, setFriends] = useState([]);
  const [invitedIds, setInvitedIds] = useState(new Set());

  const timerRef = useRef(null);

  // Load friends for quick room invites
  useEffect(() => {
    api
      .get('/friends')
      .then((res) => setFriends(res.data.friends || []))
      .catch(() => {});
  }, []);

  // Join room and subscribe to Socket.IO events
  useEffect(() => {
    if (!socket || !connected) return;

    const code = String(roomCode).toUpperCase().trim();
    socket.emit('room:join', { roomCode: code }, (res) => {
      if (res?.ok && res.room) {
        setRoom(res.room);
        setLivePlayers(res.room.players || []);
        setTimeLeft(res.room.gameSettings?.duration || 60);
        if (res.room.results) setResults(res.room.results);
      } else {
        setJoinError(res?.message || 'Unable to join room.');
      }
    });

    const onRoomUpdated = (updatedRoom) => {
      setRoom(updatedRoom);
      setLivePlayers(updatedRoom.players || []);
      if (updatedRoom.status === 'waiting') {
        setResults(null);
        setTypedText('');
        setTimeLeft(updatedRoom.gameSettings?.duration || 60);
      }
    };

    const onCountdown = ({ count, label }) => {
      setCountdown({ count, label });
    };

    const onGameStarted = ({ paragraph, duration, startedAt, room: startedRoom }) => {
      setCountdown(null);
      setResults(null);
      setTypedText('');
      setRoom({ ...startedRoom, paragraph, status: 'playing' });
      setLivePlayers(startedRoom.players || []);
      setTimeLeft(duration);

      if (timerRef.current) clearInterval(timerRef.current);
      timerRef.current = setInterval(() => {
        const elapsed = (Date.now() - startedAt) / 1000;
        const remaining = Math.max(0, Math.ceil(duration - elapsed));
        setTimeLeft(remaining);
        if (remaining <= 0) {
          clearInterval(timerRef.current);
        }
      }, 200);
    };

    const onLeaderboardUpdate = ({ players }) => {
      setLivePlayers(players);
    };

    const onGameFinished = ({ results: finalResults, room: finishedRoom }) => {
      if (timerRef.current) clearInterval(timerRef.current);
      setCountdown(null);
      setResults(finalResults);
      setRoom(finishedRoom);
      refreshUser();
    };

    const onRematchReady = (resetRoom) => {
      if (timerRef.current) clearInterval(timerRef.current);
      setResults(null);
      setTypedText('');
      setRoom(resetRoom);
      setLivePlayers(resetRoom.players || []);
      setTimeLeft(resetRoom.gameSettings?.duration || 60);
    };

    socket.on('room:updated', onRoomUpdated);
    socket.on('game:countdown', onCountdown);
    socket.on('game:started', onGameStarted);
    socket.on('game:leaderboard_update', onLeaderboardUpdate);
    socket.on('game:finished', onGameFinished);
    socket.on('game:rematch_ready', onRematchReady);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      socket.off('room:updated', onRoomUpdated);
      socket.off('game:countdown', onCountdown);
      socket.off('game:started', onGameStarted);
      socket.off('game:leaderboard_update', onLeaderboardUpdate);
      socket.off('game:finished', onGameFinished);
      socket.off('game:rematch_ready', onRematchReady);
    };
  }, [socket, connected, roomCode, refreshUser]);

  const handleLeaveRoom = () => {
    socket?.emit('room:leave', { roomCode });
    navigate('/multiplayer');
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(roomCode.toUpperCase());
    addToast('Room code copied to clipboard!', 'success');
  };

  const handleShareLink = () => {
    const url = `${window.location.origin}/multiplayer/room/${roomCode.toUpperCase()}`;
    navigator.clipboard.writeText(url);
    addToast('Invitation link copied! Share it with your friends.', 'success');
  };

  const handleInviteFriend = async (friendId) => {
    try {
      await api.post('/friends/invitations', { receiverId: friendId, roomCode });
      setInvitedIds((prev) => new Set(prev).add(friendId));
      addToast('Invitation sent!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to send invitation.', 'error');
    }
  };

  const handleTypingChange = (val) => {
    if (!room || room.status !== 'playing') return;
    const capped = val.slice(0, room.paragraph.length);
    setTypedText(capped);
    socket?.emit('game:progress', { roomCode: room.roomCode, typedText: capped });
  };

  if (joinError) {
    return (
      <div className="max-w-lg mx-auto px-4 py-16">
        <div className="glass-card p-8 text-center space-y-4">
          <h2 className="font-display text-2xl font-bold text-rose-400">Room Unavailable</h2>
          <p className="text-sm text-slate-300">{joinError}</p>
          <Link to="/multiplayer" className="neon-btn-primary inline-flex">
            Back to Multiplayer Lobby
          </Link>
        </div>
      </div>
    );
  }

  if (!room) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-cyan-500 border-t-transparent animate-spin" />
      </div>
    );
  }

  const isHost = room.hostId === user?.id;
  const meInRoom = room.players?.find((p) => p.userId === user?.id);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <CountdownOverlay count={countdown?.count} label={countdown?.label} />

      {/* Top Room Header */}
      <div className="glass-card p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <button
            onClick={handleLeaveRoom}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white"
            title="Leave Room"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="text-xs uppercase tracking-wider text-slate-400">Room Code</div>
            <div className="font-display text-2xl font-black tracking-[0.2em] text-cyan-400">
              {room.roomCode}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button onClick={handleCopyCode} className="neon-btn-secondary py-2 px-3.5 text-xs">
            <Copy className="w-3.5 h-3.5" />
            Copy Code
          </button>
          <button onClick={handleShareLink} className="neon-btn-secondary py-2 px-3.5 text-xs">
            <Share2 className="w-3.5 h-3.5" />
            Share Invite Link
          </button>
        </div>
      </div>

      {/* VIEW 1: WAITING ROOM */}
      {(room.status === 'waiting' || room.status === 'countdown') && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Players List */}
          <div className="lg:col-span-2 glass-card p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white flex items-center gap-2">
                <Users className="w-5 h-5 text-cyan-400" />
                Players ({room.players.length}/8)
              </h2>
              <span className="text-xs text-slate-400">
                Difficulty: <strong className="text-white uppercase">{room.gameSettings.difficulty}</strong> •{' '}
                <strong className="text-white">{room.gameSettings.duration}s</strong>
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {room.players.map((p) => (
                <div
                  key={p.userId}
                  className="p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative">
                      <img
                        src={
                          p.profilePicture ||
                          `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${p.username}`
                        }
                        alt={p.username}
                        className="w-10 h-10 rounded-xl bg-slate-800"
                      />
                      <span
                        className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-slate-900 ${
                          p.isOnline ? 'bg-emerald-400' : 'bg-slate-500'
                        }`}
                      />
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white flex items-center gap-1.5 truncate">
                        {p.username}
                        {p.userId === room.hostId && (
                          <Crown className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                        )}
                      </div>
                      <div className="text-xs text-slate-400">Level {p.level || 1}</div>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${
                      p.isReady
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : 'bg-slate-800 text-slate-400 border border-slate-700'
                    }`}
                  >
                    {p.isReady ? 'Ready' : 'Not Ready'}
                  </span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              {!isHost && (
                <button
                  onClick={() => socket?.emit('room:toggle_ready', { roomCode: room.roomCode })}
                  className={meInRoom?.isReady ? 'neon-btn-secondary' : 'neon-btn-primary'}
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {meInRoom?.isReady ? 'Mark Not Ready' : 'Ready Up'}
                </button>
              )}

              {isHost && (
                <button
                  onClick={() =>
                    socket?.emit('room:start_game', { roomCode: room.roomCode }, (res) => {
                      if (!res?.ok) addToast(res?.message || 'Cannot start game.', 'error');
                    })
                  }
                  className="neon-btn-primary"
                >
                  <Play className="w-4 h-4" />
                  Start Game
                </button>
              )}
            </div>
          </div>

          {/* Host Settings & Quick Friend Invites */}
          <div className="space-y-6">
            {isHost && (
              <div className="glass-card p-5 space-y-4">
                <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-300">
                  Match Settings
                </h3>
                <div className="grid grid-cols-3 gap-2">
                  {DIFFICULTIES.map((d) => (
                    <button
                      key={d.id}
                      onClick={() =>
                        socket?.emit('room:update_settings', {
                          roomCode: room.roomCode,
                          difficulty: d.id,
                          duration: room.gameSettings.duration,
                          category: room.gameSettings.category,
                        })
                      }
                      className={`py-1.5 rounded-lg text-xs font-semibold border ${
                        room.gameSettings.difficulty === d.id
                          ? 'bg-purple-600/25 border-purple-400 text-purple-200'
                          : 'bg-slate-900 border-slate-800 text-slate-400'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {DURATIONS.map((sec) => (
                    <button
                      key={sec}
                      onClick={() =>
                        socket?.emit('room:update_settings', {
                          roomCode: room.roomCode,
                          difficulty: room.gameSettings.difficulty,
                          duration: sec,
                          category: room.gameSettings.category,
                        })
                      }
                      className={`py-1.5 rounded-lg text-xs font-semibold border ${
                        room.gameSettings.duration === sec
                          ? 'bg-cyan-500/25 border-cyan-400 text-cyan-200'
                          : 'bg-slate-900 border-slate-800 text-slate-400'
                      }`}
                    >
                      {sec}s
                    </button>
                  ))}
                </div>
                <select
                  value={room.gameSettings.category}
                  onChange={(e) =>
                    socket?.emit('room:update_settings', {
                      roomCode: room.roomCode,
                      difficulty: room.gameSettings.difficulty,
                      duration: room.gameSettings.duration,
                      category: e.target.value,
                    })
                  }
                  className="arena-input py-2 text-xs"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div className="glass-card p-5 space-y-3">
              <h3 className="font-display text-sm font-bold uppercase tracking-wider text-slate-300">
                Invite Friends
              </h3>
              {friends.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Add friends in the Multiplayer Lobby to invite them with one click.
                </p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {friends.map((f) => (
                    <div
                      key={f.id}
                      className="flex items-center justify-between p-2 rounded-xl bg-slate-900/80 border border-slate-800"
                    >
                      <span className="text-xs font-medium text-white truncate">{f.username}</span>
                      <button
                        disabled={invitedIds.has(f.id)}
                        onClick={() => handleInviteFriend(f.id)}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 text-xs hover:bg-cyan-500/30 disabled:opacity-50"
                      >
                        <Send className="w-3 h-3" />
                        {invitedIds.has(f.id) ? 'Sent' : 'Invite'}
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* VIEW 2: REAL-TIME MULTIPLAYER RACE */}
      {room.status === 'playing' && (
        <div className="space-y-6">
          {/* Live Race Tracks & Rankings */}
          <div className="glass-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-white">Live Race Standings</h2>
              <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 font-display font-bold">
                <Clock className="w-4 h-4" />
                {timeLeft}s
              </div>
            </div>

            <div className="space-y-3">
              {livePlayers.map((p, idx) => (
                <div
                  key={p.userId}
                  className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 space-y-2"
                >
                  <div className="flex items-center justify-between text-xs sm:text-sm">
                    <div className="flex items-center gap-2.5">
                      <span className="font-display font-bold text-cyan-400 w-5">#{idx + 1}</span>
                      <img
                        src={
                          p.profilePicture ||
                          `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${p.username}`
                        }
                        alt={p.username}
                        className="w-6 h-6 rounded-md"
                      />
                      <span className="font-semibold text-white">
                        {p.username} {p.userId === user?.id && '(You)'}
                      </span>
                      {p.finished && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                          Finished ({p.completionTime}s)
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-4 font-mono text-xs">
                      <span className="text-purple-300 font-semibold">{p.wpm} WPM</span>
                      <span className="text-emerald-300">{p.accuracy}%</span>
                      <span className="text-cyan-300">{p.progress}%</span>
                    </div>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-purple-500 via-blue-500 to-cyan-400 transition-all duration-150"
                      style={{ width: `${p.progress || 0}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Typing Box */}
          <TypingBox
            paragraph={room.paragraph}
            typedText={typedText}
            onChange={handleTypingChange}
            disabled={livePlayers.find((p) => p.userId === user?.id)?.finished}
            progress={livePlayers.find((p) => p.userId === user?.id)?.progress || 0}
            placeholder="Type the paragraph above as fast and accurately as possible!"
          />
        </div>
      )}

      {/* VIEW 3: MULTIPLAYER RESULTS */}
      {room.status === 'finished' && results && (
        <div className="space-y-6">
          {/* Podium Top 3 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {results.slice(0, 3).map((r, idx) => {
              const titles = ['Champion', 'Runner-up', 'Third Position'];
              const colors = [
                'from-amber-500/20 to-yellow-500/5 border-amber-400/50 text-amber-300',
                'from-slate-400/20 to-slate-500/5 border-slate-400/40 text-slate-200',
                'from-orange-500/20 to-amber-700/5 border-orange-400/40 text-orange-300',
              ];
              return (
                <div
                  key={r.userId}
                  className={`glass-card p-6 bg-gradient-to-b ${colors[idx]} text-center space-y-3`}
                >
                  <div className="flex justify-center">
                    {idx === 0 ? (
                      <Trophy className="w-10 h-10 text-amber-400" />
                    ) : (
                      <Medal className="w-9 h-9" />
                    )}
                  </div>
                  <div className="text-xs uppercase tracking-widest font-bold">{titles[idx]}</div>
                  <div className="font-display text-xl font-bold text-white">{r.username}</div>
                  <div className="flex justify-center gap-4 text-sm font-mono">
                    <span className="text-cyan-300">{r.wpm} WPM</span>
                    <span className="text-emerald-300">{r.accuracy}%</span>
                  </div>
                  <div className="text-xs text-slate-400">
                    Time: {r.completionTime}s • Score: {r.score}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Full Rankings Table */}
          <div className="glass-card p-6 overflow-x-auto">
            <h3 className="font-display text-lg font-bold text-white mb-4">Final Match Rankings</h3>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                  <th className="py-3 px-3">Rank</th>
                  <th className="py-3 px-3">Player</th>
                  <th className="py-3 px-3">WPM</th>
                  <th className="py-3 px-3">Accuracy</th>
                  <th className="py-3 px-3">Completion Time</th>
                  <th className="py-3 px-3">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {results.map((r) => (
                  <tr key={r.userId} className="hover:bg-slate-900/50">
                    <td className="py-3 px-3 font-display font-bold text-cyan-400">#{r.rank}</td>
                    <td className="py-3 px-3 font-semibold text-white">{r.username}</td>
                    <td className="py-3 px-3 font-mono text-purple-300">{r.wpm}</td>
                    <td className="py-3 px-3 font-mono text-emerald-300">{r.accuracy}%</td>
                    <td className="py-3 px-3 font-mono text-slate-300">{r.completionTime}s</td>
                    <td className="py-3 px-3 font-mono text-amber-300">{r.score}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center justify-center gap-4">
            {isHost && (
              <button
                onClick={() => socket?.emit('game:rematch', { roomCode: room.roomCode })}
                className="neon-btn-primary"
              >
                <RotateCcw className="w-4 h-4" />
                Rematch
              </button>
            )}
            <button
              onClick={() => {
                if (isHost) {
                  socket?.emit('game:rematch', { roomCode: room.roomCode });
                } else {
                  setResults(null);
                  setRoom((prev) => ({ ...prev, status: 'waiting' }));
                }
              }}
              className="neon-btn-secondary"
            >
              Return to Room
            </button>
            <Link to="/" className="neon-btn-secondary">
              <LayoutDashboard className="w-4 h-4" />
              Back to Dashboard
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
