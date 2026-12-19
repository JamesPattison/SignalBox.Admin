import type { ReactNode } from 'react';
import { formatLocalTime, formatShortLocalTime } from './formatLocalTime';
import './Schedule.css';

/** A clock badge with the time of a flag's next scheduled change: "Next: 14:00" today, else "Next: 12-20 14:00". */
export function NextChangeBadge({ runAt }: { runAt: string }): ReactNode {
  return <span className="next-change-badge" title={`Next scheduled change: ${formatLocalTime(runAt)}`}>Next: {formatShortLocalTime(runAt)}</span>;
}
