import { Link } from 'react-router-dom';
import {
  Zap,
  Swords,
  ArrowRight,
  Trophy,
  Gauge,
  Users,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

export default function HomePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      {/* Hero Section */}
      <section className="text-center max-w-4xl mx-auto space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-purple-500/10 border border-purple-500/30 text-purple-300 text-xs sm:text-sm font-medium">
          <Sparkles className="w-4 h-4 text-cyan-400" />
          Real-Time Competitive Typing Platform
        </div>

        <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-white">
          Test Your Speed.{' '}
          <span className="bg-gradient-to-r from-purple-400 via-blue-400 to-cyan-300 bg-clip-text text-transparent">
            Challenge Your Friends.
          </span>{' '}
          Become the Typing Champion!
        </h1>

        <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto">
          Sharpen your accuracy in solo drills or enter live multiplayer arenas with synchronized
          countdowns, real-time WPM tracking, and global leaderboards.
        </p>
      </section>

      {/* Two Large Game Mode Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {/* CARD 1: NORMAL MODE */}
        <div className="glass-card-hover p-8 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-purple-600/10 blur-3xl group-hover:bg-purple-600/20 transition-all" />

          <div className="space-y-5 relative">
            <div className="flex items-center justify-between">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shadow-neon-purple">
                <Zap className="w-7 h-7 text-white" />
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-purple-500/15 text-purple-300 border border-purple-500/30">
                SOLO ARENA
              </span>
            </div>

            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Normal Mode
              </h2>
              <p className="text-cyan-400 text-sm font-medium mt-1">Solo Typing Practice</p>
            </div>

            <ul className="space-y-3 text-slate-300 text-sm sm:text-base">
              <li className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-purple-400" />
                Practice typing with random paragraphs across 6 categories.
              </li>
              <li className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-blue-400" />
                Choose Easy, Medium, or Hard difficulty and 30s / 60s / 120s timers.
              </li>
              <li className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                Improve typing speed, accuracy, and earn XP toward achievements.
              </li>
            </ul>
          </div>

          <div className="pt-8 relative">
            <Link to="/solo" className="neon-btn-primary w-full py-3.5 text-base">
              Start Solo Game
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>

        {/* CARD 2: MULTIPLAYER MODE */}
        <div className="glass-card-hover p-8 flex flex-col justify-between relative overflow-hidden group">
          <div className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-cyan-500/10 blur-3xl group-hover:bg-cyan-500/20 transition-all" />

          <div className="space-y-5 relative">
            <div className="flex items-center justify-between">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center shadow-neon-cyan">
                <Swords className="w-7 h-7 text-white" />
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                REAL-TIME BATTLE
              </span>
            </div>

            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Multiplayer Mode
              </h2>
              <p className="text-cyan-400 text-sm font-medium mt-1">Challenge Your Friends</p>
            </div>

            <ul className="space-y-3 text-slate-300 text-sm sm:text-base">
              <li className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-cyan-400" />
                Create private rooms with a unique 6-character room code.
              </li>
              <li className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-blue-400" />
                Join using room codes or accept live friend invitations.
              </li>
              <li className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-purple-400" />
                Compete in real time with synchronized countdowns and live race bars.
              </li>
            </ul>
          </div>

          <div className="pt-8 relative">
            <Link to="/multiplayer" className="neon-btn-primary w-full py-3.5 text-base">
              Play With Friends
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Highlights */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-5">
        <div className="glass-card p-6 space-y-2">
          <Gauge className="w-6 h-6 text-cyan-400" />
          <h3 className="font-semibold text-white">Live WPM & Accuracy</h3>
          <p className="text-sm text-slate-400">
            Track real-time words per minute, CPM, accuracy percentage, and character highlights.
          </p>
        </div>
        <div className="glass-card p-6 space-y-2">
          <Users className="w-6 h-6 text-purple-400" />
          <h3 className="font-semibold text-white">Server-Validated Races</h3>
          <p className="text-sm text-slate-400">
            Fair multiplayer matches with server-controlled timers, tie-breakers, and anti-cheat validation.
          </p>
        </div>
        <div className="glass-card p-6 space-y-2">
          <Trophy className="w-6 h-6 text-amber-400" />
          <h3 className="font-semibold text-white">XP, Levels & Badges</h3>
          <p className="text-sm text-slate-400">
            Unlock 8 unique achievements, level up your profile, and climb the global leaderboard.
          </p>
        </div>
      </section>
    </div>
  );
}
