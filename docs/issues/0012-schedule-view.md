# #0012 [Web] Schedule flag changes and progressive rollouts

Type: Story
Points: 5
Status: Done

## What changes and why

Signalbox Stage 8 spec D4. The API can now apply a change to a flag at a set time, and raise a variation's share in steps. The admin gives that a screen, so a launch or a gradual rollout can be planned ahead and watched.

## Acceptance criteria

- Given a flag's page, then a **Schedule** card lists pending changes (local time, a description using variation names, and Cancel) and recent history (Applied, Failed with the reason, Cancelled). Cancelling a rollout step cancels its later steps too.
- Given **Schedule a change**, then a local date and time plus Turn on, Turn off or Serve a variation by default posts `{ runAt (UTC), on }` or `{ runAt, fallthrough }`.
- Given **Progressive rollout**, then the variation to roll out and the one it replaces (default: the current default variation, else the off variation), steps (preset 10, 25, 50, 100, editable), a start and an interval (1 minute, 15 minutes, 1 hour, 1 day) show a preview of every step in local time and post the plan. Steps that don't rise, or two equal variations, can't be saved. "Turn the flag on with the first step" is shown, checked, when the flag is off.
- Given the flag list, then a flag with a pending change shows a clock badge with its time ("Next: 14:00").
- Given Production, then every schedule write asks for the environment's name first.

## Self-review

- [x] `describeChange`, `buildRolloutSteps`/`parseRolloutPercents`, `toUtcIso` and 8 page tests (card, cancel, both dialogs, a falling-steps refusal, Production confirmation, list badge), watched failing before the code existed
- [x] A rollout step names only the rolled-out variation's share ("Serve on to 10%"); the card works out which variation that is from the plan's steps
- [x] `npm run check` green: 191 tests
- [x] CHANGELOG, version 0.3.0
