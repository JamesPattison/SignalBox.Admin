/** A `datetime-local` value (the viewer's local time) as a UTC ISO string ending in Z; null when blank or invalid. */
export function toUtcIso(local: string): string | null {
  if (local.trim() === '') {
    return null;
  }

  const time = new Date(local);
  return Number.isNaN(time.getTime()) ? null : time.toISOString();
}
