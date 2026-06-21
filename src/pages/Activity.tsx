import React, { useState } from 'react';
import { useTaskLogs } from '../hooks/useTaskLogs';
import { useAuth } from '../context/AuthContext';
import { 
  Calendar, 
  Trash2, 
  Info, 
  Clock
} from 'lucide-react';
import { formatTimeAgo, formatFullDate, toISODateString } from '../utils/date';

export const Activity: React.FC = () => {
  const { user } = useAuth();
  const { taskLogs, deleteLog, isLoadingLogs } = useTaskLogs();

  // Tab state: feed vs daily history
  const [viewMode, setViewMode] = useState<'feed' | 'history'>('feed');
  
  // Daily history date selector
  const [selectedDate, setSelectedDate] = useState<string>(() => {
    return toISODateString(new Date());
  });

  const handleUndo = async (logId: string) => {
    if (confirm('Undo this chore completion? This will reverse the points associated with it.')) {
      await deleteLog(logId);
    }
  };

  // Filter logs for the selected date (local calendar date)
  const dailyLogs = taskLogs.filter((log) => {
    if (!log.completed_at) return false;
    try {
      const logDateStr = new Date(log.completed_at).toLocaleDateString('en-CA');
      return logDateStr === selectedDate;
    } catch (e) {
      return false;
    }
  });

  // Group daily logs by roommate
  const groupedDailyLogs = React.useMemo(() => {
    const groups: Record<string, { name: string; logs: any[]; totalPoints: number }> = {};
    
    dailyLogs.forEach((log) => {
      const userId = log.completed_by;
      const userName = log.profile?.name ?? 'Someone';
      const points = log.task?.points ?? 0;

      if (!groups[userId]) {
        groups[userId] = {
          name: userName,
          logs: [],
          totalPoints: 0,
        };
      }

      groups[userId].logs.push(log);
      groups[userId].totalPoints += points;
    });

    return Object.values(groups);
  }, [dailyLogs]);

  if (isLoadingLogs) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Loading activity logs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-6">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
            Activity & Logs
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
            Monitor historical submissions and view daily roommate summaries.
          </p>
        </div>

        {/* View Switch Buttons */}
        <div className="flex p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-xl max-w-sm">
          <button
            onClick={() => setViewMode('feed')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'feed'
                ? 'bg-white dark:bg-slate-800 text-brand-600 dark:text-brand-400 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>Activity Feed</span>
          </button>
          <button
            onClick={() => setViewMode('history')}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'history'
                ? 'bg-white dark:bg-slate-800 text-brand-600 dark:text-brand-400 shadow-sm'
                : 'text-slate-500 hover:text-slate-800 dark:hover:text-slate-200'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>Daily History</span>
          </button>
        </div>
      </div>

      {/* RENDER VIEW 1: Chronological Activity Feed */}
      {viewMode === 'feed' && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 md:p-8 shadow-sm">
          {taskLogs.length > 0 ? (
            <div className="flow-root">
              <ul className="-mb-8">
                {taskLogs.map((log, logIdx) => {
                  const points = log.task?.points ?? 0;
                  const isNegative = points < 0;
                  const isCreator = log.completed_by === user?.id;

                  return (
                    <li key={log.id}>
                      <div className="relative pb-8">
                        {/* Connecting Line */}
                        {logIdx !== taskLogs.length - 1 ? (
                          <span 
                            className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-slate-200 dark:bg-slate-800" 
                            aria-hidden="true" 
                          />
                        ) : null}

                        <div className="relative flex items-start space-x-3">
                          
                          {/* Left Icon bubble */}
                          <div className={`relative w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${
                            isNegative 
                              ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 border border-rose-100 dark:border-rose-900/40' 
                              : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/40'
                          }`}>
                            {log.profile?.name ? log.profile.name.charAt(0).toUpperCase() : '?'}
                          </div>

                          {/* Detail Content */}
                          <div className="min-w-0 flex-1">
                            <div className="text-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                              <div>
                                <span className="font-extrabold text-slate-900 dark:text-white">
                                  {log.profile?.name ?? 'Someone'}
                                </span>{' '}
                                <span className="text-slate-500 dark:text-slate-400">
                                  completed
                                </span>{' '}
                                <span className="font-bold text-slate-800 dark:text-slate-200">
                                  {log.task?.task_name ?? 'deleted chore'}
                                </span>
                              </div>
                              <div className="flex items-center gap-2 self-start sm:self-center">
                                <span className="text-[10px] text-slate-400 font-medium">
                                  {formatTimeAgo(log.completed_at)}
                                </span>
                                
                                {/* Undo capability for self logs */}
                                {isCreator && (
                                  <button
                                    onClick={() => handleUndo(log.id)}
                                    className="p-1 rounded text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                                    title="Undo log entry"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </div>
                            
                            {log.notes && (
                              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 italic bg-slate-50 dark:bg-slate-950 px-2.5 py-1.5 rounded-xl border border-slate-100 dark:border-slate-900/60 inline-block max-w-full truncate">
                                "{log.notes}"
                              </p>
                            )}
                          </div>

                          {/* Points tag right */}
                          <div className={`text-xs font-black shrink-0 px-2 py-1 rounded-lg ${
                            isNegative
                              ? 'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400'
                              : 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400'
                          }`}>
                            {isNegative ? '' : '+'}{points}
                          </div>

                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400 dark:text-slate-500">
              <Info className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700 mb-2" />
              <span className="text-xs font-semibold">No activity logs recorded in this room yet.</span>
            </div>
          )}
        </div>
      )}

      {/* RENDER VIEW 2: Daily History Calendar Grouped List */}
      {viewMode === 'history' && (
        <div className="space-y-4">
          
          {/* Calendar Picker Panel */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-5 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-brand-600 dark:text-brand-400" />
              <h3 className="font-bold text-slate-900 dark:text-white">
                Select History Date
              </h3>
            </div>
            
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer"
            />
          </div>

          {/* Grouped Day Logs */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm">
            <h3 className="text-lg font-black text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3 mb-6">
              {formatFullDate(new Date(selectedDate))}
            </h3>

            {groupedDailyLogs.length > 0 ? (
              <div className="space-y-6">
                {groupedDailyLogs.map((group) => {
                  const pointsSum = group.totalPoints;
                  return (
                    <div key={group.name} className="border-b border-slate-100 dark:border-slate-800/50 pb-5 last:border-b-0 last:pb-0">
                      
                      {/* Roommate name and total score */}
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-extrabold text-slate-900 dark:text-white text-base">
                          {group.name}
                        </h4>
                        <span className={`text-xs font-black px-2.5 py-1 rounded-lg ${
                          pointsSum >= 0
                            ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/30 dark:text-emerald-400'
                            : 'bg-rose-50 text-rose-600 dark:bg-rose-950/30 dark:text-rose-400'
                        }`}>
                          Day Total: {pointsSum >= 0 ? '+' : ''}{pointsSum} pts
                        </span>
                      </div>

                      {/* Completed chores list */}
                      <ul className="space-y-2 pl-2">
                        {group.logs.map((log) => {
                          const pts = log.task?.points ?? 0;
                          return (
                            <li key={log.id} className="flex items-center justify-between text-sm text-slate-600 dark:text-slate-350">
                              <span className="flex items-start gap-2">
                                <span className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${pts >= 0 ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                                <div className="flex flex-col">
                                  <span>{log.task?.task_name ?? 'chore'}</span>
                                  {log.notes && (
                                    <span className="text-[11px] text-slate-400 italic">"{log.notes}"</span>
                                  )}
                                </div>
                              </span>
                              <span className={`font-mono text-xs font-bold ${pts >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                                ({pts >= 0 ? '+' : ''}{pts})
                              </span>
                            </li>
                          );
                        })}
                      </ul>

                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-10 text-slate-400 dark:text-slate-500">
                <Info className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700 mb-2" />
                <span className="text-xs font-medium">No chores logged on this date.</span>
              </div>
            )}

          </div>

        </div>
      )}

    </div>
  );
};
