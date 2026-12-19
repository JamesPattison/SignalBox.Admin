# Signalbox admin UI

The admin UI for **Signalbox**, Pattisoft's self-hosted feature flag service: manage flags, segments and keys per environment, and read the audit log. It's a React + Vite app that calls the Signalbox API's `/admin/v1` endpoints.

The API, the product docs and the end-to-end demo instructions are in the `signalbox-api` repository (`../Api`).

## Prerequisites

- Node.js 22.12 or later
- The Signalbox API running locally on `http://localhost:5080` (see `../Api/README.md`)

## Run

```bash
cp .env.example .env   # once; points the UI at the API
npm ci
npm run dev            # http://localhost:5173
```

Locally the API signs every admin call in as `dev@signalbox.local`, so there's no sign-in screen.

## Screens

Every screen works on one project and environment, chosen in the header (`/:project/:env/...`).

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

## The typed API client

`src/api/schema.ts` is generated from `openapi/signalbox-api.json`, the API's own OpenAPI document. After an API contract change, with the API running:

```bash
npm run fetch:openapi && npm run generate:api
```

Commit both files: the diff shows exactly what changed in the contract.

Security notes are in [docs/threat-model.md](docs/threat-model.md). See [AGENTS.md](AGENTS.md) for conventions and [docs/sdlc.md](docs/sdlc.md) for how changes are made.
