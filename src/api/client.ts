import createClient from 'openapi-fetch';
import type { Client } from 'openapi-fetch';
import type { paths } from './schema';

/** The typed Signalbox API client. */
export type SignalboxClient = Client<paths>;

/** The fetch the client calls; tests pass one that answers from MSW handlers. */
export type ClientFetch = (request: Request) => Promise<Response>;

/** Creates the typed client for the API at `baseUrl`. The global `fetch` is looked up per call unless one is given. */
export function createSignalboxClient(baseUrl: string, fetchFn?: ClientFetch): SignalboxClient {
  return createClient<paths>({ baseUrl, fetch: fetchFn ?? ((request) => globalThis.fetch(request)) });
}
