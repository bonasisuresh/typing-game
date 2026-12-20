import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Zap, Play, Clock, BookOpen, Shield } from 'lucide-react';
import { CATEGORIES, DIFFICULTIES, DURATIONS } from '../services/paragraphs';

export default function SoloGamePage() {
  const navigate = useNavigate();
  const [difficulty, setDifficulty] = useState('medium');
  const [duration, setDuration] = useState(60);
  const [category, setCategory] = useState('Random');

  const handleStartGame = () => {
    const params = new URLSearchParams({
      difficulty,
      duration: String(duration),
      category,
    });
    navigate(`/solo/play?${params.toString()}`);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      {/* Header */}
      <div className="text-center space-y-3">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F5DEDE] border border-[#F2AEAD] text-[#9E3B42] text-xs font-semibold">
          <Zap className="w-4 h-4 text-[#C4555D]" />
          NORMAL MODE
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-[#2B1B1D]">
          Solo Practice Setup
        </h1>
        <p className="text-sm sm:text-base text-[#6E5255] max-w-xl mx-auto">
          Choose your difficulty, timer, and paragraph category, then enter the distraction-free
          typing arena.
        </p>
      </div>

      {/* Setup Card */}
      <div className="glass-card p-6 sm:p-8 space-y-8 bg-[#F9EEEE]">
        {/* Difficulty */}
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5C3A3E]">
            <Shield className="w-4 h-4 text-[#C4555D]" />
            Select Difficulty
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {DIFFICULTIES.map((d) => (
              <button
                key={d.id}
                type="button"
                onClick={() => setDifficulty(d.id)}
                className={`p-4 rounded-xl text-left border transition-all ${
                  difficulty === d.id
                    ? 'bg-[#F5DEDE] border-[#C4555D] shadow-neon'
                    : 'bg-[#FDF9F9] border-[#F5DEDE] hover:border-[#F2AEAD]'
                }`}
              >
                <div className="font-display font-bold text-[#2B1B1D] text-sm">{d.label}</div>
                <div className="text-xs text-[#6E5255] mt-1">{d.desc}</div>
              </button>
            ))}
          </div>
        </div>

        {/* Duration */}
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5C3A3E]">
            <Clock className="w-4 h-4 text-[#C4555D]" />
            Select Duration
          </label>
          <div className="grid grid-cols-3 gap-3">
            {DURATIONS.map((sec) => (
              <button
                key={sec}
                type="button"
                onClick={() => setDuration(sec)}
                className={`py-3.5 px-4 rounded-xl font-display font-bold text-base border transition-all ${
                  duration === sec
                    ? 'bg-[#F5DEDE] border-[#C4555D] text-[#9E3B42] shadow-neon'
                    : 'bg-[#FDF9F9] border-[#F5DEDE] text-[#6E5255] hover:text-[#2B1B1D]'
                }`}
              >
                {sec} Seconds
              </button>
            ))}
          </div>
        </div>

        {/* Category */}
        <div className="space-y-3">
          <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#5C3A3E]">
            <BookOpen className="w-4 h-4 text-[#C4555D]" />
            Select Paragraph Category
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setCategory(c)}
                className={`py-3 px-4 rounded-xl text-sm font-semibold border transition-all ${
                  category === c
                    ? 'bg-[#F5DEDE] border-[#C4555D] text-[#9E3B42]'
                    : 'bg-[#FDF9F9] border-[#F5DEDE] text-[#6E5255] hover:text-[#2B1B1D]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        </div>

        <button
          onClick={handleStartGame}
          className="neon-btn-primary w-full py-4 text-base sm:text-lg"
        >
          <Play className="w-5 h-5" />
          Start Solo Game
        </button>
      </div>
    </div>
  );
}
