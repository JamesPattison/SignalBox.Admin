import type { SignalboxClient } from '../api/client';
import { unwrap } from '../api/unwrap';
import type { GrantRequest } from './peopleTypes';

/** The API calls behind the people screens; each throws an `ApiRequestError` on failure. */
export const peopleWrites = {
  removeMember: async (client: SignalboxClient, companyKey: string, personId: string) => {
    unwrap(await client.DELETE('/admin/v1/companies/{companyKey}/members/{personId}', { params: { path: { companyKey, personId } } }));
  },
  leave: async (client: SignalboxClient, companyKey: string) => {
    unwrap(await client.POST('/admin/v1/companies/{companyKey}/members/leave', { params: { path: { companyKey } } }));
  },
  createTeam: async (client: SignalboxClient, companyKey: string, name: string) =>
    unwrap(await client.POST('/admin/v1/companies/{companyKey}/teams', { params: { path: { companyKey } }, body: { name } })),
  renameTeam: async (client: SignalboxClient, companyKey: string, { teamId, name }: { teamId: string; name: string }) => {
    unwrap(await client.PUT('/admin/v1/companies/{companyKey}/teams/{teamId}', { params: { path: { companyKey, teamId } }, body: { name } }));
  },
  deleteTeam: async (client: SignalboxClient, companyKey: string, teamId: string) => {
    unwrap(await client.DELETE('/admin/v1/companies/{companyKey}/teams/{teamId}', { params: { path: { companyKey, teamId } } }));
  },
  addTeamMember: async (client: SignalboxClient, companyKey: string, { teamId, personId }: { teamId: string; personId: string }) => {
    unwrap(await client.POST('/admin/v1/companies/{companyKey}/teams/{teamId}/members', { params: { path: { companyKey, teamId } }, body: { personId } }));
  },
  removeTeamMember: async (client: SignalboxClient, companyKey: string, { teamId, personId }: { teamId: string; personId: string }) => {
    unwrap(await client.DELETE('/admin/v1/companies/{companyKey}/teams/{teamId}/members/{personId}', { params: { path: { companyKey, teamId, personId } } }));
  },
  addGrant: async (client: SignalboxClient, companyKey: string, { teamId, grant }: { teamId: string; grant: GrantRequest }) =>
    unwrap(await client.POST('/admin/v1/companies/{companyKey}/teams/{teamId}/grants', { params: { path: { companyKey, teamId } }, body: grant })),
  removeGrant: async (client: SignalboxClient, companyKey: string, { teamId, grantId }: { teamId: string; grantId: string }) => {
    unwrap(await client.DELETE('/admin/v1/companies/{companyKey}/teams/{teamId}/grants/{grantId}', { params: { path: { companyKey, teamId, grantId } } }));
  },
  createInvitation: async (client: SignalboxClient, companyKey: string, body: { email: string; teamIds: string[] }) =>
    unwrap(await client.POST('/admin/v1/companies/{companyKey}/invitations', { params: { path: { companyKey } }, body })),
  revokeInvitation: async (client: SignalboxClient, companyKey: string, invitationId: string) => {
    unwrap(await client.POST('/admin/v1/companies/{companyKey}/invitations/{invitationId}/revoke', { params: { path: { companyKey, invitationId } } }));
  },
};
