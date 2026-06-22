import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useRoom } from '../context/RoomContext';
import { useRoomData } from '../hooks/useRoomData';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { useToast } from '../context/ToastContext';
import { 
  User, 
  Mail, 
  Award, 
  CheckSquare, 
  TrendingUp, 
  LogOut, 
  DoorOpen,
  ArrowRight,
  Info,
  Calendar
} from 'lucide-react';
import { formatFullDate } from '../utils/date';

export const Profile: React.FC = () => {
  const { user, profile, signOut } = useAuth();
  const { room, leaveRoom } = useRoom();
  const { personalStats } = useRoomData();
  const { showToast } = useToast();

  const [isLeaveOpen, setIsLeaveOpen] = useState(false);

  const handleLeaveRoom = async () => {
    const success = await leaveRoom();
    if (success) {
      setIsLeaveOpen(false);
      showToast('Successfully left the room.', 'info');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6 pb-6">
      
      {/* Page Title */}
      <div>
        <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
          My Profile
        </h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mt-0.5">
          View your stats and manage room membership settings.
        </p>
      </div>

      {/* Profile Info Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm flex flex-col items-center sm:flex-row sm:items-start gap-6">
        
        {/* Initial Bubble */}
        <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-brand-500 to-secondary-500 flex items-center justify-center text-white text-3xl font-black shadow-lg shadow-brand-500/10">
          {profile?.name ? profile.name.charAt(0).toUpperCase() : '?'}
        </div>

        {/* User Details */}
        <div className="flex-1 text-center sm:text-left space-y-3.5">
          <div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              {profile?.name}
            </h2>
            <p className="text-xs text-slate-400 mt-1 flex items-center justify-center sm:justify-start gap-1 font-medium">
              <Calendar className="w-3.5 h-3.5" />
              <span>Joined RoomScore on {formatFullDate(profile?.created_at)}</span>
            </p>
          </div>

          <div className="space-y-2 border-t border-slate-100 dark:border-slate-800 pt-3">
            <div className="flex items-center justify-center sm:justify-start gap-2.5 text-sm text-slate-600 dark:text-slate-350">
              <User className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="font-semibold text-slate-800 dark:text-slate-200">Account ID:</span>
              <span className="font-mono text-xs max-w-[120px] sm:max-w-none truncate">{user?.id}</span>
            </div>
            
            <div className="flex items-center justify-center sm:justify-start gap-2.5 text-sm text-slate-600 dark:text-slate-350">
              <Mail className="w-4 h-4 text-slate-400 shrink-0" />
              <span className="font-semibold text-slate-800 dark:text-slate-200">Email:</span>
              <span className="truncate">{user?.email}</span>
            </div>
          </div>
        </div>

      </div>

      {/* Personal Stats Section */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm">
        <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2.5 mb-4">
          Household Statistics
        </h3>

        <div className="grid grid-cols-3 gap-4">
          
          <div className="text-center p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-900/60">
            <div className="p-2 rounded-lg bg-brand-50 text-brand-600 dark:bg-brand-950/40 dark:text-brand-400 w-fit mx-auto mb-2">
              <Award className="w-4 h-4" />
            </div>
            <span className="block text-2xl font-black text-slate-900 dark:text-white leading-none">
              {personalStats.score}
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1.5 block">
              Total Points
            </span>
          </div>

          <div className="text-center p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-900/60">
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 w-fit mx-auto mb-2">
              <CheckSquare className="w-4 h-4" />
            </div>
            <span className="block text-2xl font-black text-slate-900 dark:text-white leading-none">
              {personalStats.tasksCompleted}
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1.5 block">
              Chores Done
            </span>
          </div>

          <div className="text-center p-3 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-900/60">
            <div className="p-2 rounded-lg bg-secondary-50 text-secondary-600 dark:bg-secondary-950/40 dark:text-secondary-400 w-fit mx-auto mb-2">
              <TrendingUp className="w-4 h-4" />
            </div>
            <span className="block text-2xl font-black text-slate-900 dark:text-white leading-none">
              #{personalStats.rank}
            </span>
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1.5 block">
              Room Rank
            </span>
          </div>

        </div>
      </div>

      {/* Account Settings / Actions */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800/80 rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="text-base font-bold text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-2.5 mb-1">
          Settings & Actions
        </h3>

        <div className="flex flex-col gap-2.5">
          
          {/* Action 1: Leave Room (Disabled if not in a room) */}
          {room ? (
            <button
              onClick={() => setIsLeaveOpen(true)}
              className="w-full flex items-center justify-between p-3.5 rounded-xl border border-rose-100 bg-rose-50/20 dark:border-rose-900/40 dark:bg-rose-950/10 text-rose-600 dark:text-rose-450 hover:bg-rose-50 dark:hover:bg-rose-950/20 transition-all cursor-pointer font-semibold text-sm"
            >
              <div className="flex items-center gap-2.5">
                <DoorOpen className="w-5 h-5 shrink-0" />
                <span>Leave Active Room ("{room.name}")</span>
              </div>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="p-3.5 rounded-xl border border-slate-100 bg-slate-50 text-slate-400 dark:border-slate-800 dark:bg-slate-950/50 text-xs font-semibold flex items-center gap-2">
              <Info className="w-4 h-4 text-slate-400" />
              <span>You are not currently in a room.</span>
            </div>
          )}

          {/* Action 2: Logout */}
          <button
            onClick={() => {
              signOut();
              showToast('Logged out successfully', 'info');
            }}
            className="w-full flex items-center justify-between p-3.5 rounded-xl border border-slate-200 hover:border-slate-300 dark:border-slate-800 dark:hover:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-850/50 text-slate-700 dark:text-slate-300 transition-all cursor-pointer font-semibold text-sm"
          >
            <div className="flex items-center gap-2.5">
              <LogOut className="w-5 h-5 shrink-0" />
              <span>Sign Out of Account</span>
            </div>
            <ArrowRight className="w-4 h-4" />
          </button>

        </div>
      </div>

      {/* Confirmation Leave Room Modal */}
      <ConfirmDialog
        isOpen={isLeaveOpen}
        title="Leave Room"
        message={`Are you sure you want to leave room "${room?.name}"? You will lose access to the chore logs, task list, and leaderboard of this room. Your roommates will still see your historic logs but you will need to re-join using the room code if you leave.`}
        confirmText="Confirm Leave"
        cancelText="Stay in Room"
        onConfirm={handleLeaveRoom}
        onCancel={() => setIsLeaveOpen(false)}
      />

    </div>
  );
};
