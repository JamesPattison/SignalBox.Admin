import type { ReactNode } from 'react';

/** Whether browsers (client keys) can evaluate the flag. */
export function ClientSideToggle({ checked, onChange }: { checked: boolean; onChange: (checked: boolean) => void }): ReactNode {
  return (
    <label className="editor-field editor-checkbox">
      <input type="checkbox" checked={checked} onChange={(event) => { onChange(event.target.checked); }} />
      <span>Available to browsers (client-side keys)</span>
    </label>
  );
}
