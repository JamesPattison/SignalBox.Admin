import { useMemo } from 'react';
import type { ReactNode } from 'react';
import { ApiContext } from './ApiContext';
import { createSignalboxClient } from './client';
import type { ClientFetch } from './client';

/** What `ApiProvider` needs: the API's URL and, optionally, the fetch to use. */
interface ApiProviderProps {
  /** The API's base URL. */
  baseUrl: string;
  /** The fetch to call; the global one by default. */
  fetch?: ClientFetch;
  /** The app. */
  children: ReactNode;
}

/** Makes one typed API client for `baseUrl` available to every component below. */
export function ApiProvider({ baseUrl, fetch, children }: ApiProviderProps): ReactNode {
  const value = useMemo(() => ({ client: createSignalboxClient(baseUrl, fetch), baseUrl }), [baseUrl, fetch]);
  return <ApiContext value={value}>{children}</ApiContext>;
}
