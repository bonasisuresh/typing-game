import { useEffect, useState } from 'react';
import { Gauge, Target, Trophy, Gamepad2, Sparkles, Edit3, Save, History } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AchievementBadge from '../components/AchievementBadge';

export default function ProfilePage() {
  const { updateUser } = useAuth();
  const { addToast } = useToast();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [username, setUsername] = useState('');
  const [profilePicture, setProfilePicture] = useState('');

  useEffect(() => {
    api
      .get('/profile/me')
      .then((res) => {
        setProfile(res.data);
        setUsername(res.data.user.username);
        setProfilePicture(res.data.user.profile_picture || '');
      })
      .catch((err) => {
        addToast(err.response?.data?.message || 'Failed to load profile.', 'error');
      })
      .finally(() => setLoading(false));
  }, [addToast]);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/profile/me', { username, profilePicture });
      setProfile((prev) => ({ ...prev, user: data.user }));
      updateUser(data.user);
      setEditing(false);
      addToast('Profile updated!', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Could not update profile.', 'error');
    }
  };

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-10 h-10 rounded-full border-2 border-[#C4555D] border-t-transparent animate-spin" />
      </div>
    );
  }

  if (!profile) return null;

  const { user, levelProgress, history, achievements } = profile;
  const xpPercent = Math.min(
    100,
    Math.round((levelProgress.currentLevelXp / levelProgress.nextLevelXp) * 100)
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Player Header Card */}
      <div className="glass-card p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 bg-[#F9EEEE]">
        <div className="flex items-center gap-5">
          <img
            src={
              user.profile_picture ||
              `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${user.username}`
            }
            alt={user.username}
            className="w-20 h-20 rounded-2xl bg-[#FDF9F9] border-2 border-[#F2AEAD] shadow-neon object-cover"
          />
          <div className="space-y-1.5">
            <div className="flex items-center gap-3">
              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2B1B1D]">
                {user.username}
              </h1>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-[#F5DEDE] text-[#9E3B42] border border-[#F2AEAD]">
                Level {user.level || 1}
              </span>
            </div>

            {/* XP Bar */}
            <div className="w-60 sm:w-72 pt-1">
              <div className="flex justify-between text-[11px] text-[#6E5255] mb-1">
                <span>XP Progress</span>
                <span className="text-[#C4555D] font-mono font-semibold">
                  {levelProgress.currentLevelXp} / {levelProgress.nextLevelXp} XP
                </span>
              </div>
              <div className="h-2 rounded-full bg-[#F5DEDE] border border-[#F2AEAD]/60 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#F2AEAD] to-[#C4555D]"
                  style={{ width: `${xpPercent}%` }}
                />
              </div>
            </div>
          </div>
        </div>

        <button onClick={() => setEditing(!editing)} className="neon-btn-secondary self-start">
          <Edit3 className="w-4 h-4" />
          {editing ? 'Cancel' : 'Edit Profile'}
        </button>
      </div>

      {/* Edit Profile Form */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="glass-card p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 items-end bg-[#F9EEEE]"
        >
          <div>
            <label className="block text-xs font-semibold text-[#5C3A3E] mb-1.5">Username</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="arena-input py-2.5 text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#5C3A3E] mb-1.5">
              Profile Picture URL
            </label>
            <input
              type="url"
              value={profilePicture}
              onChange={(e) => setProfilePicture(e.target.value)}
              placeholder="https://..."
              className="arena-input py-2.5 text-sm"
            />
          </div>
          <button type="submit" className="neon-btn-primary py-2.5">
            <Save className="w-4 h-4" />
            Save Changes
          </button>
        </form>
      )}

      {/* Key Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        <ProfileStat icon={Gamepad2} label="Total Games" value={user.total_games || 0} />
        <ProfileStat
          icon={Gauge}
          label="Best WPM"
          value={user.best_wpm || 0}
          accent="text-[#C4555D]"
        />
        <ProfileStat icon={Sparkles} label="Average WPM" value={user.average_wpm || 0} />
        <ProfileStat
          icon={Target}
          label="Avg Accuracy"
          value={`${user.average_accuracy || 0}%`}
          accent="text-emerald-700"
        />
        <ProfileStat
          icon={Trophy}
          label="Multiplayer Wins"
          value={user.multiplayer_wins || 0}
          accent="text-[#9E3B42]"
        />
      </div>

      {/* Achievements */}
      <section className="space-y-4">
        <h2 className="font-display text-xl font-bold text-[#2B1B1D] flex items-center gap-2">
          <Trophy className="w-5 h-5 text-[#C4555D]" />
          Achievements ({achievements.filter((a) => a.unlocked).length}/{achievements.length})
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {achievements.map((a) => (
            <AchievementBadge key={a.key} achievement={a} />
          ))}
        </div>
      </section>

      {/* Game History */}
      <section className="glass-card p-6 space-y-4 overflow-x-auto bg-[#F9EEEE]">
        <h2 className="font-display text-xl font-bold text-[#2B1B1D] flex items-center gap-2">
          <History className="w-5 h-5 text-[#C4555D]" />
          Recent Game History
        </h2>
        {history.length === 0 ? (
          <p className="text-sm text-[#6E5255] py-4">
            No games played yet. Start a Solo or Multiplayer match to build your history!
          </p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#F5DEDE] text-xs uppercase text-[#6E5255]">
                <th className="py-3 px-3">Mode</th>
                <th className="py-3 px-3">WPM</th>
                <th className="py-3 px-3">Accuracy</th>
                <th className="py-3 px-3">Score</th>
                <th className="py-3 px-3">Time</th>
                <th className="py-3 px-3">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5DEDE]">
              {history.map((g) => (
                <tr key={g.id} className="hover:bg-[#FDF9F9]/70">
                  <td className="py-3 px-3">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-semibold capitalize ${
                        g.game_mode === 'multiplayer'
                          ? 'bg-[#F5DEDE] text-[#9E3B42] border border-[#F2AEAD]'
                          : 'bg-[#FDF9F9] text-[#5C3A3E] border border-[#F5DEDE]'
                      }`}
                    >
                      {g.game_mode} {g.is_win ? '• Win' : ''}
                    </span>
                  </td>
                  <td className="py-3 px-3 font-mono font-bold text-[#C4555D]">{g.wpm}</td>
                  <td className="py-3 px-3 font-mono text-emerald-700">{g.accuracy}%</td>
                  <td className="py-3 px-3 font-mono text-[#9E3B42] font-semibold">{g.score}</td>
                  <td className="py-3 px-3 font-mono text-[#5C3A3E]">{g.completion_time}s</td>
                  <td className="py-3 px-3 text-xs text-[#6E5255]">
                    {new Date(g.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

function ProfileStat({ icon: Icon, label, value, accent = 'text-[#2B1B1D]' }) {
  return (
    <div className="glass-card p-5 space-y-2 bg-[#F9EEEE]">
      <div className="flex items-center gap-2 text-xs text-[#6E5255]">
        <Icon className="w-4 h-4 text-[#C4555D]" />
        <span>{label}</span>
      </div>
      <div className={`font-display text-2xl font-bold ${accent}`}>{value}</div>
    </div>
  );
}
