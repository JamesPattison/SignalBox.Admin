import type { ReactNode } from 'react';
import { collapseUnchanged } from './collapseUnchanged';
import { jsonDiff } from './jsonDiff';

/** The visible sign of each line kind, so a change never relies on colour alone. */
const Signs = { same: ' ', added: '+', removed: '-' } as const;

/** An entry's before and after as a line diff, unchanged runs folded. */
export function AuditDiff({ label, before, after }: { label: string; before: unknown; after: unknown }): ReactNode {
  const lines = collapseUnchanged(jsonDiff(before, after));
  if (lines.every((line) => line.kind === 'same' || line.kind === 'fold')) {
    return <p className="page-status">No changes in the recorded document.</p>;
  }

  return (
    <ul className="audit-diff" aria-label={label}>
      {lines.map((line, index) => (
        // Lines repeat; the position is the identity.
        <li key={index} className={`diff-${line.kind}`}>
          {line.kind === 'fold' ? `… ${String(line.count)} unchanged line${line.count === 1 ? '' : 's'}` : `${Signs[line.kind]}${line.text}`}
        </li>
      ))}
    </ul>
  );
}
