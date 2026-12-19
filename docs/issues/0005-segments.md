# #0005 [Web] Manage segments

Type: Story
Points: 3
Status: To Do

## What changes and why

Segments (such as `beta-testers`) group evaluation contexts for `segmentMatch` rules. Admins list, create and edit an environment's segments: included keys, excluded keys and rules.

## Acceptance criteria

- Given the Demo `dev` environment, when the segment list opens, then it shows `beta-testers`.
- Given a segment, when a key is added to Included and saved, then the save carries the segment's version.
- Given someone else saved first, when Save is answered `409`, then the edits stay and "Reload latest" is offered.
- Given a segment rule, when its op is chosen, then `segmentMatch` is not offered.

## Audit events

None in this repository (the API audits `SegmentCreated` and `SegmentUpdated`).

## Self-review

(Copied from `.github/pull_request_template.md` when the Story finishes.)
