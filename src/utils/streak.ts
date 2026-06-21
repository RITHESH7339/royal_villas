import type { TaskLog } from '../types';

/**
 * Calculates the current chore completion streak for a user.
 * A streak increases if there is at least one completed task per day.
 * It remains active if the user completed a task today or yesterday.
 */
export const calculateStreak = (userLogs: TaskLog[]): number => {
  if (!userLogs || userLogs.length === 0) return 0;

  // Extract unique local dates (YYYY-MM-DD format) when tasks were logged
  const completedDates = new Set<string>();
  userLogs.forEach((log) => {
    // Only count positive points tasks for the streak
    const points = log.task?.points ?? 0;
    if (log.completed_at && points >= 0) {
      try {
        const dateStr = new Date(log.completed_at).toLocaleDateString('en-CA'); // Outputs YYYY-MM-DD
        completedDates.add(dateStr);
      } catch (e) {
        console.error('Error parsing date for streak:', e);
      }
    }
  });

  if (completedDates.size === 0) return 0;

  // Get local date strings for today and yesterday
  const todayStr = new Date().toLocaleDateString('en-CA');
  
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayStr = yesterday.toLocaleDateString('en-CA');

  const hasToday = completedDates.has(todayStr);
  const hasYesterday = completedDates.has(yesterdayStr);

  // If user didn't log anything today AND didn't log anything yesterday, streak is broken
  if (!hasToday && !hasYesterday) {
    return 0;
  }

  let streak = 0;
  // Start checking back day-by-day starting from today (if logged today) or yesterday (if logged yesterday but not today)
  const cursor = hasToday ? new Date() : yesterday;

  while (true) {
    const checkStr = cursor.toLocaleDateString('en-CA');
    if (completedDates.has(checkStr)) {
      streak++;
      // Move cursor back by 1 day
      cursor.setDate(cursor.getDate() - 1);
    } else {
      break;
    }
  }

  return streak;
};
