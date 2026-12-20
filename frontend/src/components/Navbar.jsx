import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Keyboard,
  Swords,
  Trophy,
  User,
  LogOut,
  LogIn,
  Menu,
  X,
  Home,
  Zap,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/solo', label: 'Solo Practice', icon: Zap },
    { to: '/multiplayer', label: 'Multiplayer', icon: Swords },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  const handleLogout = () => {
    logout();
    setMobileOpen(false);
    navigate('/');
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#F5DEDE] bg-[#FDF9F9]/90 backdrop-blur-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand Logo */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F2AEAD] to-[#C4555D] p-[1.5px] shadow-neon">
            <div className="w-full h-full rounded-[10px] bg-[#FDF9F9] flex items-center justify-center">
              <Keyboard className="w-5 h-5 text-[#C4555D] group-hover:scale-110 transition-transform" />
            </div>
          </div>
          <div>
            <span className="font-display font-bold text-base sm:text-lg tracking-wider bg-gradient-to-r from-[#9E3B42] via-[#C4555D] to-[#D97276] bg-clip-text text-transparent">
              TYPING BATTLE ARENA
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium transition-all ${
                  isActive
                    ? 'bg-[#F5DEDE] text-[#9E3B42] border border-[#F2AEAD]'
                    : 'text-[#6E5255] hover:text-[#2B1B1D] hover:bg-[#F9EEEE]'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3">
              <Link
                to="/profile"
                className="flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-[#F9EEEE] border border-[#F5DEDE] hover:border-[#F2AEAD] transition-all"
              >
                <img
                  src={
                    user.profile_picture ||
                    `https://api.dicebear.com/9.x/bottts-neutral/svg?seed=${user.username}`
                  }
                  alt={user.username}
                  className="w-7 h-7 rounded-lg bg-[#FDF9F9] object-cover"
                />
                <div className="text-left leading-tight">
                  <div className="text-xs font-semibold text-[#2B1B1D]">{user.username}</div>
                  <div className="text-[11px] font-semibold text-[#C4555D]">
                    Lvl {user.level || 1}
                  </div>
                </div>
              </Link>
              <button
                onClick={handleLogout}
                title="Logout"
                className="p-2 rounded-xl text-[#6E5255] hover:text-[#C4555D] hover:bg-[#F5DEDE]/60 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link to="/auth" className="neon-btn-primary py-2 px-4 text-sm">
              <LogIn className="w-4 h-4" />
              Login / Signup
            </Link>
          )}
        </div>

        {/* Mobile Menu Button */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="md:hidden p-2 rounded-xl text-[#5C3A3E] hover:bg-[#F5DEDE]/60"
          aria-label="Toggle Menu"
        >
          {mobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-[#F5DEDE] bg-[#FDF9F9] px-4 py-4 space-y-2">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium ${
                  isActive
                    ? 'bg-[#F5DEDE] text-[#9E3B42] border border-[#F2AEAD]'
                    : 'text-[#6E5255] hover:bg-[#F9EEEE]'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
          <div className="pt-2 border-t border-[#F5DEDE]">
            {user ? (
              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#F5DEDE] text-[#9E3B42] border border-[#F2AEAD] text-sm font-medium"
              >
                <LogOut className="w-4 h-4" />
                Logout ({user.username})
              </button>
            ) : (
              <Link
                to="/auth"
                onClick={() => setMobileOpen(false)}
                className="neon-btn-primary w-full py-2.5 text-sm"
              >
                <LogIn className="w-4 h-4" />
                Login / Signup
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
