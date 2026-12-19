# Threat model — Signalbox admin UI

The admin UI is a single-page app in the admin's browser. It calls the Signalbox API's `/admin/v1` endpoints and holds nothing of its own beyond what it is showing. The API's threat model (`../Api/docs/threat-model.md`) covers the server side: validation, versions, client-key hashing and origin checks.

Reviewed at the end of every stage, and in any change that adds a request, a stored value or a new browser API (see [sdlc.md](sdlc.md)).

## Assets

| Asset | Where it lives | Sensitivity |
| --- | --- | --- |
| The admin API | `http://localhost:5080/admin/v1` | High in a real deployment: it changes what every customer sees. Locally it has no authentication. |
| A newly created client key | The reveal dialog's React state, until it closes | Shown once; the API stores only a hash. Public once it's in a browser app, but it shouldn't leak before the admin puts it there. |
| A newly created server key | The reveal dialog's React state, until it closes | Shown once, through the same path as a client key. It is a secret: it downloads every flag and rule, so the dialog warns never to put it in a browser app. |
| Audit data | Fetched per page, kept in the query cache while the tab is open | Who changed what. Low locally (fake data), sensitive in a real deployment. |

## Trust boundary

**Browser ↔ admin API.** Locally there is no sign-in: the API signs every admin call in as `dev@signalbox.local` (the header badge says "Development sign-in"). The API accepts admin calls from the origins in `Cors:AdminOrigins` only (`http://localhost:5173` in Development).

## Threats and mitigations

| STRIDE | Threat | Mitigation | Proved by |
| --- | --- | --- | --- |
| Information disclosure | A created client key leaks through the query cache, storage, the URL or logs | The create call is a plain request, not a TanStack mutation, so its result never enters the mutation or query cache; the key lives only in the reveal dialog's state; nothing is written to storage; there is no logging (`no-console: error`). The list endpoint never returns keys. | `ClientKeys.test.tsx` › `CreateClientKeyDialog_onCreated_shouldRevealKeyOnce` (checks the page, both caches and the URL after closing) |
| Information disclosure | The admin closes the reveal before copying and loses the key, then works around it unsafely | The reveal says "This is the only time the key is shown." and asks before closing if Copy wasn't pressed | `ClientKeys.test.tsx` › `NewKeyReveal_closeWithoutCopy_shouldConfirm` |
| Tampering | Script injection through flag names, descriptions, clause values or audit documents (XSS) | React escapes all text; `dangerouslySetInnerHTML` is banned by `react/no-danger`; diffs are rendered as text lines | ESLint in `npm run check` |
| Tampering | Another site makes the admin's browser change flags (CSRF) | The API takes JSON only and allows admin calls only from its CORS allow-list; there are no cookies or ambient credentials locally, so a cross-site form post carries nothing | Live check (Stage 4): preflight from `http://localhost:5173` allowed |
| Tampering | A stale tab silently overwrites someone else's change | Every save sends the version it loaded (`expectedVersion`); a `409` keeps the edits and offers **Reload latest**; editors keep a snapshot so a background refetch never swaps the version under a draft | `FlagEditorPage.test.tsx` › `…saveWith409…`, `DefinitionEditor.test.tsx` › `…saveWith409…`, `Segments.test.tsx` › `…with409…` |
| Tampering | A change meant for Development is saved to Production by mistake | In an environment with `requiresConfirmation`, a red strip shows, and every write asks the person to type the environment's name before it is sent with `X-Confirm-Environment`; the API refuses the write with 428 without it, and the UI asks then too. Not access control: anyone with admin access can still confirm. | `Confirmation.test.tsx` |
| Tampering | An invalid rollout or clause reaches the API | Save stays disabled until rollouts add up to 100% and every value parses; the API validates again | `FlagEditorPage.test.tsx` › `…withRolloutNotSummingTo100…`, `clauseValues.test.ts`, `rollout.test.ts` |
| Denial of service | A huge audit document freezes the tab in the diff | The LCS diff falls back to whole-document removed/added above 4 million line pairs | `jsonDiff.ts` (limit `MaxLcsCells`) |

## Gaps (accepted for local use)

- **No authentication or roles.** Anyone who can reach the API can change flags. A real deployment needs SSO and roles (viewer, editor, admin) before it leaves a developer's machine.
- **One development user.** The audit log names `dev@signalbox.local` for every change.
- **No unsaved-changes prompt** when navigating away from an edited flag or segment.
