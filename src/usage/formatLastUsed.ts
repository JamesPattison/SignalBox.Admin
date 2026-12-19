const Minute = 60_000;
const Hour = 60 * Minute;
const Day = 24 * Hour;

/** A last-read time as the flag list shows it: "Never", "Just now", "2 min ago", "3 h ago", "3 days ago". */
export function formatLastUsed(time: string | null | undefined, now: Date = new Date()): string {
  if (time === null || time === undefined) {
    return 'Never';
  }

  const elapsed = now.getTime() - new Date(time).getTime();
  if (elapsed < Minute) {
    return 'Just now';
  }

  if (elapsed < Hour) {
    return `${String(Math.floor(elapsed / Minute))} min ago`;
  }

  if (elapsed < Day) {
    return `${String(Math.floor(elapsed / Hour))} h ago`;
  }

  const days = Math.floor(elapsed / Day);
  return days === 1 ? '1 day ago' : `${String(days)} days ago`;
}
