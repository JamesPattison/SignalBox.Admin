import { useState } from 'react';
import type { ReactNode } from 'react';
import { Dialog } from '../components/Dialog';
import { TextField } from '../components/TextField';
import { namesMatch } from './namesMatch';

/** What the confirmation shows and does. */
interface ConfirmEnvironmentDialogProps {
  /** The environment's display name, such as Production. */
  environmentName: string;
  onConfirm: () => void;
  /** Called on Cancel or Escape: nothing is saved and the edits stay. */
  onCancel: () => void;
}

/** Asks the person to type the environment's name before a change to a protected environment is sent. */
export function ConfirmEnvironmentDialog({ environmentName, onConfirm, onCancel }: ConfirmEnvironmentDialogProps): ReactNode {
  const [typed, setTyped] = useState('');
  const confirmed = namesMatch(typed, environmentName);
  return (
    <Dialog title="Confirm the environment" onClose={onCancel}>
      <p>You&apos;re changing <strong>{environmentName}</strong>. Type {environmentName} to confirm.</p>
      <TextField label="Environment name" value={typed} onChange={setTyped} />
      <div className="dialog-actions">
        <button type="button" className="danger" disabled={!confirmed} onClick={onConfirm}>Save to {environmentName}</button>
        <button type="button" onClick={onCancel}>Cancel</button>
      </div>
    </Dialog>
  );
}
