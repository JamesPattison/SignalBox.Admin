# #0004 [Web] Create flags and edit their definition

Type: Story
Points: 3
Status: To Do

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

(Copied from `.github/pull_request_template.md` when the Story finishes.)
