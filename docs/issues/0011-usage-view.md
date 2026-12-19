# #0011 [Web] Show which flags are still used

Type: Story
Points: 3
Status: Done

## What changes and why

Signalbox Stage 8 spec D2. SDKs now report how often each flag is read. The admin shows it, so teams can spot flags nobody reads, or that only ever serve one value, and remove them from code.

## Acceptance criteria

- Given the flag list, then a **Last used** column reads "Just now", "2 min ago", "3 h ago", "3 days ago" or "Never", with an amber "Unused 7+ days" badge for `unused` flags and a blue "Serving one value" badge for `oneValue` flags.
- Given a flag's page, then a **Usage** card shows the last read, a 7-day bar chart (one bar per day, one colour per variation, named as the admin names variations, grey for defaults served) and one sentence on what the status means, such as "Every read for 7 days served **true**. If that's the final value, this flag can be removed from code."
- Given the list or the flag page stays open, then usage refreshes every 30 s.

## Self-review

- [x] `formatLastUsed`, `usageSentence`, `UsageBadge`, `UsageCard` and flag list tests, watched failing before the code existed
- [x] OpenAPI document and `schema.ts` regenerated from the API 0.8.0 build
- [x] Default MSW handlers answer usage and schedule reads, so every page test has them
- [x] `npm run check` green: 165 tests
- [x] Note: on this machine vitest must be started from a `C:\` path (an upper-case drive letter); from `c:\` it loads twice and every suite fails with "failed to find the runner"
