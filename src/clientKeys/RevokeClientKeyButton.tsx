import type { ReactNode } from 'react';

/** Revoke, after a confirmation that says what stops working. */
export function RevokeClientKeyButton({ name, disabled, onRevoke }: { name: string; disabled: boolean; onRevoke: () => void }): ReactNode {
  return (
    <button
      type="button"
      aria-label={`Revoke ${name}`}
      disabled={disabled}
      onClick={() => { if (window.confirm(`Revoke "${name}"? Browsers using it stop getting flags at once. This can't be undone.`)) { onRevoke(); } }}
    >
      Revoke
    </button>
  );
}
