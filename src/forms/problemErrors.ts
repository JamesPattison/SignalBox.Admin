import { toApiError } from '../api/toApiError';

/** The field errors of a failed call when it was a `400`; otherwise none. */
export function problemErrors(error: unknown): Record<string, string[]> | undefined {
  if (error === null || error === undefined) {
    return undefined;
  }

  const apiError = toApiError(error);
  return apiError.kind === 'problem' && apiError.status === 400 ? apiError.errors : undefined;
}
