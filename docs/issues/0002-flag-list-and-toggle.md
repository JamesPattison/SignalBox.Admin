# #0002 [Web] List flags and turn them on and off

Type: Story
Points: 3
Status: Done

## What changes and why

Demo step 2 is "turn `new-checkout` off in the admin UI". The flag list shows every flag of the environment with search and paging, and an On switch per flag that saves the environment's configuration with `on` flipped and the version that was read. The same story sets up error handling every later screen uses: one error type, exact messages, and the field-error mapping.

## Acceptance criteria

- Given the Demo `dev` environment, when the flag list opens, then it lists `banner-text`, `beta-dashboard` and `new-checkout` with their On state.
- Given a search term, when it is typed, then the list asks the API for flags matching it.
- Given `new-checkout` is on, when its switch is turned off, then the UI saves its configuration with `on: false` and `expectedVersion` set to the version read.
- Given someone else changed the flag, when the switch is used, then the UI shows "Someone else changed this since you opened it. Reload to see the latest version." and does not retry.
- Given the API is unreachable, when the list loads, then a banner says it can't reach the API at its URL.
- Given the database is unavailable, when a save is answered `503`, then the UI says flags are still being served but changes can't be saved.

## Audit events

None in this repository (the API audits each save as `FlagConfigUpdated`).

## Self-review

- [x] Typecheck and lint pass with zero warnings (`npm run typecheck`, `npm run lint`)
- [x] All tests pass (`npm test`): 25/25
- [x] New behaviour has tests: every acceptance criterion above has at least one
- [x] No secrets or real data; a created client key is never stored, logged or put in the URL
- [x] `npm audit --omit=dev` reports no vulnerabilities
- [x] New packages are permissive (MIT, BSD, Apache-2.0) and recorded in `THIRD_PARTY_NOTICES`: none added
- [x] AGENTS.md conventions followed
- [x] `CHANGELOG.md` updated

Tested with `npm run check`; component tests run the generated client against MSW handlers serving the captured Demo seed, including 409, 503 and network-failure paths.
