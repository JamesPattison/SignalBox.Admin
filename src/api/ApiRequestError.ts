import type { ApiError } from './ApiError';

/** Thrown by `unwrap` for an error response; carries the parsed `ApiError`. */
export class ApiRequestError extends Error {
  constructor(readonly apiError: ApiError) {
    super(apiError.kind === 'problem' ? `${String(apiError.status)} ${apiError.title}` : 'Network error');
    this.name = 'ApiRequestError';
  }
}
