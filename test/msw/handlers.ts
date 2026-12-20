import { http, HttpResponse } from 'msw';
import { TestApiUrl } from './apiUrl';
import { clone, Fixtures } from './fixtures';

/** Demo Ltd's Demo product, with Production answered from the same fixtures. */
const environmentRoot = `${TestApiUrl}/admin/v1/companies/demo/products/demo/environments/:env`;

/** The CSRF token `/auth/me` hands out in the tests. */
export const TestCsrfToken = 'test-csrf-token';

const flagsByKey: Record<string, unknown> = {
  'new-checkout': Fixtures.newCheckout,
  'banner-text': Fixtures.bannerText,
  'beta-dashboard': Fixtures.betaDashboard,
};

/** The default handlers: the Demo seed, read-only. Tests add write handlers with `server.use`. */
export const handlers = [
  http.get(`${TestApiUrl}/auth/me`, () => HttpResponse.json(clone(Fixtures.me), { headers: { 'X-Signalbox-Csrf': TestCsrfToken } })),
  http.get(`${TestApiUrl}/admin/v1/companies/:company/my-access`, () => HttpResponse.json(clone(Fixtures.myAccess))),
  http.get(`${TestApiUrl}/admin/v1/companies/:company/members`, () => HttpResponse.json(clone(Fixtures.members))),
  http.get(`${TestApiUrl}/admin/v1/companies/:company/teams`, () => HttpResponse.json(clone(Fixtures.teams))),
  http.get(`${TestApiUrl}/admin/v1/companies/:company/invitations`, () => HttpResponse.json([])),
  http.get(`${TestApiUrl}/admin/v1/companies/:company/products`, () => HttpResponse.json(clone(Fixtures.products))),
  http.get(`${environmentRoot}/flags`, () => HttpResponse.json(clone(Fixtures.flagList))),
  http.get(`${environmentRoot}/usage`, () => HttpResponse.json(clone(Fixtures.environmentUsage))),
  http.get(`${environmentRoot}/schedule`, () => HttpResponse.json(clone(Fixtures.scheduleEmpty))),
  http.get(`${environmentRoot}/flags/:flagKey/usage`, ({ params }) => HttpResponse.json(clone(
    String(params['flagKey']) === 'banner-text' ? Fixtures.flagUsageBannerText : { ...Fixtures.flagUsageNewCheckout, key: String(params['flagKey']) },
  ))),
  http.get(`${environmentRoot}/flags/:flagKey/schedule`, () => HttpResponse.json(clone(Fixtures.scheduleEmpty))),
  http.get(`${environmentRoot}/flags/:flagKey`, ({ params }) => {
    const flag = flagsByKey[String(params['flagKey'])];
    return flag === undefined
      ? HttpResponse.json({ title: 'Not Found', status: 404, detail: 'No such flag.' }, { status: 404 })
      : HttpResponse.json(clone(flag));
  }),
  http.get(`${environmentRoot}/segments`, () => HttpResponse.json(clone(Fixtures.segments))),
  http.get(`${environmentRoot}/segments/:segmentKey`, () => HttpResponse.json(clone(Fixtures.betaTesters))),
  http.get(`${environmentRoot}/client-keys`, () => HttpResponse.json(clone(Fixtures.clientKeys))),
  http.get(`${environmentRoot}/audit`, () => HttpResponse.json(clone(Fixtures.auditPage))),
];
