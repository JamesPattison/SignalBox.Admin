# #0006 [Web] Create and revoke client keys

Type: Story
Points: 3
Status: To Do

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

(Copied from `.github/pull_request_template.md` when the Story finishes.)
