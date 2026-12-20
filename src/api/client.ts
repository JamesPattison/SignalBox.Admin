import createClient from 'openapi-fetch';
import type { Client, Middleware } from 'openapi-fetch';
import { CsrfHeader, getCsrfToken, setCsrfToken } from '../auth/csrf';
import { redirectToSignIn } from '../auth/redirectToSignIn';
import type { paths } from './schema';

/** The typed Signalbox API client. */
export type SignalboxClient = Client<paths>;

/** The fetch the client calls; tests pass one that answers from MSW handlers. */
export type ClientFetch = (request: Request) => Promise<Response>;

/** Methods that change something, so they carry the CSRF token. */
const Writes = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

/**
 * Adds the CSRF token to writes, keeps the token `/auth/me` returns, and sends a signed-out person (401) to sign-in.
 */
export const sessionMiddleware: Middleware = {
  onRequest({ request }) {
    const token = getCsrfToken();
    if (Writes.has(request.method) && token !== null) {
      request.headers.set(CsrfHeader, token);
    }

    return request;
  },
  onResponse({ response }) {
    const token = response.headers.get(CsrfHeader);
    if (token !== null) {
      setCsrfToken(token);
    }

    if (response.status === 401) {
      redirectToSignIn();
    }

    return response;
  },
};

/** Creates the typed client for the API at `baseUrl` (`''` for the same origin). The global `fetch` is looked up per call unless one is given. */
export function createSignalboxClient(baseUrl: string, fetchFn?: ClientFetch): SignalboxClient {
  const client = createClient<paths>({
    baseUrl,
    credentials: 'same-origin',
    fetch: fetchFn ?? ((request) => globalThis.fetch(request)),
  });
  client.use(sessionMiddleware);
  return client;
}
