import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { http, HttpResponse } from 'msw';
import type { ReactNode } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router';
import { describe, expect, it } from 'vitest';
import type { Capability } from '../../src/access/capabilities';
import { useCan } from '../../src/access/useCan';
import { ApiProvider } from '../../src/api/ApiProvider';
import { TestApiUrl } from '../msw/apiUrl';
import { Fixtures } from '../msw/fixtures';
import { mswFetch } from '../msw/mswFetch';
import { server } from '../msw/server';

function renderCan(capability: Capability, path: string, place?: { product?: string; environment?: string }) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  const wrapper = ({ children }: { children: ReactNode }): ReactNode => (
    <QueryClientProvider client={queryClient}>
      <ApiProvider baseUrl={TestApiUrl} fetch={mswFetch}>
        <MemoryRouter initialEntries={[path]}>
          <Routes>
            <Route path="/c/:company/p/:product/e/:env" element={children} />
            <Route path="/c/:company" element={children} />
          </Routes>
        </MemoryRouter>
      </ApiProvider>
    </QueryClientProvider>
  );
  return renderHook(() => useCan(capability, place), { wrapper });
}

describe('useCan', () => {
  it('useCan_environmentCapability_shouldReadTheRouteEnvironment', async () => {
    // Arrange
    const cara = structuredClone(Fixtures.myAccessViewer);
    cara.products[0]?.environments[0]?.capabilities.push('flags.write');
    server.use(http.get(`${TestApiUrl}/admin/v1/companies/demo/my-access`, () => HttpResponse.json(cara)));

    // Act
    const dev = renderCan('flags.write', '/c/demo/p/demo/e/dev');
    const prod = renderCan('flags.write', '/c/demo/p/demo/e/prod');

    // Assert
    await waitFor(() => { expect(dev.result.current).toBe(true); });
    expect(prod.result.current).toBe(false);
  });

  it('useCan_companyCapability_shouldReadTheCompanyList', async () => {
    // Act
    const owner = renderCan('members.manage', '/c/demo');

    // Assert
    await waitFor(() => { expect(owner.result.current).toBe(true); });
  });

  it('useCan_whileLoading_shouldBeFalse', () => {
    // Arrange
    server.use(http.get(`${TestApiUrl}/admin/v1/companies/demo/my-access`, () => new Promise<Response>(() => undefined)));

    // Act
    const loading = renderCan('flags.read', '/c/demo/p/demo/e/dev');

    // Assert
    expect(loading.result.current).toBe(false);
  });
});
