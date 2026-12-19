import { ApiRequestError } from './ApiRequestError';
import { problemFrom } from './problemFrom';

/** The shape of an openapi-fetch result. */
interface FetchResult<T> {
  data?: T;
  error?: unknown;
  response: Response;
}

/** The data of a successful call; throws an `ApiRequestError` for an error response. */
export function unwrap<T>(result: FetchResult<T>): T {
  if (!result.response.ok || result.error !== undefined) {
    throw new ApiRequestError(problemFrom(result.error, result.response.status));
  }

  return result.data as T;
}
