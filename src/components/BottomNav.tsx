import React from 'react';
import { NavLink } from 'react-router-dom';
import { Home, CheckSquare, History, Trophy, User } from 'lucide-react';

export const BottomNav: React.FC = () => {
  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/tasks', label: 'Tasks', icon: CheckSquare },
    { to: '/activity', label: 'Activity', icon: History },
    { to: '/leaderboard', label: 'Board', icon: Trophy },
    { to: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/95 dark:bg-slate-950/95 border-t border-slate-200 dark:border-slate-800 backdrop-blur-md z-40 px-4 py-3 flex items-center justify-between gap-2 pb-safe">
      {navItems.map(({ to, label, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex flex-1 flex-col items-center justify-center gap-1 rounded-3xl px-3 py-2 transition-all duration-200 ${
              isActive
                ? 'bg-brand-50 text-brand-600 dark:bg-brand-950/40 dark:text-brand-400 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`
          }
        >
          {({ isActive }) => (
            <>
              <Icon
                className={`w-5 h-5 transition-transform duration-300 ${isActive ? 'scale-110' : 'scale-100'}`}
              />
              <span className="text-[10px] tracking-[0.18em] uppercase leading-none">
                {label}
              </span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
};
