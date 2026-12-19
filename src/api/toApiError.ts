import type { ApiError } from './ApiError';
import { ApiRequestError } from './ApiRequestError';

/** Any error thrown by an API call, as an `ApiError`. A fetch that never got an answer throws a TypeError. */
export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiRequestError) {
    return error.apiError;
  }

  if (error instanceof TypeError) {
    return { kind: 'network' };
  }

  return { kind: 'problem', status: 0, title: 'Unexpected error' };
}
