import { Award, Crown, Flame, Medal, Rocket, Target, Trophy, Zap, Lock } from 'lucide-react';

const ICON_MAP = {
  Rocket,
  Zap,
  Flame,
  Target,
  Crown,
  Trophy,
  Award,
  Medal,
};

export default function AchievementBadge({ achievement }) {
  const Icon = ICON_MAP[achievement.icon] || Award;
  const unlocked = Boolean(achievement.unlocked);

  return (
    <div
      className={`p-4 rounded-2xl border transition-all ${
        unlocked
          ? 'bg-gradient-to-br from-purple-900/30 via-slate-900/80 to-cyan-900/30 border-cyan-500/40 shadow-neon'
          : 'bg-slate-900/40 border-slate-800/80 opacity-60'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
            unlocked
              ? 'bg-gradient-to-br from-purple-500 to-cyan-500 text-white'
              : 'bg-slate-800 text-slate-500'
          }`}
        >
          {unlocked ? <Icon className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="font-semibold text-sm text-white truncate">{achievement.title}</h4>
            {unlocked && (
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                Unlocked
              </span>
            )}
          </div>
          <p className="text-xs text-slate-400 mt-1">{achievement.description}</p>
        </div>
      </div>
    </div>
  );
}
