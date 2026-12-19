import type { ReactNode } from 'react';
import './Pager.css';

/** Previous/next controls with "Page x of y"; hidden when everything fits on one page. */
export function Pager({ page, pageSize, totalCount, onPage }: { page: number; pageSize: number; totalCount: number; onPage: (page: number) => void }): ReactNode {
  const pages = Math.max(1, Math.ceil(totalCount / pageSize));
  if (pages === 1) {
    return null;
  }

  return (
    <div className="pager">
      <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => { onPage(page - 1); }}>‹ Previous</button>
      <span>Page {page} of {pages}</span>
      <button type="button" aria-label="Next page" disabled={page >= pages} onClick={() => { onPage(page + 1); }}>Next ›</button>
    </div>
  );
}
