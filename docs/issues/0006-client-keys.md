# #0006 [Web] Create and revoke client keys

Type: Story
Points: 3
Status: Done

## What changes and why

Browser apps authenticate with an environment's client key. Admins list keys (prefix, origins, created, revoked), create one for a set of origins, and revoke one. A new key's value is shown exactly once and is never kept anywhere else.

## Acceptance criteria

- Given an origin with a path such as `http://localhost:5174/app`, when the create form is submitted, then it is refused before calling the API.
- Given a key is created, when the response arrives, then its value is shown once with a Copy button and a warning, and after the dialog closes it is not in the page or the query cache.
- Given the reveal dialog, when it is closed without copying, then the UI asks for confirmation.
- Given an active key, when Revoke is confirmed, then the API is asked to revoke it and the list shows it revoked.

## Audit events

None in this repository (the API audits `ClientKeyCreated` and `ClientKeyRevoked`).

## Self-review

- [x] Typecheck and lint pass with zero warnings (`npm run typecheck`, `npm run lint`)
- [x] All tests pass (`npm test`): 116 passed (101 before; 15 new: 9 parseOrigins, 6 client-key screen tests)
- [x] New behaviour has tests: every acceptance criterion above has at least one
- [x] No secrets or real data; a created client key is never stored, logged or put in the URL
- [x] `npm audit --omit=dev` reports no vulnerabilities
- [x] New packages are permissive (MIT, BSD, Apache-2.0) and recorded in `THIRD_PARTY_NOTICES`: none added
- [x] AGENTS.md conventions followed
- [x] `CHANGELOG.md` updated

Notes: creating a key is deliberately not a TanStack mutation, because a mutation keeps its result in the mutation cache; the plaintext lives only in the reveal dialog's state and is dropped when it closes. The test checks the page, both caches and the URL. Origins are checked against the API's rule (http or https, no path other than /, no query, fragment or user info) before the call. Revoke asks for confirmation, then refetches the list.
