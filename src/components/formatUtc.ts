/** An API time (always UTC, ending in Z) as `yyyy-MM-dd HH:mm UTC`, the same for every viewer. */
export function formatUtc(time: string): string {
  return `${time.slice(0, 16).replace('T', ' ')} UTC`;
}
