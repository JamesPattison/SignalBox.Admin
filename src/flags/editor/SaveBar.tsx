import type { ReactNode } from 'react';

/** What the save bar shows and does. */
interface SaveBarProps {
  dirty: boolean;
  /** Whether the draft can be sent: every rollout adds up and every value parses. */
  valid: boolean;
  saving: boolean;
  /** Whether this draft was just loaded from a save. */
  justSaved: boolean;
  onSave: () => void;
  onDiscard: () => void;
  /** Set when the person may not save here: both buttons are disabled and this is shown. */
  readOnlyMessage?: string;
}

function statusText({ dirty, valid, saving, justSaved, readOnlyMessage }: SaveBarProps): string {
  if (readOnlyMessage !== undefined) {
    return readOnlyMessage;
  }

  if (saving) {
    return 'Saving…';
  }

  if (dirty) {
    return valid ? 'Unsaved changes.' : 'Unsaved changes. Fix the marked fields to save.';
  }

  return justSaved ? 'Saved.' : '';
}

/** Save and Discard, with what state the draft is in. */
export function SaveBar(props: SaveBarProps): ReactNode {
  const { dirty, valid, saving, onSave, onDiscard, readOnlyMessage } = props;
  const readOnly = readOnlyMessage !== undefined;
  return (
    <div className="save-bar">
      <button type="button" className="primary" disabled={readOnly || !dirty || !valid || saving} onClick={onSave}>Save</button>
      <button type="button" disabled={readOnly || !dirty || saving} onClick={onDiscard}>Discard changes</button>
      <p role="status" aria-label="Save status">{statusText(props)}</p>
    </div>
  );
}
