import { useState } from 'react';
import type { ReactNode } from 'react';
import { Can } from '../access/Can';
import { AuditRow } from '../audit/AuditRow';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { Pager } from '../components/Pager';
import { ActivityPageSize, useCompanyAudit } from './useCompanyAudit';

function ActivityTable(): ReactNode {
  const [page, setPage] = useState(1);
  const audit = useCompanyAudit(page);
  if (audit.data === undefined) {
    return audit.isError ? <ApiErrorBanner error={audit.error} /> : <p className="page-status">Loading activity…</p>;
  }

  return (
    <>
      <table className="data-table" aria-label="Activity">
        <thead><tr><th>When</th><th>Who</th><th>What</th><th>Item</th><th>Description</th><th><span className="visually-hidden">Changes</span></th></tr></thead>
        <tbody>{audit.data.items.map((event) => <AuditRow key={event.id} event={event} />)}</tbody>
      </table>
      <Pager page={page} pageSize={ActivityPageSize} totalCount={audit.data.totalCount} onPage={setPage} />
    </>
  );
}

/** Everything that happened in the company, for people who can read its audit log company-wide. */
export function ActivityPage(): ReactNode {
  return (
    <main className="shell-main">
      <h1>Activity</h1>
      <Can capability="audit.read" fallback={<p className="page-status">You don&apos;t have permission to read the company&apos;s activity.</p>}>
        <ActivityTable />
      </Can>
    </main>
  );
}
