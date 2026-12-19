import type { components } from '../../src/api/schema';
import auditPage from './fixtures/audit-page.json';
import clientKeys from './fixtures/client-keys.json';
import bannerText from './fixtures/flag-banner-text.json';
import betaDashboard from './fixtures/flag-beta-dashboard.json';
import flagList from './fixtures/flag-list.json';
import newCheckout from './fixtures/flag-new-checkout.json';
import projects from './fixtures/projects.json';
import betaTesters from './fixtures/segment-beta-testers.json';
import segments from './fixtures/segments.json';

type Schemas = components['schemas'];

/** Responses captured from the local API's Demo seed, typed by the generated schema. Clone before changing. */
export const Fixtures = {
  /** `GET /admin/v1/projects`. */
  projects: projects,
  /** `GET …/dev/flags`. */
  flagList: flagList,
  /** `GET …/dev/flags/new-checkout`: Boolean, on, 25/75 rollout. */
  newCheckout: newCheckout as Schemas['FlagResponse'],
  /** `GET …/dev/flags/banner-text`: String. */
  bannerText: bannerText as Schemas['FlagResponse'],
  /** `GET …/dev/flags/beta-dashboard`: Boolean with a segmentMatch rule. */
  betaDashboard: betaDashboard as Schemas['FlagResponse'],
  /** `GET …/dev/segments`. */
  segments: segments as Schemas['ListSegmentsResponse'],
  /** `GET …/dev/segments/beta-testers`. */
  betaTesters: betaTesters as Schemas['SegmentResponse'],
  /** `GET …/dev/client-keys`. */
  clientKeys: clientKeys,
  /** `GET …/dev/audit?page=1&pageSize=3`. */
  auditPage: auditPage as Schemas['PagedResponseOfAuditEventResponse'],
};

/** A deep copy, so a test can change a fixture without affecting others. */
export function clone<T>(value: T): T {
  return structuredClone(value);
}
