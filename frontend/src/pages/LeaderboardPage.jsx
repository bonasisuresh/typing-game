import { useEffect, useState } from 'react';
import { Trophy, Crown, Medal } from 'lucide-react';
import api from '../services/api';

const FILTERS = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'all', label: 'All-Time' },
];

export default function LeaderboardPage() {
  const [filter, setFilter] = useState('all');
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .get('/leaderboard', { params: { filter } })
      .then((res) => {
        if (active) setEntries(res.data.leaderboard || []);
      })
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Could not load leaderboard.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [filter]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-white flex items-center gap-3">
            <Trophy className="w-7 h-7 text-amber-400" />
            Global Leaderboard
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Top typists ranked by highest WPM and accuracy.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="inline-flex p-1 rounded-xl bg-slate-900 border border-slate-800 self-start">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                filter === f.id
                  ? 'bg-gradient-to-r from-purple-600 to-cyan-500 text-white shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-card p-6 overflow-x-auto">
        {loading ? (
          <div className="py-12 text-center text-slate-400">Loading rankings...</div>
        ) : error ? (
          <div className="py-12 text-center text-rose-400 text-sm">{error}</div>
        ) : entries.length === 0 ? (
          <div className="py-12 text-center text-slate-400 text-sm">
            No games recorded for this timeframe yet. Play a match to claim #1!
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-slate-800 text-xs uppercase text-slate-400">
                <th className="py-3 px-4">Rank</th>
                <th className="py-3 px-4">Player</th>
                <th className="py-3 px-4">Highest WPM</th>
                <th className="py-3 px-4">Avg Accuracy</th>
                <th className="py-3 px-4">Games Played</th>
                <th className="py-3 px-4">Multiplayer Wins</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70">
              {entries.map((player, idx) => {
                const rank = idx + 1;
                return (
                  <tr key={player.id} className="hover:bg-slate-900/50 transition-colors">
                    <td className="py-3.5 px-4 font-display font-bold">
                      {rank === 1 ? (
                        <span className="inline-flex items-center gap-1.5 text-amber-400">
                          <Crown className="w-4 h-4" /> #1
                        </span>
                      ) : rank <= 3 ? (
                        <span className="inline-flex items-center gap-1.5 text-cyan-300">
                          <Medal className="w-4 h-4" /> #{rank}
                        </span>
                      ) : (
                        <span className="text-slate-400">#{rank}</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={
                            player.profile_picture ||
                            `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${player.username}`
                          }
                          alt={player.username}
                          className="w-9 h-9 rounded-xl bg-slate-800"
                        />
                        <div>
                          <div className="font-semibold text-white">{player.username}</div>
                          <div className="text-[11px] text-slate-400">Level {player.level || 1}</div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-cyan-400">
                      {player.best_wpm} WPM
                    </td>
                    <td className="py-3.5 px-4 font-mono text-emerald-400">
                      {player.average_accuracy}%
                    </td>
                    <td className="py-3.5 px-4 font-mono text-slate-300">{player.total_games}</td>
                    <td className="py-3.5 px-4 font-mono text-purple-300">
                      {player.multiplayer_wins}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
