# #0001 [Web] Set up the repository, the typed API client and the app shell

Type: Story
Points: 3
Status: Done

## What changes and why

`signalbox-admin` is a new repository (decisions P1). It needs the same governance as the other repositories, a single quality gate, and the typed API client generated from the API's OpenAPI document (decisions P4) before any screen can be built. The app shell gives every later screen its header, project and environment pickers, and navigation.

## Acceptance criteria

- Given a fresh clone, when `npm ci && npm run check` runs, then typecheck, lint (zero warnings), tests and `npm audit --omit=dev` pass.
- Given the API's OpenAPI document, when `npm run generate:api` runs, then `src/api/schema.ts` types `offVariation` as a required number.
- Given the Demo project, when the app opens at `/`, then it goes to `/demo/dev/flags`.
- Given `/demo/dev/flags`, when the environment picker changes to Production, then the app shows `/demo/prod/flags`.

## Audit events

None.

## Self-review

- [x] Typecheck and lint pass with zero warnings (`npm run typecheck`, `npm run lint`)
- [x] All tests pass (`npm test`): 4/4
- [x] New behaviour has tests: the shell's pickers, navigation and root redirect
- [x] No secrets or real data; a created client key is never stored, logged or put in the URL (none handled yet)
- [x] `npm audit --omit=dev` reports no vulnerabilities
- [x] New packages are permissive (MIT, BSD, Apache-2.0) and recorded in `THIRD_PARTY_NOTICES`: every installed package swept; dev-only exceptions recorded
- [x] AGENTS.md conventions followed
- [x] `CHANGELOG.md` updated

Tested with `npm run check` and `npm run build`. The client was generated from the OpenAPI document of the API at v0.4.1; MSW fixtures are responses captured from the local Demo seed.
