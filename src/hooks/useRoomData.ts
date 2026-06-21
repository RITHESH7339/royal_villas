import { useMemo } from 'react';
import { useRoom } from '../context/RoomContext';
import { useAuth } from '../context/AuthContext';
import { useTaskLogs } from './useTaskLogs';
import { calculateStreak } from '../utils/streak';
import type { UserStats, StreakInfo } from '../types';

export const useRoomData = () => {
  const { members } = useRoom();
  const { user } = useAuth();
  const { taskLogs, isLoadingLogs } = useTaskLogs();

  // 1. Calculate Leaderboard & Rankings (All-time scores)
  const leaderboard = useMemo(() => {
    if (!members || members.length === 0) return [];

    // Map member ID to their stats
    const statsMap: Record<string, { name: string; score: number; tasksCompleted: number }> = {};
    
    // Initialize map
    members.forEach((m) => {
      statsMap[m.id] = { name: m.name, score: 0, tasksCompleted: 0 };
    });

    // Aggregate log entries
    taskLogs.forEach((log) => {
      const memberId = log.completed_by;
      const points = log.task?.points ?? 0;
      
      if (statsMap[memberId]) {
        statsMap[memberId].score += points;
        statsMap[memberId].tasksCompleted += 1;
      }
    });

    // Convert to array and sort descending by score
    const rankedList: UserStats[] = Object.entries(statsMap).map(([userId, info]) => ({
      userId,
      name: info.name,
      score: info.score,
      tasksCompleted: info.tasksCompleted,
      rank: 0, // Filled in below
    }));

    rankedList.sort((a, b) => b.score - a.score);

    // Assign ranks (handling ties)
    let currentRank = 1;
    for (let i = 0; i < rankedList.length; i++) {
      if (i > 0 && rankedList[i].score < rankedList[i - 1].score) {
        currentRank = i + 1;
      }
      rankedList[i].rank = currentRank;
    }

    return rankedList;
  }, [members, taskLogs]);

  // 2. Calculate Monthly Winner (Highest scorer in current calendar month)
  const monthlyWinner = useMemo(() => {
    if (!members || members.length === 0 || taskLogs.length === 0) return null;

    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const monthlyScores: Record<string, number> = {};
    members.forEach((m) => {
      monthlyScores[m.id] = 0;
    });

    let hasLogThisMonth = false;

    taskLogs.forEach((log) => {
      const logDate = new Date(log.completed_at);
      if (logDate >= startOfMonth) {
        const memberId = log.completed_by;
        const points = log.task?.points ?? 0;
        
        if (monthlyScores[memberId] !== undefined) {
          monthlyScores[memberId] += points;
          hasLogThisMonth = true;
        }
      }
    });

    if (!hasLogThisMonth) return null;

    // Find the highest score
    let winnerId = '';
    let maxScore = -Infinity;

    Object.entries(monthlyScores).forEach(([userId, score]) => {
      if (score > maxScore) {
        maxScore = score;
        winnerId = userId;
      }
    });

    const winnerProfile = members.find((m) => m.id === winnerId);
    if (!winnerProfile || maxScore <= 0) return null; // Only count positive scores for winner

    return {
      name: winnerProfile.name,
      score: maxScore,
    };
  }, [members, taskLogs]);

  // 3. User Streaks
  const userStreak = useMemo((): StreakInfo => {
    if (!user || !taskLogs) return { currentStreak: 0, lastCompletedDate: null };
    
    // Filter logs for current user
    const myLogs = taskLogs.filter((log) => log.completed_by === user.id);
    const streak = calculateStreak(myLogs);
    
    const lastLog = myLogs[0]; // Already sorted descending by completed_at
    
    return {
      currentStreak: streak,
      lastCompletedDate: lastLog ? lastLog.completed_at : null,
    };
  }, [user, taskLogs]);

  // 4. Personal Stats (Current User)
  const personalStats = useMemo(() => {
    const defaultStats = {
      score: 0,
      tasksCompleted: 0,
      rank: 1,
      todayTasksCompleted: 0,
      monthlyContribution: 0,
      streak: userStreak.currentStreak,
    };

    if (!user) return defaultStats;

    const myRankedInfo = leaderboard.find((item) => item.userId === user.id);
    if (myRankedInfo) {
      defaultStats.score = myRankedInfo.score;
      defaultStats.tasksCompleted = myRankedInfo.tasksCompleted;
      defaultStats.rank = myRankedInfo.rank;
    }

    // Today's completed tasks count
    const todayStr = new Date().toLocaleDateString('en-CA');
    const myTodayLogs = taskLogs.filter(
      (log) =>
        log.completed_by === user.id &&
        new Date(log.completed_at).toLocaleDateString('en-CA') === todayStr
    );
    defaultStats.todayTasksCompleted = myTodayLogs.length;

    // Current month's contribution
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const myMonthlyLogs = taskLogs.filter(
      (log) =>
        log.completed_by === user.id &&
        new Date(log.completed_at) >= startOfMonth
    );
    defaultStats.monthlyContribution = myMonthlyLogs.reduce(
      (sum, log) => sum + (log.task?.points ?? 0),
      0
    );

    return defaultStats;
  }, [user, leaderboard, taskLogs, userStreak]);

  // 5. Statistics / Charts Formatting
  const chartsData = useMemo(() => {
    // 5a. Contribution Pie Chart
    const pieData = leaderboard
      .filter((item) => item.score > 0) // Only positive contributions
      .map((item) => ({
        name: item.name,
        value: item.score,
      }));

    // 5b. Weekly points earned (last 7 days, including today)
    const weeklyBarData = [];
    const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString('en-CA');
      const dayName = weekdays[d.getDay()];

      // Sum points on this day
      const dayPoints = taskLogs
        .filter(
          (log) =>
            new Date(log.completed_at).toLocaleDateString('en-CA') === dateStr
        )
        .reduce((sum, log) => sum + (log.task?.points ?? 0), 0);

      weeklyBarData.push({
        day: dayName,
        points: dayPoints,
        date: dateStr,
      });
    }

    // 5c. Monthly Trend Chart (Points earned per week or day for the current month)
    // To make it simple and beautiful, let's group points of the last 30 days into 5-day intervals or just daily trend line
    const dailyTrendData = [];
    for (let i = 29; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dateStr = d.toLocaleDateString('en-CA');
      
      const dayPoints = taskLogs
        .filter(
          (log) =>
            new Date(log.completed_at).toLocaleDateString('en-CA') === dateStr
        )
        .reduce((sum, log) => sum + (log.task?.points ?? 0), 0);

      dailyTrendData.push({
        date: d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
        points: dayPoints,
      });
    }

    // Running cumulative trend
    let runningSum = 0;
    const cumulativeTrendData = dailyTrendData.map((item) => {
      runningSum += item.points;
      return {
        date: item.date,
        points: runningSum,
      };
    });

    return {
      pieData,
      weeklyBarData,
      cumulativeTrendData,
    };
  }, [leaderboard, taskLogs]);

  return {
    leaderboard,
    monthlyWinner,
    personalStats,
    chartsData,
    isLoadingRoomData: isLoadingLogs,
  };
};
