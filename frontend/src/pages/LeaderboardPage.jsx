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
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2B1B1D] flex items-center gap-3">
            <Trophy className="w-7 h-7 text-[#C4555D]" />
            Global Leaderboard
          </h1>
          <p className="text-sm text-[#6E5255] mt-1">
            Top typists ranked by highest WPM and accuracy.
          </p>
        </div>

        {/* Filter Tabs */}
        <div className="inline-flex p-1 rounded-xl bg-[#F9EEEE] border border-[#F5DEDE] self-start">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id)}
              className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                filter === f.id
                  ? 'bg-gradient-to-r from-[#D97276] to-[#C4555D] text-white shadow'
                  : 'text-[#6E5255] hover:text-[#2B1B1D]'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-card p-6 overflow-x-auto bg-[#F9EEEE]">
        {loading ? (
          <div className="py-12 text-center text-[#6E5255]">Loading rankings...</div>
        ) : error ? (
          <div className="py-12 text-center text-rose-700 text-sm">{error}</div>
        ) : entries.length === 0 ? (
          <div className="py-12 text-center text-[#6E5255] text-sm">
            No games recorded for this timeframe yet. Play a match to claim #1!
          </div>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-[#F5DEDE] text-xs uppercase text-[#6E5255]">
                <th className="py-3 px-4">Rank</th>
                <th className="py-3 px-4">Player</th>
                <th className="py-3 px-4">Highest WPM</th>
                <th className="py-3 px-4">Avg Accuracy</th>
                <th className="py-3 px-4">Games Played</th>
                <th className="py-3 px-4">Multiplayer Wins</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F5DEDE]">
              {entries.map((player, idx) => {
                const rank = idx + 1;
                return (
                  <tr key={player.id} className="hover:bg-[#FDF9F9]/80 transition-colors">
                    <td className="py-3.5 px-4 font-display font-bold">
                      {rank === 1 ? (
                        <span className="inline-flex items-center gap-1.5 text-amber-600">
                          <Crown className="w-4 h-4" /> #1
                        </span>
                      ) : rank <= 3 ? (
                        <span className="inline-flex items-center gap-1.5 text-[#C4555D]">
                          <Medal className="w-4 h-4" /> #{rank}
                        </span>
                      ) : (
                        <span className="text-[#6E5255]">#{rank}</span>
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
                          className="w-9 h-9 rounded-xl bg-[#FDF9F9]"
                        />
                        <div>
                          <div className="font-semibold text-[#2B1B1D]">{player.username}</div>
                          <div className="text-[11px] text-[#6E5255]">
                            Level {player.level || 1}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-bold text-[#C4555D]">
                      {player.best_wpm} WPM
                    </td>
                    <td className="py-3.5 px-4 font-mono text-emerald-700">
                      {player.average_accuracy}%
                    </td>
                    <td className="py-3.5 px-4 font-mono text-[#5C3A3E]">{player.total_games}</td>
                    <td className="py-3.5 px-4 font-mono text-[#9E3B42]">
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
