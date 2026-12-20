import { useState } from 'react';
import type { ReactNode } from 'react';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { formatUtc } from '../components/formatUtc';
import { useEnvironmentParams } from '../flags/useEnvironmentParams';
import '../flags/FlagListPage.css';
import './ClientKeys.css';
import { CreateClientKeyDialog } from './CreateClientKeyDialog';
import { RevokeClientKeyButton } from './RevokeClientKeyButton';
import { useClientKeys } from './useClientKeys';
import { useRevokeClientKey } from './useRevokeClientKey';
import { Can } from '../access/Can';

/** The environment's keys, browser and server: who they're for, where they work, and whether they're revoked. */
export function ClientKeyListPage(): ReactNode {
  return (
    <Can capability="keys.manage" fallback={<section><h1>Keys</h1><p className="page-status">You don&apos;t have permission to manage keys here.</p></section>}>
      <ClientKeys />
    </Can>
  );
}

/** The keys table, create dialog and revoke buttons. */
function ClientKeys(): ReactNode {
  const { product, env } = useEnvironmentParams();
  const keys = useClientKeys(product, env);
  const revoke = useRevokeClientKey(product, env);
  const [creating, setCreating] = useState(false);
  return (
    <section>
      <div className="page-heading">
        <h1>Keys</h1>
        <button type="button" className="primary" onClick={() => { setCreating(true); }}>New key</button>
      </div>
      <ApiErrorBanner error={revoke.error ?? keys.error} />
      {keys.data === undefined
        ? <p className="page-status">{keys.isError ? '' : 'Loading keys…'}</p>
        : (
          <table className="data-table" aria-label="Keys">
            <thead><tr><th>Name</th><th>Kind</th><th>Key</th><th>Allowed origins</th><th>Created</th><th>Status</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
            <tbody>
              {keys.data.items.map((key) => (
                <tr key={key.id}>
                  <td>{key.name}</td>
                  <td>{key.kind === 'server' ? 'Server' : 'Browser'}</td>
                  <td><code>{`${key.keyPrefix}…`}</code></td>
                  <td>{key.kind === 'server' ? 'None: server keys work only outside browsers' : key.allowedOrigins.map((origin) => <div key={origin}>{origin}</div>)}</td>
                  <td>{formatUtc(key.createdAt)}</td>
                  <td>{key.revokedAt == null ? 'Active' : `Revoked ${formatUtc(key.revokedAt)}`}</td>
                  <td>{key.revokedAt == null && <RevokeClientKeyButton name={key.name} disabled={revoke.isPending} onRevoke={() => { revoke.mutate(key.id); }} />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      {keys.data?.items.length === 0 && <p className="page-status">No keys yet.</p>}
      {creating && <CreateClientKeyDialog product={product} env={env} onClose={() => { setCreating(false); }} />}
    </section>
  );
}
