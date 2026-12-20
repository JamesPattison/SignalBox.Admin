import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useParams } from 'react-router';
import { ApiErrorBanner } from '../../components/ApiErrorBanner';
import { useEnvironmentParams } from '../useEnvironmentParams';
import { useFlag } from '../useFlag';
import { ScheduleCard } from '../../schedule/ScheduleCard';
import { UsageCard } from '../../usage/UsageCard';
import { FlagEditor } from './FlagEditor';
import './FlagEditorPage.css';

/**
 * A flag's page in one environment. The editor takes a snapshot of the flag when it mounts and keeps it, so a
 * background refetch never replaces what the admin is editing; it remounts only after a save or a "Reload latest".
 * The first snapshot waits for a fetch made after the page mounted, because a cached copy can be stale.
 */
export function FlagEditorPage(): ReactNode {
  const { company, product, env } = useEnvironmentParams();
  const { flagKey = '' } = useParams();
  const flag = useFlag(product, env, flagKey);
  const [generation, setGeneration] = useState(0);
  const [justSaved, setJustSaved] = useState(false);
  const back = <Link to={`/c/${company}/p/${product}/e/${env}/flags`} className="back-link">Back to flags</Link>;
  if (flag.data === undefined || !flag.isFetchedAfterMount) {
    return (
      <section>
        {back}
        <ApiErrorBanner error={flag.error} />
        {(flag.isPending || flag.isFetching) && <p className="page-status">Loading flag…</p>}
      </section>
    );
  }

  return (
    <section>
      {back}
      <FlagEditor
        key={generation}
        flag={flag.data}
        justSaved={justSaved}
        onSaved={() => { setJustSaved(true); setGeneration((value) => value + 1); }}
        onReload={async () => { await flag.refetch(); setJustSaved(false); setGeneration((value) => value + 1); }}
      />
      <ScheduleCard product={product} env={env} flag={flag.data} />
      <UsageCard product={product} env={env} flag={flag.data} />
    </section>
  );
}
