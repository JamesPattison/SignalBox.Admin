import type { ReactNode } from 'react';
import type { CreateEnvironmentRequest } from './productWrites';

/** What the rows show; `single` edits exactly one row, with no add or remove. */
interface EnvironmentRowsProps {
  rows: CreateEnvironmentRequest[];
  onChange: (rows: CreateEnvironmentRequest[]) => void;
  single?: boolean;
}

/** Editable environment rows: key, name and whether writes need confirming. */
export function EnvironmentRows({ rows, onChange, single = false }: EnvironmentRowsProps): ReactNode {
  const update = (index: number, patch: Partial<CreateEnvironmentRequest>): void => {
    onChange(rows.map((row, at) => (at === index ? { ...row, ...patch } : row)));
  };

  return (
    <fieldset className="environment-rows">
      <legend>Environments</legend>
      {rows.map((row, index) => (
        <div key={index} className="environment-row">
          <label>Key <input value={row.key} onChange={(event) => { update(index, { key: event.target.value }); }} aria-label={`Environment ${String(index + 1)} key`} /></label>
          <label>Name <input value={row.name} onChange={(event) => { update(index, { name: event.target.value }); }} aria-label={`Environment ${String(index + 1)} name`} /></label>
          <label>
            <input type="checkbox" checked={row.requiresConfirmation} onChange={(event) => { update(index, { requiresConfirmation: event.target.checked }); }} />
            Confirm writes
          </label>
          {!single && rows.length > 1 && <button type="button" onClick={() => { onChange(rows.filter((_, at) => at !== index)); }}>Remove</button>}
        </div>
      ))}
      {!single && <button type="button" onClick={() => { onChange([...rows, { key: '', name: '', requiresConfirmation: false }]); }}>Add environment</button>}
    </fieldset>
  );
}
