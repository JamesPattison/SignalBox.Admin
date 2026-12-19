# #0007 [Web] Show the audit log with before and after

Type: Story
Points: 3
Status: Done

## What changes and why

Demo step 5: "the audit log shows each change, who made it, and a before/after diff". The audit page lists the environment's events newest first with time, actor, event and description, and expands each into a line diff of the entity before and after.

## Acceptance criteria

- Given the Demo audit log, when it opens, then each entry shows its local time, actor, event, entity and description.
- Given an entry that turned a flag off, when it is expanded, then the diff shows `"on": true` removed and `"on": false` added.
- Given two documents that differ only in key order, when they are compared, then no change is shown.
- Given more than one page, when Next is used, then page 2 is requested.

## Audit events

None.

## Self-review

- [x] Typecheck and lint pass with zero warnings (`npm run typecheck`, `npm run lint`)
- [x] All tests pass (`npm test`): 127 passed (116 before; 11 new: 7 diff and fold tests, 4 audit page tests)
- [x] New behaviour has tests: every acceptance criterion above has at least one
- [x] No secrets or real data; a created client key is never stored, logged or put in the URL
- [x] `npm audit --omit=dev` reports no vulnerabilities
- [x] New packages are permissive (MIT, BSD, Apache-2.0) and recorded in `THIRD_PARTY_NOTICES`: none added
- [x] AGENTS.md conventions followed
- [x] `CHANGELOG.md` updated

Notes: the diff compares canonical JSON lines (keys sorted, 2-space indent) with an LCS, so key order never shows as a change; documents too large for the table (over 4 million line pairs) show the whole before removed and after added. Each changed line carries a visible - or + sign as well as its colour. Times show in the viewer's locale, with the UTC ISO time in the title.
