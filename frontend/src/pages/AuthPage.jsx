import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Keyboard, LogIn, UserPlus, Mail, Lock, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AuthPage() {
  const [isSignup, setIsSignup] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const redirectTo = location.state?.from || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (isSignup) {
        await register(username, email, password);
        addToast('Account created! Welcome to Typing Battle Arena.', 'success');
      } else {
        await login(email, password);
        addToast('Welcome back, challenger!', 'success');
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      addToast(err.response?.data?.message || 'Authentication failed. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
      <div className="glass-card p-8 space-y-6">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center mx-auto shadow-neon">
            <Keyboard className="w-6 h-6 text-white" />
          </div>
          <h1 className="font-display text-2xl font-bold text-white">
            {isSignup ? 'Create Arena Account' : 'Enter the Arena'}
          </h1>
          <p className="text-sm text-slate-400">
            {isSignup
              ? 'Save your WPM history, unlock achievements, and battle friends.'
              : 'Sign in to compete in multiplayer rooms and climb the leaderboard.'}
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 p-1 rounded-xl bg-slate-900 border border-slate-800">
          <button
            type="button"
            onClick={() => setIsSignup(false)}
            className={`py-2 rounded-lg text-sm font-semibold transition-all ${
              !isSignup
                ? 'bg-gradient-to-r from-purple-600 to-cyan-500 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setIsSignup(true)}
            className={`py-2 rounded-lg text-sm font-semibold transition-all ${
              isSignup
                ? 'bg-gradient-to-r from-purple-600 to-cyan-500 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignup && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1.5">Username</label>
              <div className="relative">
                <User className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="SpeedRacer_99"
                  className="arena-input pl-10"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="player@arena.gg"
                className="arena-input pl-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="arena-input pl-10"
              />
            </div>
          </div>

          <button type="submit" disabled={submitting} className="neon-btn-primary w-full py-3">
            {isSignup ? <UserPlus className="w-4 h-4" /> : <LogIn className="w-4 h-4" />}
            {submitting ? 'Please wait...' : isSignup ? 'Create Account' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
