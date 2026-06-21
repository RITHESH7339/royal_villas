import React from 'react';
import { useRoomData } from '../hooks/useRoomData';
import { useAuth } from '../context/AuthContext';
import { 
  Trophy, 
  Medal, 
  Crown, 
  Award,
  Info
} from 'lucide-react';

export const Leaderboard: React.FC = () => {
  const { profile } = useAuth();
  const { leaderboard, isLoadingRoomData } = useRoomData();

  if (isLoadingRoomData) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Loading leaderboard...</p>
        </div>
      </div>
    );
  }

  // Segment podium items (Top 3)
  const firstPlace = leaderboard.find(item => item.rank === 1);
  const secondPlace = leaderboard.find(item => item.rank === 2);
  const thirdPlace = leaderboard.find(item => item.rank === 3);

  return (
    <div className="space-y-6 pb-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          Room Leaderboard
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
          See who is contributing the most points to the household chores.
        </p>
      </div>

      {/* Top 3 Podium (Only render if we have members logged points) */}
      {leaderboard.length > 0 ? (
        <div className="space-y-6">
          
          {/* Podium Layout */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm flex flex-col items-center justify-center">
            
            <div className="flex items-end justify-center gap-4 sm:gap-8 w-full max-w-lg mt-8 mb-4 h-[240px]">
              
              {/* 2nd Place Podium */}
              {secondPlace ? (
                <div className="flex flex-col items-center w-24 sm:w-28 animate-slide-up">
                  <div className="relative mb-2 flex flex-col items-center">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-slate-100 dark:bg-slate-850 flex items-center justify-center font-extrabold text-slate-700 dark:text-slate-300 border-2 border-slate-300 shadow-md">
                      {secondPlace.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="absolute -top-3 w-5 h-5 rounded-full bg-slate-300 text-slate-800 font-bold text-[10px] flex items-center justify-center border border-white">
                      2
                    </span>
                  </div>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 text-center truncate max-w-full">
                    {secondPlace.name}
                  </span>
                  <span className="text-[11px] font-black text-slate-500 dark:text-slate-400">
                    {secondPlace.score} pts
                  </span>
                  {/* Visual Podium Block */}
                  <div className="mt-2 w-full h-[80px] bg-gradient-to-t from-slate-200 to-slate-100 dark:from-slate-800 dark:to-slate-800/60 rounded-t-xl flex items-center justify-center border border-b-0 border-slate-300 dark:border-slate-700">
                    <Medal className="w-6 h-6 text-slate-400" />
                  </div>
                </div>
              ) : (
                <div className="w-24 sm:w-28" />
              )}

              {/* 1st Place Podium */}
              {firstPlace ? (
                <div className="flex flex-col items-center w-28 sm:w-32 animate-slide-up [animation-delay:100ms]">
                  <div className="relative mb-2 flex flex-col items-center">
                    <Crown className="w-5 h-5 text-brand-500 absolute -top-4.5 animate-bounce" />
                    <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-brand-50 dark:bg-brand-950/20 flex items-center justify-center font-extrabold text-brand-700 dark:text-brand-200 border-2 border-brand-200 shadow-lg shadow-brand-500/10">
                      {firstPlace.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="absolute -top-2 w-5 h-5 rounded-full bg-brand-400 text-white font-bold text-[10px] flex items-center justify-center border border-white">
                      1
                    </span>
                  </div>
                  <span className="text-xs font-extrabold text-slate-900 dark:text-white text-center truncate max-w-full">
                    {firstPlace.name}
                  </span>
                  <span className="text-[11px] font-black text-brand-700 dark:text-brand-300">
                    {firstPlace.score} pts
                  </span>
                  {/* Visual Podium Block */}
                  <div className="mt-2 w-full h-[120px] bg-gradient-to-t from-brand-200/60 to-brand-100/50 dark:from-brand-950/40 dark:to-brand-950/20 rounded-t-xl flex items-center justify-center border border-b-0 border-brand-300/80 dark:border-brand-900/50">
                    <Trophy className="w-8 h-8 text-brand-500" />
                  </div>
                </div>
              ) : (
                <div className="w-28 sm:w-32" />
              )}

              {/* 3rd Place Podium */}
              {thirdPlace ? (
                <div className="flex flex-col items-center w-24 sm:w-28 animate-slide-up [animation-delay:200ms]">
                  <div className="relative mb-2 flex flex-col items-center">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-brand-50 dark:bg-brand-950/20 flex items-center justify-center font-extrabold text-brand-700 dark:text-brand-300 border-2 border-brand-100 shadow-md">
                      {thirdPlace.name.charAt(0).toUpperCase()}
                    </div>
                    <span className="absolute -top-3 w-5 h-5 rounded-full bg-brand-400 text-white font-bold text-[10px] flex items-center justify-center border border-white">
                      3
                    </span>
                  </div>
                  <span className="text-xs font-bold text-slate-800 dark:text-slate-200 text-center truncate max-w-full">
                    {thirdPlace.name}
                  </span>
                  <span className="text-[11px] font-black text-brand-700 dark:text-brand-300">
                    {thirdPlace.score} pts
                  </span>
                  {/* Visual Podium Block */}
                  <div className="mt-2 w-full h-[60px] bg-gradient-to-t from-brand-100 to-brand-50 dark:from-brand-950/10 dark:to-brand-950/5 rounded-t-xl flex items-center justify-center border border-b-0 border-brand-300 dark:border-brand-900/40">
                    <Award className="w-5 h-5 text-brand-500" />
                  </div>
                </div>
              ) : (
                <div className="w-24 sm:w-28" />
              )}

            </div>

          </div>

          {/* Full Leaderboard Table/List */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl shadow-sm overflow-hidden">
            
            {/* Header row */}
            <div className="grid grid-cols-12 px-6 py-4 border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-xs font-bold text-slate-400 uppercase tracking-wider">
              <div className="col-span-2">Rank</div>
              <div className="col-span-5">Name</div>
              <div className="col-span-3 text-center">Chores logged</div>
              <div className="col-span-2 text-right">Points</div>
            </div>

            {/* List entries */}
            <div className="divide-y divide-slate-100 dark:divide-slate-800/50">
              {leaderboard.map((member, index) => {
                const isMe = member.userId === profile?.id;
                
                // Styling active rank badge in table
                let badgeClass = 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-350';
                if (index === 0) badgeClass = 'bg-brand-100 text-brand-800 dark:bg-brand-950/60 dark:text-brand-300';
                if (index === 1) badgeClass = 'bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200';
                if (index === 2) badgeClass = 'bg-brand-50 text-brand-700 dark:bg-brand-950/40 dark:text-brand-300';

                return (
                  <div
                    key={member.userId}
                    className={`grid grid-cols-12 items-center px-6 py-4 text-sm transition-colors ${
                      isMe 
                        ? 'bg-brand-50/20 dark:bg-brand-950/10 font-bold border-l-2 border-brand-500' 
                        : 'hover:bg-slate-50/50 dark:hover:bg-slate-850/30'
                    }`}
                  >
                    {/* Rank */}
                    <div className="col-span-2 flex items-center">
                      <span className={`w-6 h-6 rounded-lg text-[11px] font-black flex items-center justify-center ${badgeClass}`}>
                        {member.rank}
                      </span>
                    </div>

                    {/* Name */}
                    <div className="col-span-5 flex items-center gap-2">
                      <span className={`truncate ${isMe ? 'text-brand-700 dark:text-brand-300 font-extrabold' : 'text-slate-800 dark:text-slate-200 font-semibold'}`}>
                        {member.name} {isMe && '(You)'}
                      </span>
                    </div>

                    {/* Task count */}
                    <div className="col-span-3 text-center text-slate-400 font-medium text-xs">
                      {member.tasksCompleted}
                    </div>

                    {/* Points */}
                    <div className={`col-span-2 text-right font-black text-base ${member.score >= 0 ? 'text-slate-900 dark:text-white' : 'text-rose-500'}`}>
                      {member.score}
                    </div>

                  </div>
                );
              })}
            </div>

          </div>

        </div>
      ) : (
        <div className="text-center py-12 bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800 rounded-2xl text-slate-400 dark:text-slate-500">
          <Info className="w-8 h-8 mx-auto text-slate-300 dark:text-slate-700 mb-2" />
          <span className="text-xs font-semibold">No roommate scores recorded yet.</span>
        </div>
      )}

    </div>
  );
};
