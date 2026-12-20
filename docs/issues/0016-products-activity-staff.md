# #0016 [Web] Product settings, activity, staff page and release 0.4.0

Type: Feature
Found by: Stage 9 plan
Status: Done

The rest of the Stage 9 admin: product and company settings, the company's activity, and the staff page.

- Products page (`/c/:company`): **New product** (`products.create`) opens a dialog with a name, a key and environments (Development, and Production requiring confirmation, by default); it opens the new product's first environment. Each product card links to **Settings**.
- Product settings (`/c/:company/p/:product/settings`, `product.manage`): rename the product, and add an environment (it starts with every flag off).
- Company settings (`/c/:company/settings`, `company.manage`): rename the company.
- Activity (`/c/:company/activity`, `audit.read` company-wide): the company's audit log across products; staff actions carry a **Staff** badge.
- Staff (`/staff`, staff only): every company with its member count, and **Create company**, then **Invite the first Owner** (opens the company's Invitations tab).
- `canIn` reads the company list when no product is given or the capability is company-level.
- README: sign-in through the dev picker and its people, the Vite proxy (no `.env` needed), the screens and routes.
- Release 0.4.0.
