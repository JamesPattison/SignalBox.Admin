# #0014 [Web] Capability-aware screens with Can

Type: Feature
Found by: Stage 9 plan
Status: Done

The admin shows only what the signed-in person may do. The API still enforces every capability.

- `src/access`: `useMyAccess` (GET `my-access`), the `Capability` type taken from the OpenAPI enum, each capability's level, `useCan(capability, place?)` (defaults to the route's product and environment; false while loading) and `<Can>`.
- Gated:
  - New flag and Edit definition need `flags.create`.
  - Flag toggles, the flag save bar and segment create/save need `flags.write`.
  - Schedule, rollout and cancel need `flags.schedule`.
  - The Keys nav item and page need `keys.manage`; the Audit log nav item needs `audit.read`.
- Without `flags.write`, the save bar says "You can view this flag but not change it here." and Save is disabled.
- A 403 `missing_capability` shows "You don't have permission to {what the capability allows}."
