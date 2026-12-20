import type { ApiError } from './ApiError';

/** Reads a ProblemDetails body (or anything else) into a problem `ApiError` for this status. */
export function problemFrom(body: unknown, status: number): ApiError {
  const problem = typeof body === 'object' && body !== null ? (body as Record<string, unknown>) : {};
  const title = typeof problem['title'] === 'string' ? problem['title'] : `Error ${String(status)}`;
  return {
    kind: 'problem',
    status,
    title,
    ...(typeof problem['detail'] === 'string' ? { detail: problem['detail'] } : {}),
    ...(isErrorMap(problem['errors']) ? { errors: problem['errors'] } : {}),
    ...(typeof problem['environmentName'] === 'string' ? { environmentName: problem['environmentName'] } : {}),
    ...(typeof problem['code'] === 'string' ? { code: problem['code'] } : {}),
    ...(typeof problem['capability'] === 'string' ? { capability: problem['capability'] } : {}),
  };
}

function isErrorMap(value: unknown): value is Record<string, string[]> {
  return typeof value === 'object' && value !== null
    && Object.values(value).every((messages) => Array.isArray(messages) && messages.every((message) => typeof message === 'string'));
}
