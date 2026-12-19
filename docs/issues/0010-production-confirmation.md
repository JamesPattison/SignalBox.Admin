# #0010 [Web] Confirm changes to Production by typing its name

Type: Story
Points: 3
Status: Done

## What changes and why

The API now refuses writes to a protected environment (the Demo's Production) unless they carry `X-Confirm-Environment` (428 "Confirm the environment"). The admin UI makes that a deliberate step: a red strip says the environment needs confirmation, and each change asks the person to type the environment's name before it is sent. It guards against changing Production by mistake; it is not access control.

## Acceptance criteria

- Given Production is selected, then a strip reads "Production: changes need confirmation"; Development shows no strip.
- Given Production, when any change is made (flag switch, configuration or definition Save, flag or segment create, segment Save, key create or revoke), then a dialog says "You're changing **Production**. Type Production to confirm." and nothing is sent yet.
- Then **Save to Production** is enabled only when the typed text equals the name, ignoring letter case and surrounding spaces ("prod" doesn't count).
- When confirmed, the write is sent with `X-Confirm-Environment: prod` and the dialog closes.
- When Cancel or Esc is pressed, nothing is sent, no error is shown, and the edits stay.
- Given Development, changes are sent at once without the header.
- Given the projects list doesn't know an environment is protected, when the API answers 428, then the same dialog opens (with the name from the answer) and the write is sent again with the header once confirmed.

## Audit events

None new. The API writes the usual events for a confirmed write.

## Self-review

- [x] Typecheck and lint pass with zero warnings
- [x] All tests pass (`npm run check`): 145 passed (134 before; 11 new, of which 9 failed first and 2 guard Development's unchanged behaviour)
- [x] Live check against the running API: in Production, new-checkout turned on with confirmation, then off again with confirmation
- [x] No secrets or real data
- [x] `CHANGELOG.md` updated
