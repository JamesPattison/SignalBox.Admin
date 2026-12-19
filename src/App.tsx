import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { useState } from 'react';
import type { ReactNode } from 'react';
import { BrowserRouter } from 'react-router';
import { apiBaseUrl } from './api/apiBaseUrl';
import { ApiProvider } from './api/ApiProvider';
import { AppRoutes } from './AppRoutes';

/** The admin UI with its providers: query cache, API client and browser routing. */
export function App(): ReactNode {
  const [queryClient] = useState(() => new QueryClient({ defaultOptions: { queries: { retry: 1, refetchOnWindowFocus: true } } }));
  return (
    <QueryClientProvider client={queryClient}>
      <ApiProvider baseUrl={apiBaseUrl()}>
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
      </ApiProvider>
    </QueryClientProvider>
  );
}
