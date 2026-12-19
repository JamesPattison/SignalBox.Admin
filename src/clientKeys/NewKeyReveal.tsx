import { useState } from 'react';
import type { ReactNode } from 'react';
import { Dialog } from '../components/Dialog';
import type { KeyKind } from './KeyKindPicker';

/**
 * Shows a newly created key once: read-only, with Copy and a warning. Closing without copying asks first, because the
 * key can't be shown again. The key lives only in the parent's state and is dropped when this closes.
 */
export function NewKeyReveal({ clientKey, kind = 'client', onClose }: { clientKey: string; kind?: KeyKind; onClose: () => void }): ReactNode {
  const [copied, setCopied] = useState(false);
  const [copyFailed, setCopyFailed] = useState(false);
  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(clientKey);
      setCopied(true);
    } catch {
      setCopyFailed(true);
    }
  };
  const close = (): void => {
    if (copied || window.confirm('You haven\'t copied the key, and it can\'t be shown again. Close anyway?')) {
      onClose();
    }
  };
  return (
    <Dialog title="Your new key" onClose={close}>
      <p className="key-warning">This is the only time the key is shown.</p>
      <p className="page-status">{kind === 'server'
        ? 'Put it in the service\'s secret configuration (user secrets, an environment variable or a vault), never in source control or a browser app.'
        : 'Put it in the browser app\'s configuration. It is public in the browser, but it only works from the allowed origins.'}</p>
      <div className="key-reveal">
        <input type="text" readOnly aria-label="Client key" value={clientKey} onFocus={(event) => { event.target.select(); }} autoComplete="off" spellCheck={false} />
        <button type="button" onClick={() => { void copy(); }}>{copied ? 'Copied' : 'Copy'}</button>
      </div>
      {copyFailed && <p className="field-messages">Couldn&apos;t copy. Select the key and copy it yourself.</p>}
      <div className="dialog-actions">
        <button type="button" className="primary" onClick={close}>Done</button>
      </div>
    </Dialog>
  );
}
