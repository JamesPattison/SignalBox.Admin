# #0007 [Web] Show the audit log with before and after

Type: Story
Points: 3
Status: To Do

## What changes and why

Demo step 5: "the audit log shows each change, who made it, and a before/after diff". The audit page lists the environment's events newest first with time, actor, event and description, and expands each into a line diff of the entity before and after.

## Acceptance criteria

- Given the Demo audit log, when it opens, then each entry shows its local time, actor, event, entity and description.
- Given an entry that turned a flag off, when it is expanded, then the diff shows `"on": true` removed and `"on": false` added.
- Given two documents that differ only in key order, when they are compared, then no change is shown.
- Given more than one page, when Next is used, then page 2 is requested.

## Audit events

None.

## Self-review

(Copied from `.github/pull_request_template.md` when the Story finishes.)
