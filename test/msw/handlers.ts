import { http, HttpResponse } from 'msw';
import { TestApiUrl } from './apiUrl';
import { clone, Fixtures } from './fixtures';

/** Projects and environments, with Production answered from the same Demo fixtures. */
const environmentRoot = `${TestApiUrl}/admin/v1/projects/demo/environments/:env`;

const flagsByKey: Record<string, unknown> = {
  'new-checkout': Fixtures.newCheckout,
  'banner-text': Fixtures.bannerText,
  'beta-dashboard': Fixtures.betaDashboard,
};

/** The default handlers: the Demo seed, read-only. Tests add write handlers with `server.use`. */
export const handlers = [
  http.get(`${TestApiUrl}/admin/v1/projects`, () => HttpResponse.json(clone(Fixtures.projects))),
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
