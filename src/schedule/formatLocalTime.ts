function pad(value: number): string {
  return String(value).padStart(2, '0');
}

/** A time as the viewer's local `yyyy-MM-dd HH:mm`, for schedules, which are about when something happens here. */
export function formatLocalTime(time: Date | string): string {
  const date = typeof time === 'string' ? new Date(time) : time;
  return `${String(date.getFullYear())}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** A time as a `datetime-local` input value in the viewer's time zone. */
export function toLocalInputValue(time: Date): string {
  return formatLocalTime(time).replace(' ', 'T');
}

/** Local `HH:mm` when `time` is today, else local `MM-dd HH:mm`. */
export function formatShortLocalTime(time: string, now: Date = new Date()): string {
  const date = new Date(time);
  const full = formatLocalTime(date);
  return date.toDateString() === now.toDateString() ? full.slice(11) : full.slice(5);
}
