import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  RotateCcw,
  LayoutDashboard,
  Clock,
  Gauge,
  Target,
  CheckCircle,
  XCircle,
  Zap,
  Award,
  Sparkles,
  ArrowLeft,
} from 'lucide-react';
import api from '../services/api';
import { getFallbackParagraph } from '../services/paragraphs';
import { useTypingEngine } from '../hooks/useTypingEngine';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import TypingBox from '../components/TypingBox';

function getPerformanceMessage(wpm, accuracy) {
  if (wpm >= 90 && accuracy >= 96) return 'Legendary Speed! You are a true Typing Champion!';
  if (wpm >= 70 && accuracy >= 94) return 'Blazing Fast! Elite-level rhythm and precision.';
  if (wpm >= 50 && accuracy >= 90) return 'Great Job! Solid speed with strong accuracy.';
  if (accuracy >= 95) return 'Pinpoint Accuracy! Keep building your speed.';
  return 'Good Practice! Keep training daily to boost your WPM.';
}

export default function SoloPlayPage() {
  const [searchParams] = useSearchParams();
  const difficulty = searchParams.get('difficulty') || 'medium';
  const duration = Number(searchParams.get('duration')) || 60;
  const category = searchParams.get('category') || 'Random';

  const { user, refreshUser } = useAuth();
  const { addToast } = useToast();

  const [paragraph, setParagraph] = useState('');
  const [activeCategory, setActiveCategory] = useState(category);
  const [loadingPara, setLoadingPara] = useState(true);
  const [finalResult, setFinalResult] = useState(null);
  const [rewardInfo, setRewardInfo] = useState(null);

  const loadParagraph = useCallback(async () => {
    setLoadingPara(true);
    try {
      const { data } = await api.get('/games/paragraph', {
        params: { category, difficulty },
      });
      setParagraph(data.text);
      setActiveCategory(data.category);
    } catch {
      const fallback = getFallbackParagraph(category, difficulty);
      setParagraph(fallback.text);
      setActiveCategory(fallback.category);
    } finally {
      setLoadingPara(false);
    }
  }, [category, difficulty]);

  const handleComplete = useCallback(
    async (results) => {
      setFinalResult(results);
      if (user) {
        try {
          const { data } = await api.post('/games/solo', {
            difficulty,
            category: activeCategory,
            correctChars: results.correctChars,
            incorrectChars: results.incorrectChars,
            correctWords: results.correctWords,
            incorrectWords: results.incorrectWords,
            completionTime: results.completionTime,
          });
          setRewardInfo({
            xpEarned: data.xpEarned,
            achievements: data.newlyUnlockedAchievements || [],
          });
          refreshUser();
        } catch (err) {
          addToast(
            err.response?.data?.message || 'Score shown locally. Configure Supabase to save history.',
            'info'
          );
        }
      }
    },
    [user, difficulty, activeCategory, refreshUser, addToast]
  );

  const { typedText, status, timeLeft, stats, handleInputChange, reset } = useTypingEngine({
    paragraph,
    duration,
    difficulty,
    autoStartOnType: true,
    onComplete: handleComplete,
  });

  useEffect(() => {
    loadParagraph();
  }, [loadParagraph]);

  const handlePlayAgain = async () => {
    setFinalResult(null);
    setRewardInfo(null);
    reset(duration);
    await loadParagraph();
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Minimal In-Game Top Bar */}
      <div className="flex items-center justify-between gap-4">
        <Link to="/solo" className="neon-btn-secondary py-2 px-3.5 text-xs">
          <ArrowLeft className="w-4 h-4" />
          Change Setup
        </Link>

        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 uppercase font-semibold text-purple-300">
            {difficulty}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 font-semibold text-cyan-300">
            {activeCategory}
          </span>
        </div>
      </div>

      {/* IN-GAME VIEW: Only Live Stats, Time, Paragraph & Typing Input */}
      {status !== 'finished' && (
        <>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
            <StatTile icon={Clock} label="Time Left" value={`${timeLeft}s`} accent="text-cyan-400" />
            <StatTile icon={Gauge} label="WPM" value={stats.wpm} accent="text-purple-400" />
            <StatTile icon={Zap} label="CPM" value={stats.cpm} accent="text-blue-400" />
            <StatTile
              icon={Target}
              label="Accuracy"
              value={`${stats.accuracy}%`}
              accent="text-emerald-400"
            />
            <StatTile
              icon={CheckCircle}
              label="Correct"
              value={stats.correctChars}
              accent="text-emerald-400"
            />
            <StatTile
              icon={XCircle}
              label="Errors"
              value={stats.incorrectChars}
              accent="text-rose-400"
            />
            <StatTile icon={Award} label="Score" value={stats.score} accent="text-amber-400" />
          </div>

          {loadingPara ? (
            <div className="glass-card p-12 text-center text-slate-400">Loading paragraph...</div>
          ) : (
            <TypingBox
              paragraph={paragraph}
              typedText={typedText}
              onChange={handleInputChange}
              progress={stats.progress}
              disabled={false}
            />
          )}
        </>
      )}

      {/* RESULT DASHBOARD VIEW: Shown immediately after game completion */}
      {status === 'finished' && finalResult && (
        <div className="glass-card p-8 space-y-6 border-cyan-500/30">
          <div className="text-center space-y-2">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              Match Complete
            </span>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
              {getPerformanceMessage(finalResult.wpm, finalResult.accuracy)}
            </h2>
            {!user && (
              <p className="text-xs text-amber-300">
                Sign in to save your scores, earn XP, and appear on the global leaderboard.
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            <ResultMetric label="Final WPM" value={finalResult.wpm} highlight />
            <ResultMetric label="Accuracy" value={`${finalResult.accuracy}%`} />
            <ResultMetric label="Total Chars" value={finalResult.totalTyped} />
            <ResultMetric label="Correct Words" value={finalResult.correctWords} />
            <ResultMetric label="Incorrect Words" value={finalResult.incorrectWords} />
            <ResultMetric label="Final Score" value={finalResult.score} highlight />
          </div>

          {rewardInfo && (
            <div className="p-4 rounded-xl bg-purple-500/10 border border-purple-500/30 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div className="text-sm text-purple-200 font-medium">
                +{rewardInfo.xpEarned} XP earned and saved to your profile!
              </div>
              {rewardInfo.achievements.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {rewardInfo.achievements.map((a) => (
                    <span
                      key={a.key}
                      className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/20 text-amber-300 border border-amber-500/30"
                    >
                      Unlocked: {a.title}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
            <button onClick={handlePlayAgain} className="neon-btn-primary w-full sm:w-auto">
              <RotateCcw className="w-4 h-4" />
              Play Again
            </button>
            <Link to="/solo" className="neon-btn-secondary w-full sm:w-auto">
              Change Settings
            </Link>
            <Link to="/" className="neon-btn-secondary w-full sm:w-auto">
              <LayoutDashboard className="w-4 h-4" />
              Back to Dashboard
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}

function StatTile({ icon: Icon, label, value, accent }) {
  return (
    <div className="glass-card p-3.5 flex flex-col justify-between">
      <div className="flex items-center gap-1.5 text-xs text-slate-400">
        <Icon className={`w-3.5 h-3.5 ${accent}`} />
        <span>{label}</span>
      </div>
      <div className={`font-display text-xl font-bold mt-1 ${accent}`}>{value}</div>
    </div>
  );
}

function ResultMetric({ label, value, highlight }) {
  return (
    <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 text-center">
      <div className="text-xs text-slate-400">{label}</div>
      <div
        className={`font-display text-2xl font-bold mt-1 ${
          highlight ? 'text-cyan-400' : 'text-white'
        }`}
      >
        {value}
      </div>
    </div>
  );
}
