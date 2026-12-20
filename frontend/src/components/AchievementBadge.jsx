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
          ? 'bg-gradient-to-br from-[#F9EEEE] via-[#FDF9F9] to-[#F5DEDE] border-[#F2AEAD] shadow-neon'
          : 'bg-[#F9EEEE]/50 border-[#F5DEDE] opacity-65'
      }`}
    >
      <div className="flex items-start gap-3">
        <div
          className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
            unlocked
              ? 'bg-gradient-to-br from-[#D97276] to-[#C4555D] text-white'
              : 'bg-[#F5DEDE] text-[#9E7B7E]'
          }`}
        >
          {unlocked ? <Icon className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h4 className="font-semibold text-sm text-[#2B1B1D] truncate">{achievement.title}</h4>
            {unlocked && (
              <span className="text-[10px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-700 border border-emerald-300">
                Unlocked
              </span>
            )}
          </div>
          <p className="text-xs text-[#6E5255] mt-1">{achievement.description}</p>
        </div>
      </div>
    </div>
  );
}
