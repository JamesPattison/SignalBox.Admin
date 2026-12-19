# Signalbox admin UI

The admin UI for **Signalbox**, Pattisoft's self-hosted feature flag service: manage flags, segments and client keys per environment, and read the audit log. It's a React + Vite app that calls the Signalbox API's `/admin/v1` endpoints.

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

See [AGENTS.md](AGENTS.md) for conventions and [docs/sdlc.md](docs/sdlc.md) for how changes are made.
