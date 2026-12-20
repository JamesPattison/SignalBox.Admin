# #0017 [Web] Reloading the Staff page reaches the admin and release 0.4.1

Type: Feature
Found by: Stage 9 plan
Status: Done

Found in the Stage 9 whole-system check: reloading `http://localhost:5173/staff` failed, because the dev server proxied every path starting with `/staff` to the API, and the API has nothing at `/staff` (its staff routes are under `/staff/v1/`).

- The dev and preview proxies now match `/admin/`, `/auth/` and `/staff/`, with the trailing slash, so the admin's own `/staff` page reaches the app.
- `test/config/devProxy.test.ts` checks that no proxy prefix catches one of the admin's pages.
- Release 0.4.1.
