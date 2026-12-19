import type { ReactNode } from 'react';
import './Usage.css';

/** A badge for a flag worth a look: unused for 7 days (amber), or serving one value (blue). Nothing otherwise. */
export function UsageBadge({ status }: { status: string }): ReactNode {
  if (status === 'unused') {
    return <span className="usage-badge usage-badge-unused">Unused 7+ days</span>;
  }

  if (status === 'oneValue') {
    return <span className="usage-badge usage-badge-one-value">Serving one value</span>;
  }

  return null;
}
