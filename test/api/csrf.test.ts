import { http, HttpResponse } from 'msw';
import { beforeEach, describe, expect, it } from 'vitest';
import { setCsrfToken } from '../../src/auth/csrf';
import { createSignalboxClient } from '../../src/api/client';
import { DemoDev, TestApiUrl } from '../msw/apiUrl';
import { TestCsrfToken } from '../msw/handlers';
import { mswFetch } from '../msw/mswFetch';
import { server } from '../msw/server';

describe('CSRF', () => {
  beforeEach(() => { setCsrfToken(null); });

  it('client_afterMe_shouldSendTokenOnPostButNotOnGet', async () => {
    // Arrange
    const seen: { method: string; token: string | null }[] = [];
    server.use(
      http.get(`${DemoDev}/segments`, ({ request }) => { seen.push({ method: 'GET', token: request.headers.get('X-Signalbox-Csrf') }); return HttpResponse.json({ items: [] }); }),
      http.post(`${DemoDev}/segments`, ({ request }) => { seen.push({ method: 'POST', token: request.headers.get('X-Signalbox-Csrf') }); return HttpResponse.json({}); }),
    );
    const client = createSignalboxClient(TestApiUrl, mswFetch);
    const path = { companyKey: 'demo', productKey: 'demo', environmentKey: 'dev' };

    // Act
    await client.GET('/auth/me');
    await client.GET('/admin/v1/companies/{companyKey}/products/{productKey}/environments/{environmentKey}/segments', { params: { path } });
    await client.POST('/admin/v1/companies/{companyKey}/products/{productKey}/environments/{environmentKey}/segments', {
      params: { path }, body: { key: 'x', name: 'X', definition: { included: [], excluded: [], rules: [] } },
    });

    // Assert
    expect(seen).toEqual([{ method: 'GET', token: null }, { method: 'POST', token: TestCsrfToken }]);
  });
});
