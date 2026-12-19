# #0009 [Web] Create server SDK keys

Type: Story
Points: 2
Status: Done

## What changes and why

The API now has server keys (`sbs_…`) for the .NET server SDK, which downloads the whole flag snapshot. Admins need to create and see them next to browser keys. The page is renamed Keys, the list shows each key's kind, and the create dialog asks which kind to make. A server key has no allowed origins and is a secret, so the dialog says to keep it out of browser apps.

## Acceptance criteria

- Given the keys page, when it loads, then each row shows its kind (Browser or Server), and a server key's origins read "None: server keys work only outside browsers".
- Given the New key dialog, when it opens, then Browser (client) key is chosen and the request sends `kind: "client"` with the origins.
- Given Server SDK key is chosen, then the origins field is hidden, a warning says never to put the key in a browser app, and the request sends `kind: "server"` with no origins.
- Given the nav, then the link reads Keys.

## Audit events

None in the UI. The API writes ClientKeyCreated as before.

## Self-review

- [x] Typecheck and lint pass with zero warnings
- [x] All tests pass (`npm run check`): 134 passed (130 before; 4 new tests that failed first, 3 existing tests updated for the second fixture key and the `kind` field)
- [x] No secrets or real data (the fixture server key has a prefix only)
- [x] `CHANGELOG.md` updated
