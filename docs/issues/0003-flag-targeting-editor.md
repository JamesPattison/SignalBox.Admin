# #0003 [Web] Edit a flag's targeting in an environment

Type: Story
Points: 8
Status: To Do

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

(Copied from `.github/pull_request_template.md` when the Story finishes.)
