import React, { useState } from 'react';
import { Outlet, NavLink, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useRoom } from '../context/RoomContext';
import { BottomNav } from './BottomNav';
import { ThemeToggle } from './ThemeToggle';
import { useToast } from '../context/ToastContext';
import { 
  Home,
  LayoutDashboard, 
  CheckSquare, 
  History, 
  Trophy, 
  User, 
  Copy, 
  Check, 
  LogOut,
  Sparkles
} from 'lucide-react';

export const Layout: React.FC = () => {
  const { signOut } = useAuth();
  const { room } = useRoom();
  const { showToast } = useToast();
  const [copied, setCopied] = useState(false);

  const copyRoomCode = async () => {
    if (!room?.code) return;
    try {
      await navigator.clipboard.writeText(room.code);
      setCopied(true);
      showToast('Room code copied to clipboard!', 'success');
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy room code:', err);
    }
  };

  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/tasks', label: 'Tasks', icon: CheckSquare },
    { to: '/activity', label: 'Activity', icon: History },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-[#0F172A] dark:text-[#F8FAFC] transition-colors duration-300 pb-20 md:pb-0">
      {/* Header Bar */}
      <header className="sticky top-0 z-30 bg-white/95 dark:bg-[#0F172A]/95 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-4 md:py-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">

          <div className="flex flex-col sm:flex-row sm:items-center gap-4 w-full md:w-auto">
            <Link to="/" className="group flex items-center gap-3">
              <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-brand-500 to-secondary-500 flex items-center justify-center text-white shadow-xl shadow-brand-500/20 transition-transform duration-300 group-hover:-translate-y-0.5">
                <Home className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[11px] uppercase tracking-[0.32em] text-slate-400 dark:text-slate-500">RoomScore</p>
                <h1 className="text-xl md:text-2xl font-black text-slate-900 dark:text-white tracking-tight">RoomScore Home</h1>
              </div>
            </Link>

            {room && (
              <div className="hidden sm:flex items-center gap-3 px-4 py-2 rounded-2xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
                <Sparkles className="w-4 h-4 text-brand-500" />
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.35em] text-slate-500 dark:text-slate-400">Active Room</p>
                  <div className="flex flex-wrap items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                    <span>{room.name}</span>
                    <span className="px-2 py-1 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-mono text-[11px] tracking-[0.18em]">{room.code}</span>
                  </div>
                </div>
                <button
                  onClick={copyRoomCode}
                  className="rounded-full p-2 text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm hover:shadow-md transition-all"
                  title="Copy room code"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3 justify-end w-full md:w-auto">
            <nav className="hidden md:flex items-center gap-2">
              {navItems.map(({ to, label, icon: Icon }) => (
                <NavLink
                  key={to}
                  to={to}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-4 py-2 rounded-2xl text-sm font-medium transition-all ${
                      isActive
                        ? 'bg-brand-50 text-brand-600 dark:bg-brand-950/40 dark:text-brand-400 shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800/60 hover:text-slate-900 dark:hover:text-slate-100'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </NavLink>
              ))}
            </nav>

            <ThemeToggle />

            <button
              onClick={() => {
                signOut();
                showToast('Logged out successfully', 'info');
              }}
              className="hidden md:flex items-center justify-center p-2.5 rounded-2xl text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-800 border border-transparent hover:border-slate-200/50 dark:hover:border-slate-700/50 transition-all"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8 animate-fade-in">
        <Outlet />
      </main>

      {/* Mobile Navigation Bar */}
      <BottomNav />
    </div>
  );
};
