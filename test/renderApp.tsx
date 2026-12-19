import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render } from '@testing-library/react';
import type { RenderResult } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { UserEvent } from '@testing-library/user-event';
import { MemoryRouter, useLocation } from 'react-router';
import { ApiProvider } from '../src/api/ApiProvider';
import { AppRoutes } from '../src/AppRoutes';
import { TestApiUrl } from './msw/apiUrl';
import { mswFetch } from './msw/mswFetch';

/** What a rendered app gives a test. */
export interface RenderedApp extends RenderResult {
  /** Simulated user input. */
  user: UserEvent;
  /** The app's query client, to inspect the cache. */
  queryClient: QueryClient;
  /** The current path, read after navigation. */
  path: () => string;
}

/** Renders the whole app at `path` against the MSW server, with retries off so errors show at once. */
export function renderApp(path: string): RenderedApp {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } });
  const location = { current: path };
  const result = render(
    <QueryClientProvider client={queryClient}>
      <ApiProvider baseUrl={TestApiUrl} fetch={mswFetch}>
        <MemoryRouter initialEntries={[path]}>
          <LocationProbe onChange={(next) => { location.current = next; }} />
          <AppRoutes />
        </MemoryRouter>
      </ApiProvider>
    </QueryClientProvider>,
  );
  return { ...result, user: userEvent.setup(), queryClient, path: () => location.current };
}

function LocationProbe({ onChange }: { onChange: (path: string) => void }): null {
  const location = useLocation();
  onChange(location.pathname + location.search);
  return null;
}
