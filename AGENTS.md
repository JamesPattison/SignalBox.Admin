# AGENTS.md — signalbox-admin

> **Signalbox** by **Pattisoft**. This repository holds the admin UI: a React + Vite single-page app for managing flags, segments and client keys and reading the audit log, through the Signalbox API's `/admin/v1` endpoints. The API, the product docs and the end-to-end demo instructions live in `signalbox-api` (`..\Api`).

> Canonical copy: signalbox-api AGENTS.md › Standing orders. Keep this section in step with it.

## Standing orders

These apply to every task. If a request conflicts with one, say so and ask; don't quietly pick one.

### Work tracking

- Every change starts from an issue in the tracker. Nothing is built without one.
- Work is a **Story**, estimated when it's created with Story Points 1, 2, 3, 5 or 8. A real defect is a **Bug**: record who found it, leave it unestimated, and never convert it to a Story. Don't create "Task" issues.
- Each Story has a plain description of what changes and why, and **Given / When / Then** acceptance criteria. A change that spans areas gets one Story per area, titled `[DB] ...`, `[API] ...`, `[Web] ...`, `[Core] ...`.
- A design change gets **new** issues. Never retitle, rewrite or reopen an existing issue; touch one only to change its status, or when the developer names it. A replaced issue is closed as superseded, with a comment linking its replacement.
- Keep status in step with the work: **In Progress** when you start it or open its PR, **Done** when every PR for it has merged.
- A finished change gets its issue, commit and PR in the same session. Never leave finished work uncommitted.
- Until a GitHub remote exists, Stories live in this repository's `docs/issues/` and PRs are local squash-merges — see `docs/sdlc.md`. Cross-repository references use `pattisoft/<repo>#<n>`.

### Branches, commits and PRs

- `master` is the default branch (protected once a remote exists). Branch from it as `feature/<issue>-<short-name>` (`bugfix/<issue>-<short-name>` for a Bug).
- PR title: `#<issue> | <what changes, as a plain sentence> (Core|DB|API|Web)`.
- Within a change the order is DB migration, then API, then web. A web PR merges only after the API it needs has merged.
- Fill in the PR template: what changed, why, how it was tested, security impact, linked issue. Write the description to a file and pass it by path; then read the PR back to check it.
- Commits are signed and use Conventional Commit messages (`feat:`, `fix:`, `test:`, `docs:`, `chore:`).
- Merge only when every required check is green and the review is done: **squash**, delete the source branch, merge message `<PR title> (#<n>)`. Never set auto-complete.
- No one approves their own PR. While there's only one developer, the self-review checklist in the PR template is mandatory and recorded on the PR (see `docs/sdlc.md`).
- After every push, read the PR's review and code-scanning threads. Fix real findings; reply on the thread when something is by design. If a check still fails because something is by design, ask the developer before merging.
- A red build: fix review comments first, then failing tests, then coverage.
- One issue per PR. Keep PRs small enough to review in one sitting.
- Whenever you mention a PR, a CI run or anything a person must act on, give its full link.

### Environments, data and secrets

- This product runs **locally only** for now. Never deploy anything, and never run infrastructure tools (`terraform apply` and the like).
- Seed and test data are **fake**. Never put real customer data, real user data, or anything from any employer's systems, code, tickets or documents into this repo.
- The **Demo** project in the local database is safe to reset and reseed. Never reset a database you didn't create.
- Never print or commit secrets, keys or connection strings. Locally they live in an uncommitted `.env`.

### Built to be licensed

Signalbox starts as a local demo but may be licensed and installed by customers on their own infrastructure. Every change must keep that possible:

- One customer per install, with their own database. No multi-tenancy, no Pattisoft-hosted dependency, no data leaving the install.
- All configuration from environment variables or config files. Never hard-code hosts, ports, origins, identity providers or connection strings.
- Migrations are forward-only and safe to run on an existing install. Never edit a merged migration.
- No telemetry, analytics or update checks unless a setting turns them on, off by default.
- Licensing code, when it arrives, lives behind one interface. **Flag evaluation must never fail or degrade because of licensing.** Development runs with a built-in development licence.

### Local working copy

- Branch in place. No git worktrees and no new top-level folders.
- Another session or person may have uncommitted work in the checkout. Don't stash, reset or switch branches away from it: stage only your own files by name, or ask.

### Dependencies and licensing

This product will be sold, so every dependency must be safe to ship.

- The product is proprietary: `LICENSE` reads `Copyright (c) 2026 Pattisoft. All rights reserved.` Never add an open-source licence file, licence headers that contradict it, or code you can't relicense.
- Only add packages under permissive licences: MIT, BSD, Apache-2.0. Record each new one in `THIRD_PARTY_NOTICES` in the same PR.
- **Banned:** anything GPL, AGPL, RPL or commercial-only; MediatR 13+; AutoMapper 15+; FluentAssertions 8+; MassTransit 9+. Use AwesomeAssertions for assertions.
- Never copy code from Unleash (AGPLv3) or Flipt v2 (Fair Core License). Code from MIT/BSD/Apache projects may be adapted with attribution in `THIRD_PARTY_NOTICES`.

### Tests

- Agents write tests themselves in the main session, not through sub-agents, and run them before raising the PR.
- Names say what things are (`OtherProjectId`, `AliceUserKey`, `CheckoutFlagKey`), never `T1`, `R1` or `A1` shorthand. Every fixture property gets a doc comment.

### Wording

Use the product's vocabulary consistently in code, UI text, issues and docs:

| Say | Not |
| --- | --- |
| flag | toggle, switch, feature |
| variation | value, option (for a flag's possible values) |
| rule, clause | condition, filter |
| segment | group, audience |
| project, environment | app, stage |
| client key | API key, token (for browser keys) |
| evaluation context | user object, attributes bag |

---

## 1. What this app is

The admin UI of a local Signalbox install. It runs on Vite's dev server at `http://localhost:5173` (already in the API's `Cors:AdminOrigins`) and calls the API at `VITE_SIGNALBOX_API_URL`. Locally the API signs every admin call in as `dev@signalbox.local`; there is no sign-in screen. Every change the UI makes is audited by the API.

The API contract is defined by the API. The typed client in `src/api/schema.ts` is **generated** from `openapi/signalbox-api.json`, which is fetched from the running API: never edit either by hand. A contract change lands in `signalbox-api` first, then here as a regenerated diff (decisions P3 and P4).

## 2. Layout

```
openapi/signalbox-api.json   the API's OpenAPI document (fetched, committed)
src/
  api/          generated schema, the client, ApiError, error messages
  forms/        field-error mapping shared by every form
  components/   small shared controls (Switch, ApiErrorBanner, …)
  layout/       the shell: header, pickers, navigation
  flags/        flag list, targeting editor, create and definition editing
  segments/     segment list and editor
  clientKeys/   client key list, create, one-time reveal, revoke
  audit/        audit log and JSON diff
test/           mirrors src/; msw/ holds the network handlers and Demo fixtures
docs/           sdlc.md, threat-model.md, issues/
```

## 3. Web conventions

- Strict TypeScript. ESM. Named exports only, no default exports (Vite config files excepted).
- One component, hook or function per file, named after it. Functions of about 20 lines at most; components (functions returning JSX) about 60. ESLint enforces both.
- Server state through TanStack Query hooks (`useX` in the feature folder); edits in plain component state holding a copy of the DTO. No global store.
- Every API call goes through the generated `openapi-fetch` client from `ApiProvider`. No hand-written URLs or `fetch` calls in components.
- Errors become an `ApiError` (`toApiError`) and are shown with `describeApiError`'s exact messages. A `409` never retries or overwrites: it keeps the user's edits and offers "Reload latest".
- `400` field errors are placed with `fieldErrors`; any path no field claims is shown in a summary, never dropped.
- **No logging** (`no-console: error`) and **no raw HTML** (`react/no-danger: error`). Text from the API is rendered as text.
- **A created client key is shown once**: it lives only in the reveal dialog's state. Never put it in the query cache, storage, the URL or a log.
- Accessible by default: every input has a label, toggles are `role="switch"`, colour is never the only signal.
- Plain CSS, one file per component, imported by it. No UI kit.

## 4. Testing

- Vitest with happy-dom, React Testing Library and user-event. The network is MSW (`test/msw/`): components run the real generated client against handlers built from the generated types.
- Pure logic (rollout maths, clause values, field errors, the JSON diff) has its own unit tests with no DOM.
- Test names read `subject_withCondition_shouldExpectation`. Each test has `// Arrange`, `// Act`, `// Assert` comments. Names say what things are (`CheckoutFlag`, `BetaTestersSegment`).

## 5. Build, run, test

```bash
cp .env.example .env    # once
npm ci
npm run dev             # http://localhost:5173 (needs the API on :5080)
npm run check           # typecheck, lint (0 warnings), tests, npm audit
npm run build           # dist/
```

After an API contract change, with the API running:

```bash
npm run fetch:openapi && npm run generate:api
```

## 6. Anti-patterns — do NOT do these

- Editing `src/api/schema.ts` or `openapi/signalbox-api.json` by hand.
- `fetch` or hand-built API URLs in components.
- Retrying or force-saving after a `409`.
- Keeping a created client key anywhere but the reveal dialog's state.
- `dangerouslySetInnerHTML`, `console.*`, or colour as the only signal.
- Deploying anything.

## 7. When in doubt

Read the API's `docs/design-brief.md` and `docs/superpowers/specs/2026-12-18-signalbox-v1-decisions.md`. If a request conflicts with a standing order, say so and ask.
