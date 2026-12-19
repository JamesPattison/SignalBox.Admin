import type { ReactNode } from 'react';
import { describeApiError } from '../api/describeApiError';
import { toApiError } from '../api/toApiError';
import { useApi } from '../api/useApi';
import { ConfirmationCancelledError } from '../confirmation/ConfirmationCancelledError';
import './ApiErrorBanner.css';

/** An alert describing an API error; renders nothing when there is none or the person cancelled a confirmation. */
export function ApiErrorBanner({ error, children }: { error: unknown; children?: ReactNode }): ReactNode {
  const { baseUrl } = useApi();
  if (error === null || error === undefined || error instanceof ConfirmationCancelledError) {
    return null;
  }

  return (
    <div className="api-error" role="alert">
      <p>{describeApiError(toApiError(error), baseUrl)}</p>
      {children}
    </div>
  );
}
