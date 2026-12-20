import { useState } from 'react';
import type { ReactNode } from 'react';
import type { components } from '../api/schema';
import { AuditDiff } from './AuditDiff';

/** An event name in words: FlagConfigUpdated becomes "Flag config updated". */
function eventLabel(event: string): string {
  const words = event.replace(/([a-z0-9])([A-Z])/g, '$1 $2').toLowerCase();
  return words.charAt(0).toUpperCase() + words.slice(1);
}

/** One audit entry, and its before/after diff when expanded. */
export function AuditRow({ event }: { event: components['schemas']['AuditEventResponse'] }): ReactNode {
  const [open, setOpen] = useState(false);
  const hasDocument = event.before != null || event.after != null;
  return (
    <>
      <tr>
        <td><time dateTime={event.occurredAt} title={event.occurredAt}>{new Date(event.occurredAt).toLocaleString()}</time></td>
        <td>{event.actor}{event.actorIsStaff && <span className="staff-mark">Staff</span>}</td>
        <td>{eventLabel(event.event)}</td>
        <td><code>{event.entityKey}</code></td>
        <td>{event.description}</td>
        <td>
          {hasDocument && (
            <button type="button" aria-expanded={open} onClick={() => { setOpen(!open); }}>{open ? 'Hide changes' : 'Show changes'}</button>
          )}
        </td>
      </tr>
      {open && (
        <tr className="audit-diff-row">
          <td colSpan={6}><AuditDiff label={`Changes to ${event.entityKey}`} before={event.before} after={event.after} /></td>
        </tr>
      )}
    </>
  );
}
