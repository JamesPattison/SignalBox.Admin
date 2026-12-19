import type { ReactNode } from 'react';
import { describeApiError } from '../api/describeApiError';
import { toApiError } from '../api/toApiError';
import { useApi } from '../api/useApi';
import './ApiErrorBanner.css';

/** An alert describing an API error; renders nothing when there is none. */
export function ApiErrorBanner({ error, children }: { error: unknown; children?: ReactNode }): ReactNode {
  const { baseUrl } = useApi();
  if (error === null || error === undefined) {
    return null;
  }

  return (
    <div className="api-error" role="alert">
      <p>{describeApiError(toApiError(error), baseUrl)}</p>
      {children}
    </div>
  );
}
