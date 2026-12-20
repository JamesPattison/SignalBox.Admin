import { useId } from 'react';
import type { ReactNode } from 'react';
import type { components } from '../api/schema';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { formatLastUsed } from './formatLastUsed';
import { UsageBadge } from './UsageBadge';
import { UsageChart } from './UsageChart';
import { usageSentence } from './usageSentence';
import { useFlagUsage } from './useFlagUsage';

interface UsageCardProps {
  product: string;
  env: string;
  /** The flag, for its key and variation names. */
  flag: components['schemas']['FlagResponse'];
}

/** The flag page's Usage card: last read, 7 days of reads per variation, and what the status means. */
export function UsageCard({ product, env, flag }: UsageCardProps): ReactNode {
  const headingId = useId();
  const usage = useFlagUsage(product, env, flag.key);
  return (
    <section className="editor-section usage-card" aria-labelledby={headingId}>
      <h2 id={headingId}>Usage</h2>
      <ApiErrorBanner error={usage.error} />
      {usage.data !== undefined && (
        <>
          <p className="usage-last">
            Last read: <strong>{formatLastUsed(usage.data.lastUsedAt)}</strong> <UsageBadge status={usage.data.status} />
          </p>
          <UsageChart days={usage.data.days} variations={flag.variations} />
          <p>{usageSentence(usage.data, flag.variations)}</p>
        </>
      )}
    </section>
  );
}
