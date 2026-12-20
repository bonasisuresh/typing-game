import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Keyboard, LogIn, UserPlus, Lock, User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function AuthPage() {
  const [isSignup, setIsSignup] = useState(false);
  const [username, setUsername] = useState('');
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
        await register(username, password);
        addToast('Account created! Welcome to Typing Battle Arena.', 'success');
      } else {
        await login(username, password);
        addToast('Welcome back, challenger!', 'success');
      }
      navigate(redirectTo, { replace: true });
    } catch (err) {
      const msg = !err.response
        ? 'Cannot reach the backend server. Run `npm run dev` locally or set VITE_API_URL in Vercel.'
        : err.response?.data?.message || 'Authentication failed. Please try again.';
      addToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-16">
      <div className="glass-card p-8 space-y-6 bg-[#F9EEEE]">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F2AEAD] to-[#C4555D] flex items-center justify-center mx-auto shadow-neon">
            <Keyboard className="w-6 h-6 text-white" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#2B1B1D]">
            {isSignup ? 'Quick Sign Up' : 'Simple Login'}
          </h1>
          <p className="text-sm text-[#6E5255]">
            {isSignup
              ? 'Just pick a username and password to start competing.'
              : 'Enter your username and password to jump back into the arena.'}
          </p>
        </div>

        {/* Mode Tabs */}
        <div className="grid grid-cols-2 p-1 rounded-xl bg-[#FDF9F9] border border-[#F5DEDE]">
          <button
            type="button"
            onClick={() => setIsSignup(false)}
            className={`py-2 rounded-lg text-sm font-semibold transition-all ${
              !isSignup
                ? 'bg-gradient-to-r from-[#D97276] to-[#C4555D] text-white shadow'
                : 'text-[#6E5255] hover:text-[#2B1B1D]'
            }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => setIsSignup(true)}
            className={`py-2 rounded-lg text-sm font-semibold transition-all ${
              isSignup
                ? 'bg-gradient-to-r from-[#D97276] to-[#C4555D] text-white shadow'
                : 'text-[#6E5255] hover:text-[#2B1B1D]'
            }`}
          >
            Sign Up
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#5C3A3E] mb-1.5">Username</label>
            <div className="relative">
              <User className="w-4 h-4 text-[#9E7B7E] absolute left-3.5 top-3.5" />
              <input
                type="text"
                required
                minLength={2}
                maxLength={24}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter username"
                className="arena-input pl-10"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#5C3A3E] mb-1.5">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#9E7B7E] absolute left-3.5 top-3.5" />
              <input
                type="password"
                required
                minLength={4}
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
