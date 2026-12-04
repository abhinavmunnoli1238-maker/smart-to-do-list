/**
 * Formats an ISO timestamp into a concise, scannable date/time string
 * for task metadata (e.g., "Dec 4, 2:15 PM").
 */
export function formatTaskTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) {
    return '';
  }

  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

/**
 * Formats today's date for the dashboard header (e.g., "Friday, Dec 4").
 */
export function formatTodayLabel(): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  }).format(new Date());
}
