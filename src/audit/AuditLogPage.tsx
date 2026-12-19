import { useState } from 'react';
import type { ReactNode } from 'react';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { Pager } from '../components/Pager';
import { useEnvironmentParams } from '../flags/useEnvironmentParams';
import '../flags/FlagListPage.css';
import './AuditLogPage.css';
import { AuditRow } from './AuditRow';
import { AuditPageSize, useAuditLog } from './useAuditLog';

/** Who changed what in the environment, newest first, with each change's before and after. */
export function AuditLogPage(): ReactNode {
  const { project, env } = useEnvironmentParams();
  const [page, setPage] = useState(1);
  const log = useAuditLog(project, env, page);
  return (
    <section>
      <div className="page-heading"><h1>Audit log</h1></div>
      <ApiErrorBanner error={log.error} />
      {log.data === undefined
        ? <p className="page-status">{log.isError ? '' : 'Loading the audit log…'}</p>
        : (
          <>
            <table className="data-table" aria-label="Audit log">
              <thead><tr><th>Time</th><th>Actor</th><th>Event</th><th>Entity</th><th>Description</th><th><span className="visually-hidden">Changes</span></th></tr></thead>
              <tbody>{log.data.items.map((event) => <AuditRow key={event.id} event={event} />)}</tbody>
            </table>
            {log.data.items.length === 0 && <p className="page-status">No changes recorded in this environment yet.</p>}
            <Pager page={page} pageSize={AuditPageSize} totalCount={log.data.totalCount} onPage={setPage} />
          </>
        )}
    </section>
  );
}
