# #0015 [Web] People, teams, invitations and leaving a company

Type: Feature
Found by: Stage 9 plan
Status: Done

Owners and Admins manage their company's people in the admin.

- `/c/:company/people` (nav item "People", `members.manage`) has three tabs:
  - **Members**: name, email and teams, with remove after a confirm.
  - **Teams**: create, rename and delete; add and remove members; add and remove grants with a role picker (never Owner) and a scope (company, product, or product and environment). The Owners team is read-only except for its members.
  - **Invitations**: invite an email into chosen teams. The link is shown once with Copy ("This link is shown only once."). Pending invitations can be revoked.
- `/invite/:token` accepts an invitation. It needs a signed-in person or pending identity (a signed-out visitor goes to sign-in and comes back), then opens the company. Errors use the API's codes: a different email, expired, or not valid.
- "Leave {company}" in the header, after a confirm. The last Owner is told to add another Owner first.
- `describeApiError` explains `last_owner`, `owners_only`, `already_member`, the invitation codes and `key_in_use`.
