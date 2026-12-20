import { Link } from 'react-router-dom';
import { Zap, Swords, ArrowRight, Trophy, Gauge, Users, Sparkles } from 'lucide-react';

export default function HomePage() {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-16">
      {/* Hero Section */}
      <section className="text-center max-w-4xl mx-auto space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F5DEDE] border border-[#F2AEAD] text-[#9E3B42] text-xs sm:text-sm font-semibold">
          <Sparkles className="w-4 h-4 text-[#C4555D]" />
          Real-Time Competitive Typing Platform
        </div>

        <h1 className="font-display text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-tight text-[#2B1B1D]">
          Test Your Speed.{' '}
          <span className="bg-gradient-to-r from-[#9E3B42] via-[#C4555D] to-[#D97276] bg-clip-text text-transparent">
            Challenge Your Friends.
          </span>{' '}
          Become the Typing Champion!
        </h1>

        <p className="text-[#6E5255] text-base sm:text-lg max-w-2xl mx-auto">
          Sharpen your accuracy in solo drills or enter live multiplayer arenas with synchronized
          countdowns, real-time WPM tracking, and global leaderboards.
        </p>
      </section>

      {/* Two Large Game Mode Cards */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {/* CARD 1: NORMAL MODE */}
        <div className="glass-card-hover p-8 flex flex-col justify-between relative overflow-hidden group bg-[#FDF9F9]">
          <div className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-[#F2AEAD]/25 blur-3xl group-hover:bg-[#F2AEAD]/40 transition-all" />

          <div className="space-y-5 relative">
            <div className="flex items-center justify-between">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F2AEAD] to-[#C4555D] flex items-center justify-center shadow-neon-purple">
                <Zap className="w-7 h-7 text-white" />
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F5DEDE] text-[#9E3B42] border border-[#F2AEAD]">
                SOLO ARENA
              </span>
            </div>

            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2B1B1D]">
                Normal Mode
              </h2>
              <p className="text-[#C4555D] text-sm font-semibold mt-1">Solo Typing Practice</p>
            </div>

            <ul className="space-y-3 text-[#5C3A3E] text-sm sm:text-base">
              <li className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-[#C4555D]" />
                Practice typing with random paragraphs across 6 categories.
              </li>
              <li className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-[#D97276]" />
                Choose Easy, Medium, or Hard difficulty and 30s / 60s / 120s timers.
              </li>
              <li className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-[#F2AEAD]" />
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
        <div className="glass-card-hover p-8 flex flex-col justify-between relative overflow-hidden group bg-[#FDF9F9]">
          <div className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-[#F5DEDE]/60 blur-3xl group-hover:bg-[#F2AEAD]/35 transition-all" />

          <div className="space-y-5 relative">
            <div className="flex items-center justify-between">
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#D97276] to-[#9E3B42] flex items-center justify-center shadow-neon-cyan">
                <Swords className="w-7 h-7 text-white" />
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-semibold bg-[#F5DEDE] text-[#9E3B42] border border-[#F2AEAD]">
                REAL-TIME BATTLE
              </span>
            </div>

            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2B1B1D]">
                Multiplayer Mode
              </h2>
              <p className="text-[#C4555D] text-sm font-semibold mt-1">Challenge Your Friends</p>
            </div>

            <ul className="space-y-3 text-[#5C3A3E] text-sm sm:text-base">
              <li className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-[#C4555D]" />
                Create private rooms with a unique 6-character room code.
              </li>
              <li className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-[#D97276]" />
                Join using room codes or accept live friend invitations.
              </li>
              <li className="flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-[#F2AEAD]" />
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
        <div className="glass-card p-6 space-y-2 bg-[#F9EEEE]">
          <Gauge className="w-6 h-6 text-[#C4555D]" />
          <h3 className="font-semibold text-[#2B1B1D]">Live WPM &amp; Accuracy</h3>
          <p className="text-sm text-[#6E5255]">
            Track real-time words per minute, CPM, accuracy percentage, and character highlights.
          </p>
        </div>
        <div className="glass-card p-6 space-y-2 bg-[#F9EEEE]">
          <Users className="w-6 h-6 text-[#C4555D]" />
          <h3 className="font-semibold text-[#2B1B1D]">Server-Validated Races</h3>
          <p className="text-sm text-[#6E5255]">
            Fair multiplayer matches with server-controlled timers, tie-breakers, and anti-cheat
            validation.
          </p>
        </div>
        <div className="glass-card p-6 space-y-2 bg-[#F9EEEE]">
          <Trophy className="w-6 h-6 text-[#C4555D]" />
          <h3 className="font-semibold text-[#2B1B1D]">XP, Levels &amp; Badges</h3>
          <p className="text-sm text-[#6E5255]">
            Unlock 8 unique achievements, level up your profile, and climb the global leaderboard.
          </p>
        </div>
      </section>
    </div>
  );
}
