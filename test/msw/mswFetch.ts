import { getResponse, RequestHandler } from 'msw';
import { server } from './server';

/**
 * A fetch answered by the MSW server's current handlers. happy-dom installs its own `fetch`, which MSW's Node
 * interceptors don't see, so the app's client is given this one instead. An unhandled request fails the test, and
 * `HttpResponse.error()` rejects with a TypeError, as a real network failure does.
 */
export async function mswFetch(request: Request): Promise<Response> {
  const handlers = server.listHandlers().filter((handler): handler is RequestHandler => handler instanceof RequestHandler);
  const response = await getResponse(handlers, request);
  if (response === undefined) {
    throw new Error(`No MSW handler for ${request.method} ${request.url}`);
  }

  if (response.type === 'error') {
    throw new TypeError('Failed to fetch');
  }

  return response;
}
