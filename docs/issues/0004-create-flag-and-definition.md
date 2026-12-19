# #0004 [Web] Create flags and edit their definition

Type: Story
Points: 3
Status: Done

## What changes and why

Admins need to add flags and correct their name, description and variation values without touching the database. Creating a flag creates it, off, in every environment; editing the definition changes it across the project (kind and the number of variations are fixed by the API).

## Acceptance criteria

- Given the create dialog with kind Boolean, when it is submitted, then it posts variations `true` (`on`) and `false` (`off`) and opens the new flag.
- Given a key the API refuses, when the create is answered `400`, then the message shows under the key field.
- Given a flag, when its name is changed and saved, then the save carries the flag definition's version.
- Given a Json variation that isn't valid JSON, when it is entered, then the form says so and doesn't submit.

## Audit events

None in this repository (the API audits `FlagCreated` and `FlagUpdated`).

## Self-review

- [x] Typecheck and lint pass with zero warnings (`npm run typecheck`, `npm run lint`)
- [x] All tests pass (`npm test`): 94 passed (71 before; 23 new: 1 fieldErrors, 13 parseVariationValue, 5 CreateFlagDialog, 4 DefinitionEditor)
- [x] New behaviour has tests: every acceptance criterion above has at least one
- [x] No secrets or real data; a created client key is never stored, logged or put in the URL
- [x] `npm audit --omit=dev` reports no vulnerabilities
- [x] New packages are permissive (MIT, BSD, Apache-2.0) and recorded in `THIRD_PARTY_NOTICES`: none added
- [x] AGENTS.md conventions followed
- [x] `CHANGELOG.md` updated

Notes: the definition editor is its own page (`flags/:key/definition`) with its own snapshot, so it never competes with an unsaved targeting draft. A new Boolean flag's default variation is `off`; new flags are kept from browsers unless the box is ticked. A blank variation value is only marked once it's typed in or the API refuses it, so a fresh form isn't covered in errors.
