# #0013 [Web] Sign-in, companies in routes and the company switcher

Type: Feature
Found by: Stage 9 plan
Status: Done

The admin signs people in and works per company, against API v0.9.1.

- The dev server proxies `/admin`, `/auth` and `/staff` to the API, so the session cookie is first-party. The API base URL defaults to the same origin.
- The API client sends the CSRF token from `/auth/me` on every write, and sends a signed-out person to sign-in with a return URL.
- `AuthGate`: a pending identity (signed in, no person) sees "You don't have access to Signalbox yet" with their email.
- Routes: `/` opens the only company, or lists them with the last used first. `/c/:company` lists products and their environments. Environment pages live under `/c/:company/p/:product/e/:env`.
- Every API path and query key includes the company. Projects are called products everywhere.
- Company switcher: alphabetical, a filter above 8 companies, "Staff view" on companies staff aren't in, and the last company is remembered. Plus the person's name, sign-out, and a staff-view banner.
