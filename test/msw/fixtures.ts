import type { components } from '../../src/api/schema';
import auditPage from './fixtures/audit-page.json';
import clientKeys from './fixtures/client-keys.json';
import environmentUsage from './fixtures/environment-usage.json';
import bannerText from './fixtures/flag-banner-text.json';
import betaDashboard from './fixtures/flag-beta-dashboard.json';
import flagList from './fixtures/flag-list.json';
import flagUsageBannerText from './fixtures/flag-usage-banner-text.json';
import flagUsageNewCheckout from './fixtures/flag-usage-new-checkout.json';
import newCheckout from './fixtures/flag-new-checkout.json';
import me from './fixtures/me.json';
import members from './fixtures/members.json';
import teams from './fixtures/teams.json';
import myAccess from './fixtures/my-access.json';
import myAccessViewer from './fixtures/my-access-viewer.json';
import meStaff from './fixtures/me-staff.json';
import products from './fixtures/products.json';
import scheduleEmpty from './fixtures/schedule-empty.json';
import betaTesters from './fixtures/segment-beta-testers.json';
import segments from './fixtures/segments.json';

type Schemas = components['schemas'];

/** Responses captured from the local API's Demo seed, typed by the generated schema. Clone before changing. */
export const Fixtures = {
  /** `GET /auth/me` for Ben, a member of Demo Ltd and Other Co. */
  me: me as Schemas['MeResponse'],
  /** `GET /auth/me` for Sam, Pattisoft staff, a member of no company. */
  meStaff: meStaff as Schemas['MeResponse'],
  /** `GET …/my-access` with every capability in Demo (an Owner). */
  myAccess: myAccess as Schemas['MyAccessResponse'],
  /** `GET …/my-access` for a Viewer: read flags and audit only. */
  myAccessViewer: myAccessViewer as Schemas['MyAccessResponse'],
  /** `GET …/members` in Demo Ltd: Ava (Owners) and Ben (Web team). */
  members: members as Schemas['MemberResponse'][],
  /** `GET …/teams` in Demo Ltd: Owners and Web team. */
  teams: teams as Schemas['TeamResponse'][],
  /** `GET /admin/v1/companies/demo/products`. */
  products: products,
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
  /** Usage of every Demo flag in dev (hand-made: the seed has no reads). */
  environmentUsage: environmentUsage,
  /** 7 days of reads of `new-checkout`, split between its two variations. */
  flagUsageNewCheckout: flagUsageNewCheckout as Schemas['FlagUsageResponse'],
  /** 7 days of reads of `banner-text`, all serving variation 0. */
  flagUsageBannerText: flagUsageBannerText as Schemas['FlagUsageResponse'],
  /** An empty schedule. */
  scheduleEmpty: scheduleEmpty as Schemas['ScheduledChangeListResponse'],
};

/** A deep copy, so a test can change a fixture without affecting others. */
export function clone<T>(value: T): T {
  return structuredClone(value);
}
