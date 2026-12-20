import type { components } from '../api/schema';

type Schemas = components['schemas'];

/** A company member with their teams. */
export type Member = Schemas['MemberResponse'];
/** A team with its members and grants. */
export type Team = Schemas['TeamResponse'];
/** A role a team holds at a scope. */
export type Grant = Schemas['GrantResponse'];
/** A pending invitation. */
export type Invitation = Schemas['InvitationResponse'];
/** A new grant. */
export type GrantRequest = Schemas['AddGrantRequest'];

/** The roles a grant can give, as the API names them. Owner comes only from the Owners team. */
export const GrantRoles = [
  { value: 'admin', label: 'Admin' },
  { value: 'editor', label: 'Editor' },
  { value: 'viewer', label: 'Viewer' },
] as const;
