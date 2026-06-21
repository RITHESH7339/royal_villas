import React from 'react';
import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import { RoomProvider, useRoom } from './context/RoomContext';
import { Layout } from './components/Layout';

// Pages
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { RoomSelection } from './pages/RoomSelection';
import { Dashboard } from './pages/Dashboard';
import { Tasks } from './pages/Tasks';
import { Activity } from './pages/Activity';
import { Leaderboard } from './pages/Leaderboard';
import { Statistics } from './pages/Statistics';
import { Profile } from './pages/Profile';

// Create React Query Client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

// Guard 1: Directs unauthenticated users to Login
const ProtectedRoute: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Verifying Session...</p>
        </div>
      </div>
    );
  }

  return user ? <Outlet /> : <Navigate to="/login" replace />;
};

// Guard 2: Directs users without a room to Room Selection
const RoomRequiredRoute: React.FC = () => {
  const { room, loadingRoom } = useRoom();

  if (loadingRoom) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Locating Room...</p>
        </div>
      </div>
    );
  }

  return room ? <Outlet /> : <Navigate to="/select-room" replace />;
};

// Guard 3: Prevents users who are already in a room from opening RoomSelection
const NoRoomOnlyRoute: React.FC = () => {
  const { room, loadingRoom } = useRoom();

  if (loadingRoom) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-brand-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-slate-500 dark:text-slate-400 text-sm font-medium">Checking Room Details...</p>
        </div>
      </div>
    );
  }

  return !room ? <Outlet /> : <Navigate to="/" replace />;
};

export const AppContent: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        
        {/* PUBLIC ROUTING (Login/Signup) */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* PROTECTED ROUTING (Requires Login Session) */}
        <Route element={<ProtectedRoute />}>
          
          {/* Setup Room Flow (Allowed only if they do not belong to a room) */}
          <Route element={<NoRoomOnlyRoute />}>
            <Route path="/select-room" element={<RoomSelection />} />
          </Route>

          {/* MAIN ROOM OPERATIONS (Requires active room membership) */}
          <Route element={<RoomRequiredRoute />}>
            
            {/* Wrap routes in Layout component (headers & navbars) */}
            <Route element={<Layout />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/tasks" element={<Tasks />} />
              <Route path="/activity" element={<Activity />} />
              <Route path="/leaderboard" element={<Leaderboard />} />
              <Route path="/stats" element={<Statistics />} />
              <Route path="/profile" element={<Profile />} />
            </Route>

          </Route>
          
        </Route>

        {/* Fallback Catch-all redirect */}
        <Route path="*" element={<Navigate to="/" replace />} />

      </Routes>
    </BrowserRouter>
  );
};

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <RoomProvider>
            <AppContent />
          </RoomProvider>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
