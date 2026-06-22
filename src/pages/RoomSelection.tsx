import React, { useState } from 'react';
import { useRoom } from '../context/RoomContext';
import { useAuth } from '../context/AuthContext';
import { LogOut, PlusCircle, Compass, Sparkles } from 'lucide-react';
import { useToast } from '../context/ToastContext';

export const RoomSelection: React.FC = () => {
  const { createRoom, joinRoom, loadingRoom } = useRoom();
  const { profile, signOut } = useAuth();
  const { showToast } = useToast();

  const [createName, setCreateName] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [creating, setCreating] = useState(false);
  const [joining, setJoining] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createName.trim()) return;
    setCreating(true);
    const success = await createRoom(createName.trim());
    setCreating(false);
    if (success) {
      setCreateName('');
    }
  };

  const handleJoin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim()) return;
    setJoining(true);
    const success = await joinRoom(joinCode.trim());
    setJoining(false);
    if (success) {
      setJoinCode('');
    }
  };

  return (
    <div className="min-h-[85vh] flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-xl text-center mb-8">
        <div className="mx-auto w-14 h-14 rounded-3xl bg-gradient-to-tr from-brand-500 to-secondary-500 flex items-center justify-center text-white text-3xl shadow-xl shadow-brand-500/25 mb-4">
          <Sparkles className="w-7 h-7" />
        </div>
        <h2 className="text-3xl sm:text-4xl font-black text-slate-900 dark:text-white tracking-tight">
          Welcome back, {profile?.name}!
        </h2>
        <p className="mt-2 text-sm sm:text-base text-slate-500 dark:text-slate-400 max-w-2xl mx-auto">
          Get your house chores moving faster with sharper room tracking, quick setup, and modern rewards.
        </p>
      </div>

      <div className="sm:mx-auto sm:w-full sm:max-w-4xl grid md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-slate-900 p-8 border border-slate-200 dark:border-slate-800 rounded-[28px] shadow-2xl shadow-brand-500/10 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-3xl bg-brand-50 dark:bg-brand-950/40 flex items-center justify-center text-brand-600 dark:text-brand-400 mb-4 border border-brand-100 dark:border-brand-900/40">
              <PlusCircle className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">Create a new room</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Start a fresh room for your household and generate a shared code for everyone to join instantly.
            </p>
          </div>

          <form onSubmit={handleCreate} className="mt-8 space-y-4">
            <div>
              <label htmlFor="room-name" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-[0.24em]">
                Room name
              </label>
              <input
                id="room-name"
                type="text"
                required
                disabled={creating || joining || loadingRoom}
                value={createName}
                onChange={(e) => setCreateName(e.target.value)}
                className="mt-2 block w-full px-4 py-3 rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-slate-950 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm transition-all"
                placeholder="e.g., The Cozy Crew"
              />
            </div>

            <button
              type="submit"
              disabled={creating || joining || loadingRoom || !createName.trim()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-3xl bg-brand-600 text-white py-3 px-5 text-sm font-semibold shadow-lg shadow-brand-500/20 hover:bg-brand-700 transition-all disabled:opacity-50"
            >
              {creating ? 'Creating Room...' : 'Create room'}
            </button>
          </form>
        </div>

        <div className="bg-white dark:bg-slate-900 p-8 border border-slate-200 dark:border-slate-800 rounded-[28px] shadow-2xl shadow-secondary-500/10 flex flex-col justify-between">
          <div>
            <div className="w-12 h-12 rounded-3xl bg-secondary-50 dark:bg-secondary-950/40 flex items-center justify-center text-secondary-600 dark:text-secondary-400 mb-4 border border-secondary-100 dark:border-secondary-900/40">
              <Compass className="w-6 h-6" />
            </div>
            <h3 className="text-2xl font-black text-slate-900 dark:text-white">Join an existing room</h3>
            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Use the roommate code from your housemates to get connected and start sharing points immediately.
            </p>
          </div>

          <form onSubmit={handleJoin} className="mt-8 space-y-4">
            <div>
              <label htmlFor="room-code" className="block text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-[0.24em]">
                Room code
              </label>
              <input
                id="room-code"
                type="text"
                required
                maxLength={6}
                disabled={creating || joining || loadingRoom}
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                className="mt-2 block w-full px-4 py-3 rounded-3xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-center font-mono font-bold tracking-[0.32em] uppercase text-slate-950 dark:text-slate-50 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-brand-500 text-sm transition-all"
                placeholder="AB12CD"
              />
            </div>

            <button
              type="submit"
              disabled={creating || joining || loadingRoom || !joinCode.trim()}
              className="w-full inline-flex items-center justify-center gap-2 rounded-3xl bg-secondary-600 text-white py-3 px-5 text-sm font-semibold shadow-lg shadow-secondary-500/20 hover:bg-secondary-700 transition-all disabled:opacity-50"
            >
              {joining ? 'Joining room...' : 'Join room'}
            </button>
          </form>
        </div>
      </div>

      <div className="mt-10 text-center">
        <button
          onClick={() => {
            signOut();
            showToast('Logged out successfully', 'info');
          }}
          className="inline-flex items-center gap-2 px-5 py-3 rounded-3xl border border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900 transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign out</span>
        </button>
      </div>
    </div>
  );
};
