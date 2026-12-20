# Changelog

All notable changes to the Signalbox admin UI are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.4.1] - 2026-12-20

### Fixed

- #0017 Reloading the Staff page (`/staff`) opens it instead of failing: the dev server proxies only `/admin/`, `/auth/` and `/staff/` to the API (#0017).

## [0.4.0] - 2026-12-20

Sign-in, companies and scoped access (Stage 9). Needs Signalbox API 0.9.1 or later.

### Added

- #0016 Products and company settings, the company's Activity page with staff badges, and the Staff page with Create company (#0016).

- #0015 People area: members, teams and grants, invitations with a one-time link, accepting at `/invite/:token`, and leaving a company (#0015).

- #0014 Screens show only what your capabilities allow (`<Can>`, `useCan`), and a missing capability explains itself (#0014).

- #0013 Sign-in through the API's session, company routes `/c/:company/p/:product/e/:env`, the company switcher and staff view (#0013).

## [0.3.0] - 2026-12-19

### Added

- Scheduling: each flag page has a Schedule card listing pending changes (with Cancel) and recent history, a Schedule a change dialog (turn on, turn off or serve a variation by default at a local date and time) and a Progressive rollout dialog (steps 10/25/50/100 or your own, start and interval, with a preview). The flag list shows a clock badge with the next change's time. Production asks for its name first. (#0012)
- Flag usage: the flag list has a Last used column ("2 min ago", "Never") with an amber "Unused 7+ days" or blue "Serving one value" badge, and each flag page has a Usage card with a 7-day bar chart per variation and a sentence on what the status means. Refreshes every 30 s. (#0011)

## [0.2.0] - 2026-12-19

### Added

- Production confirmation: in an environment that requires it, a red "Production: changes need confirmation" strip, and every change (flag switch, configuration and definition Save, flag and segment create and Save, key create and revoke) first asks you to type the environment's name; Save to Production enables only when it matches, ignoring case and surrounding spaces. Cancel or Esc keeps the edits. If the API answers 428 anyway, the same dialog opens. (#0010)
- Server SDK keys: the Client keys page is now Keys, with a Kind column (Browser or Server). The New key dialog offers Browser (client) key or Server SDK key; a server key has no origins and comes with a warning to keep it secret and out of browser apps. (#0009)

## [0.1.0] - 2026-12-19

### Fixed

- Editors open on a fresh copy of the flag or segment instead of a possibly stale cached one, and errors on the whole rule list or segment definition are shown. (#0008)

### Added

- Audit log: newest first, 25 per page, with local time (UTC in the tooltip), actor, event, entity and description, and an expandable before/after diff with unchanged lines folded. (#0007)
- Client keys: a list with name, prefix, origins, created time and status; a New client key dialog that checks origins before calling the API and shows the created key once with Copy and a warning (closing without copying asks first); Revoke with confirmation. The plaintext key is never cached, stored or put in the URL. (#0006)
- Segments: a list with key, name and counts, a New segment dialog, and a segment page for name, included and excluded keys and rules (segmentMatch not offered). Saves carry the segment's version; a conflict offers Reload latest. (#0005)
- New flag dialog (key, name, description, kind, variations, default variation, browser availability) and a definition page for name, description and variation values and names. Definition saves carry the definition's version; a conflict offers Reload latest. (#0004)
- The flag page edits one environment's targeting: on/off, the off variation, the default rule as a variation or a percentage rollout, rules with conditions (including segments), individual targets, prerequisites and browser availability. Saves send the version read; a conflict keeps the edits and offers Reload latest; field errors show beside the field. (#0003)
- The flag list with search, paging and an On switch per flag; exact messages for network failures, `409`, `503` and `400`, and field-error mapping shared by every form. (#0002)
- The repository: licence, AGENTS.md, SDLC docs, local issue tracking, tooling behind `npm run check`, the typed API client generated from the API's OpenAPI document, and the app shell with project and environment pickers. (#0001)
- Security notes: `docs/threat-model.md`; README screen list.
