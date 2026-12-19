# #0005 [Web] Manage segments

Type: Story
Points: 3
Status: Done

## What changes and why

Segments (such as `beta-testers`) group evaluation contexts for `segmentMatch` rules. Admins list, create and edit an environment's segments: included keys, excluded keys and rules.

## Acceptance criteria

- Given the Demo `dev` environment, when the segment list opens, then it shows `beta-testers`.
- Given a segment, when a key is added to Included and saved, then the save carries the segment's version.
- Given someone else saved first, when Save is answered `409`, then the edits stay and "Reload latest" is offered.
- Given a segment rule, when its op is chosen, then `segmentMatch` is not offered.

## Audit events

None in this repository (the API audits `SegmentCreated` and `SegmentUpdated`).

## Self-review

- [x] Typecheck and lint pass with zero warnings (`npm run typecheck`, `npm run lint`)
- [x] All tests pass (`npm test`): 101 passed (94 before; 7 new segment tests)
- [x] New behaviour has tests: every acceptance criterion above has at least one
- [x] No secrets or real data; a created client key is never stored, logged or put in the URL
- [x] `npm audit --omit=dev` reports no vulnerabilities
- [x] New packages are permissive (MIT, BSD, Apache-2.0) and recorded in `THIRD_PARTY_NOTICES`: none added
- [x] AGENTS.md conventions followed
- [x] `CHANGELOG.md` updated

Notes: segment rules reuse the flag editor's ClauseList with segmentMatch left out (an already-saved op outside the offered list stays selectable so it can be seen and changed). Segments get a small New segment dialog (key and name, empty definition) so the screen is usable on its own. Segment rules have no order controls: any matching rule puts a context in the segment, so order doesn't change the result.
