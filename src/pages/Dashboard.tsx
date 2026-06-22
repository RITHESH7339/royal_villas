import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useRoom } from '../context/RoomContext';
import { useRoomData } from '../hooks/useRoomData';
import { useTaskLogs } from '../hooks/useTaskLogs';
import { 
  Trophy, 
  Flame, 
  CheckCircle2, 
  Award, 
  TrendingUp, 
  ArrowRight,
  Plus,
  Calendar,
  Sparkles
} from 'lucide-react';
import { formatTimeAgo } from '../utils/date';
import { BudgetPanel } from '../components/BudgetPanel';

export const Dashboard: React.FC = () => {
  const { profile } = useAuth();
  const { room } = useRoom();
  const { leaderboard, monthlyWinner, personalStats, isLoadingRoomData } = useRoomData();
  const { taskLogs } = useTaskLogs();

  if (isLoadingRoomData) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  // Get recent 3 logs
  const recentLogs = taskLogs.slice(0, 3);

  return (
    <div className="space-y-6 pb-6">
      
      {/* Welcome Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-brand-600 to-secondary-600 dark:from-brand-700 dark:to-secondary-700 p-6 sm:p-8 rounded-2xl text-white shadow-lg border border-brand-500/20">
        <div>
          <span className="text-brand-200 text-xs font-bold tracking-widest uppercase flex items-center gap-1.5 mb-1">
            <Sparkles className="w-3.5 h-3.5" /> Roommate Portal
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Hi, {profile?.name}!
          </h1>
          <p className="text-brand-100 text-sm mt-1 max-w-md">
            Here's how {room?.name} is doing. Keep logging chores to win this month's champion trophy!
          </p>
        </div>
        <Link 
          to="/tasks"
          className="self-start sm:self-auto flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white text-brand-600 font-bold hover:bg-slate-100 hover:scale-103 active:scale-97 shadow-md transition-all text-sm shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[3px]" />
          <span>Log Completed Task</span>
        </Link>
      </div>

      {/* Monthly Champion Banner */}
      {monthlyWinner ? (
        <div className="relative overflow-hidden bg-gradient-to-r from-accent-50 to-accent-100 border border-accent-500/30 dark:from-accent-950/40 dark:to-slate-800 dark:border-accent-500/30 p-5 rounded-2xl flex items-center gap-4 animate-fade-in shadow-sm">
          <div className="absolute right-[-10px] bottom-[-20px] opacity-10 dark:opacity-5">
            <Trophy className="w-32 h-32 text-accent-500 rotate-12" />
          </div>
          
          <div className="p-3 bg-accent-500 text-white rounded-xl shadow-md shrink-0 animate-pulse">
            <Trophy className="w-6 h-6 stroke-[2.5px]" />
          </div>
          
          <div className="flex-1">
            <span className="text-xs font-bold uppercase tracking-wider text-accent-700 dark:text-accent-500">
              🏆 Monthly Champion (So Far)
            </span>
            <h3 className="text-lg font-extrabold text-slate-800 dark:text-brand-200 mt-0.5">
              {monthlyWinner.name}
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              Leading the room with <span className="font-bold text-accent-600 dark:text-accent-500">{monthlyWinner.score} Points</span> this month!
            </p>
          </div>
        </div>
      ) : (
        <div className="bg-slate-100 border border-slate-200/60 dark:bg-slate-900/40 dark:border-slate-800 p-5 rounded-2xl flex items-center gap-4 text-slate-500 dark:text-slate-400 text-sm">
          <Trophy className="w-5 h-5 shrink-0 text-slate-400" />
          <span>No chore points logged yet for this month. Be the first to claim the lead!</span>
        </div>
      )}

      {/* Grid: Main Statistics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Metric 1: Personal Score */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 rounded-2xl flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              My Score
            </span>
            <div className="p-2 rounded-lg bg-brand-50 text-brand-500 dark:bg-brand-950/40 dark:text-brand-400">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {personalStats.score}
            </span>
            <span className="text-xs text-slate-400 ml-1.5 font-bold uppercase">Points</span>
          </div>
        </div>

        {/* Metric 2: Completed Chores Today */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 rounded-2xl flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Chores Today
            </span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-500 dark:bg-emerald-950/40 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {personalStats.todayTasksCompleted}
            </span>
            <span className="text-xs text-slate-400 ml-1.5 font-bold uppercase">Chore{personalStats.todayTasksCompleted !== 1 ? 's' : ''}</span>
          </div>
        </div>

        {/* Metric 3: Current Rank */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 rounded-2xl flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              Current Rank
            </span>
            <div className="p-2 rounded-lg bg-secondary-50 text-secondary-500 dark:bg-secondary-950/40 dark:text-secondary-400">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              #{personalStats.rank}
            </span>
            <span className="text-xs text-slate-400 ml-1.5 font-medium">of {leaderboard.length}</span>
          </div>
        </div>

        {/* Metric 4: Monthly Contribution */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 p-5 rounded-2xl flex flex-col justify-between shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
              This Month
            </span>
            <div className="p-2 rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950/40 dark:text-brand-400">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <span className="text-2xl sm:text-3xl font-black text-slate-900 dark:text-white">
              {personalStats.monthlyContribution}
            </span>
            <span className="text-xs text-slate-400 ml-1.5 font-bold uppercase">Points</span>
          </div>
        </div>

      </div>

      <BudgetPanel />

      {/* Streak Banner */}
      <div className={`p-5 rounded-2xl border flex items-center justify-between gap-4 shadow-sm transition-all duration-300 ${
        personalStats.streak > 0 
          ? 'bg-gradient-to-r from-brand-50 to-brand-100 border-brand-200 dark:from-brand-950/20 dark:to-brand-900/20 dark:border-brand-800/40' 
          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800'
      }`}>
        <div className="flex items-center gap-3">
          <div className={`p-2.5 rounded-xl shrink-0 ${
            personalStats.streak > 0 
              ? 'bg-brand-500 text-white shadow-md shadow-brand-500/20' 
              : 'bg-slate-100 text-slate-400 dark:bg-slate-800 dark:text-slate-600'
          }`}>
            <Flame className={`w-6 h-6 stroke-[2.2px] ${personalStats.streak > 0 ? 'animate-bounce' : ''}`} />
          </div>
          <div>
            <h4 className="font-extrabold text-slate-900 dark:text-white leading-tight">
              {personalStats.streak > 0 ? `${personalStats.streak} Day Chore Streak!` : 'No Active Streak'}
            </h4>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              {personalStats.streak > 0 
                ? 'Great job! Log at least one chore daily to keep this flame burning.' 
                : 'Log a chore today to start your consecutive day streak.'
              }
            </p>
          </div>
        </div>
        {personalStats.streak > 0 && (
          <div className="hidden sm:block text-brand-600 dark:text-brand-400 font-extrabold text-sm uppercase tracking-wide">
            🔥 Keep it up!
          </div>
        )}
      </div>

      {/* Main Panels Layout: Leaderboard & Feed preview */}
      <div className="grid md:grid-cols-5 gap-6">
        
        {/* Left Side: Leaderboard Preview (Col span 3) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm md:col-span-3 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                Leaderboard Status
              </h3>
              <Link 
                to="/leaderboard"
                className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-0.5"
              >
                <span>View Full</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            
            <div className="space-y-3.5">
              {leaderboard.slice(0, 4).map((member, index) => {
                const isMe = member.userId === profile?.id;
                
                // Color formatting for top ranks
                const badgeColor = 
                  index === 0 
                    ? 'bg-[#F59E0B]/15 text-[#B45309] dark:text-[#F59E0B] border-[#F59E0B]/30'
                    : index === 1 
                    ? 'bg-[#CBD5E1]/20 text-slate-700 dark:text-[#CBD5E1] border-[#CBD5E1]/40'
                    : index === 2 
                    ? 'bg-[#B45309]/15 text-[#B45309] dark:text-amber-600 border-[#B45309]/30'
                    : 'bg-slate-50 text-slate-500 border-slate-100 dark:bg-slate-900/40 dark:text-slate-500 dark:border-slate-800/50';

                return (
                  <div 
                    key={member.userId}
                    className={`flex items-center justify-between p-3 rounded-xl border transition-all ${
                      isMe 
                        ? 'border-brand-500/30 bg-brand-50/20 dark:bg-brand-950/10' 
                        : 'border-slate-100 dark:border-slate-800/50'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className={`w-6 h-6 rounded-lg text-xs font-bold flex items-center justify-center border ${badgeColor}`}>
                        {index + 1}
                      </span>
                      <span className={`text-sm font-semibold ${isMe ? 'text-brand-700 dark:text-brand-300 font-extrabold' : 'text-slate-800 dark:text-slate-200'}`}>
                        {member.name} {isMe && '(You)'}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-slate-400 font-medium">
                        {member.tasksCompleted} Chores
                      </span>
                      <span className={`text-sm font-black ${member.score >= 0 ? 'text-slate-800 dark:text-white' : 'text-rose-500'}`}>
                        {member.score} pts
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Side: Recent Activity Feed Preview (Col span 2) */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm md:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-slate-900 dark:text-white tracking-tight">
                Recent Activities
              </h3>
              <Link 
                to="/activity"
                className="text-xs font-bold text-brand-600 dark:text-brand-400 hover:underline flex items-center gap-0.5"
              >
                <span>Feed Details</span>
                <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            
            {recentLogs.length > 0 ? (
              <div className="space-y-4">
                {recentLogs.map((log) => {
                  const points = log.task?.points ?? 0;
                  const isNegative = points < 0;
                  return (
                    <div key={log.id} className="relative flex gap-3 text-sm group">
                      
                      {/* Avatar initial bubble */}
                      <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-xs border border-slate-200/50 dark:border-slate-700/50 shrink-0 text-slate-700 dark:text-slate-300">
                        {log.profile?.name ? log.profile.name.charAt(0).toUpperCase() : '?'}
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <p className="text-slate-800 dark:text-slate-200 font-medium">
                          <span className="font-bold text-slate-900 dark:text-white">
                            {log.profile?.name ?? 'Someone'}
                          </span>{' '}
                          completed{' '}
                          <span className="font-semibold text-slate-700 dark:text-slate-300">
                            {log.task?.task_name ?? 'chore'}
                          </span>
                        </p>
                        
                        {log.notes && (
                          <p className="text-xs text-slate-500 italic mt-0.5 max-w-full truncate bg-slate-50 dark:bg-slate-950 px-2 py-1 rounded-lg border border-slate-100 dark:border-slate-900/60">
                            "{log.notes}"
                          </p>
                        )}
                        
                        <span className="text-[10px] text-slate-400 font-medium mt-1 block">
                          {formatTimeAgo(log.completed_at)}
                        </span>
                      </div>
                      
                      {/* Point Tag */}
                      <div className={`text-xs font-bold shrink-0 self-start px-2 py-1 rounded-lg ${
                        isNegative
                          ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400'
                          : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400'
                      }`}>
                        {isNegative ? '' : '+'}{points}
                      </div>

                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-400 dark:text-slate-500 text-xs">
                No tasks logged yet in this room.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
