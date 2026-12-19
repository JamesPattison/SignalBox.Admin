import { ApiRequestError } from '../api/ApiRequestError';

/** The environment name a 428 "Confirm the environment" answer asks about, or null for any other error. */
export function confirmationAsked(error: unknown): string | null {
  if (!(error instanceof ApiRequestError) || error.apiError.kind !== 'problem' || error.apiError.status !== 428) {
    return null;
  }

  return error.apiError.environmentName ?? null;
}
