# Changelog

All notable changes to the Signalbox admin UI are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and versions follow
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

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
