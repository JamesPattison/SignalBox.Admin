import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { ApiErrorBanner } from '../../components/ApiErrorBanner';
import { useEnvironmentParams } from '../useEnvironmentParams';
import { useFlag } from '../useFlag';
import { DefinitionEditor } from './DefinitionEditor';

/** A flag's definition, shared by every environment: loads the flag fresh, then edits a snapshot of it. */
export function DefinitionPage(): ReactNode {
  const { company, product, env } = useEnvironmentParams();
  const { flagKey = '' } = useParams();
  const flag = useFlag(product, env, flagKey);
  const navigate = useNavigate();
  const [generation, setGeneration] = useState(0);
  const flagPath = `/c/${company}/p/${product}/e/${env}/flags/${flagKey}`;
  return (
    <section>
      <Link to={flagPath} className="back-link">Back to the flag</Link>
      {flag.data === undefined || !flag.isFetchedAfterMount
        ? <><ApiErrorBanner error={flag.error} />{(flag.isPending || flag.isFetching) && <p className="page-status">Loading flag…</p>}</>
        : (
          <DefinitionEditor
            key={generation}
            flag={flag.data}
            onSaved={() => { void navigate(flagPath); }}
            onCancel={() => { void navigate(flagPath); }}
            onReload={async () => { await flag.refetch(); setGeneration((value) => value + 1); }}
          />
        )}
    </section>
  );
}
