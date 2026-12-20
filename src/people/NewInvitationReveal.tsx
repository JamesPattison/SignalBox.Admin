import { useState } from 'react';
import type { ReactNode } from 'react';
import { Dialog } from '../components/Dialog';

/** Shows a new invitation's link once, with Copy. The link holds the only copy of the token. */
export function NewInvitationReveal({ email, link, onClose }: { email: string; link: string; onClose: () => void }): ReactNode {
  const url = window.location.origin + link;
  const [copied, setCopied] = useState(false);
  const copy = async (): Promise<void> => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Dialog title={`Invitation for ${email}`} onClose={onClose}>
      <p className="key-warning">This link is shown only once.</p>
      <p className="page-status">Send it to {email}. They sign in with that email and accept within 7 days.</p>
      <div className="key-reveal">
        <input type="text" readOnly aria-label="Invitation link" value={url} onFocus={(event) => { event.target.select(); }} autoComplete="off" spellCheck={false} />
        <button type="button" onClick={() => { void copy(); }}>{copied ? 'Copied' : 'Copy'}</button>
      </div>
      <div className="dialog-actions">
        <button type="button" className="primary" onClick={onClose}>Done</button>
      </div>
    </Dialog>
  );
}
