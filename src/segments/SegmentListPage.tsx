import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { useEnvironmentParams } from '../flags/useEnvironmentParams';
import '../flags/FlagListPage.css';
import { CreateSegmentDialog } from './CreateSegmentDialog';
import { useSegmentList } from './useSegmentList';
import { Can } from '../access/Can';

/** The environment's segments, with how many keys and rules each has. */
export function SegmentListPage(): ReactNode {
  const { company, product, env } = useEnvironmentParams();
  const segments = useSegmentList(product, env);
  const [creating, setCreating] = useState(false);
  return (
    <section>
      <div className="page-heading">
        <h1>Segments</h1>
        <Can capability="flags.write"><button type="button" className="primary" onClick={() => { setCreating(true); }}>New segment</button></Can>
      </div>
      <ApiErrorBanner error={segments.error} />
      {segments.data === undefined
        ? <p className="page-status">{segments.isError ? '' : 'Loading segments…'}</p>
        : (
          <table className="data-table" aria-label="Segments">
            <thead><tr><th>Key</th><th>Name</th><th>Included</th><th>Excluded</th><th>Rules</th></tr></thead>
            <tbody>
              {segments.data.items.map((segment) => (
                <tr key={segment.key}>
                  <td><Link to={`/c/${company}/p/${product}/e/${env}/segments/${segment.key}`}>{segment.key}</Link></td>
                  <td>{segment.name}</td>
                  <td>{segment.definition.included.length}</td>
                  <td>{segment.definition.excluded.length}</td>
                  <td>{segment.definition.rules.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      {segments.data?.items.length === 0 && <p className="page-status">No segments yet.</p>}
      {creating && <CreateSegmentDialog product={product} env={env} onClose={() => { setCreating(false); }} />}
    </section>
  );
}
