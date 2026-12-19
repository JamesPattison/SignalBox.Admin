# #0008 [Web] Editors open on stale cached data; rule-list errors are dropped

Type: Bug
Points: 2
Status: Done
Found by: Claude (Stage 4 final review)

## What happened

1. The flag, definition and segment editors took their snapshot from the query cache when they opened. After the admin turned a flag off from the list (which marks the cached flag stale without refetching), reopening the flag showed it **on** and held the old version. The next save got a `409` blaming "someone else" for the admin's own change.
2. A `400` on the whole rule list (`Configuration.Rules`, for example duplicate rule ids or too many rules) or on a segment's `Definition` was counted as shown, so it stayed out of the summary, but no field displayed it. The admin saw "Some values need fixing." and no message.

## Fix

- Editors open only once a fetch made after the page mounted has finished (`isFetchedAfterMount`); background refetches still never replace a draft.
- The Rules section shows `rules` errors (and is now a named region); the segment editor shows `definition` errors.

## Acceptance criteria

- Given a cached flag that changed since, when its page is reopened, then the editor shows the fresh version.
- Given a `400` on `Configuration.Rules`, when it arrives, then the message shows under Rules.
- Given a `400` on a segment's `Definition`, when it arrives, then the message shows on the segment page.

## Self-review

- [x] Typecheck and lint pass with zero warnings
- [x] All tests pass (`npm run check`): 130 passed (127 before; 3 new regression tests that failed first)
- [x] No secrets or real data
- [x] `CHANGELOG.md` updated
