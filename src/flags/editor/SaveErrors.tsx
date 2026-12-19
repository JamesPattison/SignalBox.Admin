import type { ReactNode } from 'react';
import { toApiError } from '../../api/toApiError';
import { ApiErrorBanner } from '../../components/ApiErrorBanner';

/** What the save error banner shows and does. */
interface SaveErrorsProps {
  /** The save's error, if it failed. */
  error: unknown;
  /** Field messages no field shows, listed so none is dropped. */
  unclaimed: string[];
  /** Reloads the latest version, offered after a 409. */
  onReload: () => void;
}

/** Why the save failed: a conflict offers "Reload latest"; a 400 lists the messages no field shows. */
export function SaveErrors({ error, unclaimed, onReload }: SaveErrorsProps): ReactNode {
  if (error === null || error === undefined) {
    return null;
  }

  const apiError = toApiError(error);
  const conflict = apiError.kind === 'problem' && apiError.status === 409;
  return (
    <ApiErrorBanner error={error}>
      {unclaimed.length > 0 && <ul>{unclaimed.map((message) => <li key={message}>{message}</li>)}</ul>}
      {conflict && <button type="button" onClick={onReload}>Reload latest</button>}
    </ApiErrorBanner>
  );
}
