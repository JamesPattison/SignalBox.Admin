# Signalbox admin UI

The admin UI for **Signalbox**, Pattisoft's hosted feature flag service: sign in, pick a company, and manage its products, flags, segments, keys, people and activity. It's a React + Vite app that calls the Signalbox API's `/admin/v1` endpoints.

The API, the product docs and the end-to-end demo instructions are in the `signalbox-api` repository (`../Api`).

## Prerequisites

- Node.js 22.12 or later
- The Signalbox API running locally on `http://localhost:5080` (see `../Api/README.md`)

## Run

```bash
npm ci
npm run dev            # http://localhost:5173
```

The dev server proxies `/admin`, `/auth` and `/staff` to the API on `http://localhost:5080`, so the session cookie belongs to this origin. It sends `X-Forwarded-Proto: https` because the API's antiforgery needs it; browsers treat `http://localhost` as secure. Leave `VITE_SIGNALBOX_API_URL` unset locally (see `.env.example`).

### Signing in

Opening the admin sends you to the API's sign-in. Locally that is a picker of invented people (all `@example.com`):

| Person | What they see |
| --- | --- |
| Ava Owner | Owner of Demo Ltd: everything, including People, Activity and Settings |
| Ben Builder | Editor on Demo Ltd's Demo product, and a Viewer in Other Co: the company switcher shows both |
| Cara Checker | Can change Development but only read Production |
| Dan Viewer | Reads everything in Demo Ltd, changes nothing |
| Olly Other | Owner of Other Co |
| Sam Staff | Pattisoft staff: every company in staff view, the **Staff** page, people management, no flag changes |

An email that isn't in the list signs in with no company and is told to ask for an invitation. Outside Development, sign-in is Microsoft Entra ID.

## Screens

The header has the company switcher, the company's sections, your name, **Leave {company}** and **Sign out**. Buttons you don't have the capability for are hidden or disabled; the API enforces the same rules.

| Screen | Path | What it does |
| --- | --- | --- |
| Companies | `/` | Opens your only company, or lists them with the last used first. |
| Products | `/c/:company` | Product cards with their environments; **New product** (`products.create`) and each product's **Settings** (`product.manage`: rename, add an environment). |
| People | `/c/:company/people` | Members, teams and grants, and invitations: the link is shown once (`members.manage`). |
| Activity | `/c/:company/activity` | The company's whole audit log; staff actions are marked **Staff**. |
| Settings | `/c/:company/settings` | Rename the company (`company.manage`). |
| Accept | `/invite/:token` | Accepts an invitation for the signed-in email and opens the company. |
| Staff | `/staff` | Staff only: every company with member counts, and **Create company**, then **Invite the first Owner**. |

Environment screens work on one product and environment, chosen under the header (`/c/:company/p/:product/e/:env/...`).

| Screen | Path | What it does |
| --- | --- | --- |
| Flags | `flags` | Search and page through flags; turn one on or off; **New flag**. |
| Flag | `flags/:key` | This environment's targeting: on/off, the variation served when off, individual targets, prerequisites, rules with conditions, and the default rule as one variation or a percentage rollout. Save sends the version you loaded; if someone saved first you keep your edits and can **Reload latest**. |
| Definition | `flags/:key/definition` | Name, description and variation values and names, shared by every environment. Kind and the number of variations are fixed. |
| Segments | `segments`, `segments/:key` | Included and excluded context keys and rules; **New segment**. |
| Keys | `client-keys` | Browser (client) keys with their allowed origins, and server SDK keys, which have no origins and must stay secret. A new key is shown **once**; copy it then. Revoke stops it at once. |
| Audit log | `audit` | Every change, newest first, with a before/after diff. |

In an environment that requires confirmation (the Demo's **Production**), a red strip says "Production: changes need confirmation", and every change (a switch, a Save, a create, a revoke) first asks you to type the environment's name. Letter case and surrounding spaces don't matter. Cancel or Esc sends nothing and keeps your edits. This guards against mistakes; it is not access control.

If the API can't be reached, or its database is down, a banner says so and lists keep what they last showed; saves wait until it's back.

## Build and test

```bash
npm run check   # typecheck, lint, tests, npm audit
npm run build   # writes dist/
```

On Windows, run the tests from a `C:\` path (for example in PowerShell). Started from a lower-case `c:\` working directory, Vitest loads its setup twice and every suite fails with "Vitest failed to find the runner".

## The typed API client

`src/api/schema.ts` is generated from `openapi/signalbox-api.json`, the API's own OpenAPI document. After an API contract change, with the API running:

```bash
npm run fetch:openapi && npm run generate:api
```

Commit both files: the diff shows exactly what changed in the contract.

Security notes are in [docs/threat-model.md](docs/threat-model.md). See [AGENTS.md](AGENTS.md) for conventions and [docs/sdlc.md](docs/sdlc.md) for how changes are made.
