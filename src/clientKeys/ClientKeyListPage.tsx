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

/** The environment's client keys: who they're for, where they work, and whether they're revoked. */
export function ClientKeyListPage(): ReactNode {
  const { project, env } = useEnvironmentParams();
  const keys = useClientKeys(project, env);
  const revoke = useRevokeClientKey(project, env);
  const [creating, setCreating] = useState(false);
  return (
    <section>
      <div className="page-heading">
        <h1>Client keys</h1>
        <button type="button" className="primary" onClick={() => { setCreating(true); }}>New client key</button>
      </div>
      <ApiErrorBanner error={revoke.error ?? keys.error} />
      {keys.data === undefined
        ? <p className="page-status">{keys.isError ? '' : 'Loading client keys…'}</p>
        : (
          <table className="data-table" aria-label="Client keys">
            <thead><tr><th>Name</th><th>Key</th><th>Allowed origins</th><th>Created</th><th>Status</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
            <tbody>
              {keys.data.items.map((key) => (
                <tr key={key.id}>
                  <td>{key.name}</td>
                  <td><code>{`${key.keyPrefix}…`}</code></td>
                  <td>{key.allowedOrigins.map((origin) => <div key={origin}>{origin}</div>)}</td>
                  <td>{formatUtc(key.createdAt)}</td>
                  <td>{key.revokedAt == null ? 'Active' : `Revoked ${formatUtc(key.revokedAt)}`}</td>
                  <td>{key.revokedAt == null && <RevokeClientKeyButton name={key.name} disabled={revoke.isPending} onRevoke={() => { revoke.mutate(key.id); }} />}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      {keys.data?.items.length === 0 && <p className="page-status">No client keys yet.</p>}
      {creating && <CreateClientKeyDialog project={project} env={env} onClose={() => { setCreating(false); }} />}
    </section>
  );
}
