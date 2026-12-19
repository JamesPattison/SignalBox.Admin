# #0003 [Web] Edit a flag's targeting in an environment

Type: Story
Points: 8
Status: Done

## What changes and why

Demo steps 3 and 4 raise a rollout from 25% to 50% and add the rule "country is GB". The flag page edits one environment's configuration: on/off, the off variation, the default (fallthrough) serve as a variation or percentage rollout, rules with clauses, individual targets, prerequisites and whether browsers get the flag. Saves carry the version read; a `409` keeps the edits and offers to reload; `400` field errors appear next to the field.

## Acceptance criteria

- Given `new-checkout`'s 25/75 rollout, when the first percentage is changed to 50 and the second to 50, then the save sends weights 5000 and 5000.
- Given `banner-text`, when a rule "country is one of GB" serving a chosen variation is added and saved, then the save sends that rule with an `in` clause on `country` with values `["GB"]`.
- Given percentages that don't add up to 100, when they are edited, then Save is disabled and the remaining percentage is shown.
- Given someone else saved first, when Save is answered `409`, then the edits stay on screen and "Reload latest" is offered.
- Given a `400` naming a clause's values, when it arrives, then the message shows under that clause; messages for paths no field shows appear in a summary.
- Given a `segmentMatch` clause, when its values are chosen, then the environment's segments are offered.

## Audit events

None in this repository (the API audits each save as `FlagConfigUpdated`).

## Self-review

- [x] Typecheck and lint pass with zero warnings (`npm run typecheck`, `npm run lint`)
- [x] All tests pass (`npm test`): 71 passed (25 before; 46 new: 35 pure helper tests, 11 editor tests)
- [x] New behaviour has tests: every acceptance criterion above has at least one
- [x] No secrets or real data; a created client key is never stored, logged or put in the URL
- [x] `npm audit --omit=dev` reports no vulnerabilities
- [x] New packages are permissive (MIT, BSD, Apache-2.0) and recorded in `THIRD_PARTY_NOTICES`: none added
- [x] AGENTS.md conventions followed
- [x] `CHANGELOG.md` updated

Notes: the editor snapshots the flag at mount so a background refetch never replaces a draft; it remounts only after a save or Reload latest. The in operator gets a value-type choice (text, number, true or false), text by default. Dates accept the API's ISO forms or Unix epoch milliseconds (digits only). Prerequisite flags are typed with suggestions from a search of the environment's flags, so environments with more than one page of flags still work.
