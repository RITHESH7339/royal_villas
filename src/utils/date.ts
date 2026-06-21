/**
 * Formats a date into a human-readable relative time (e.g. "just now", "10m ago", "2h ago", "yesterday", "June 22")
 */
export const formatTimeAgo = (dateInput: string | Date | null | undefined): string => {
  if (!dateInput) return '';
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  // If the log is slightly in the future (due to system clock drift)
  if (seconds < 5) return 'just now';
  
  if (seconds < 60) return `${seconds}s ago`;
  
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days === 1) return 'yesterday';
  if (days < 7) return `${days}d ago`;

  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

/**
 * Formats a date into a full display (e.g., "June 22, 2026")
 */
export const formatFullDate = (dateInput: string | Date | null | undefined): string => {
  if (!dateInput) return '';
  const date = typeof dateInput === 'string' ? new Date(dateInput) : dateInput;
  return date.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
};

/**
 * Formats a date into YYYY-MM-DD for date selectors
 */
export const toISODateString = (date: Date): string => {
  return date.toLocaleDateString('en-CA'); // YYYY-MM-DD
};
