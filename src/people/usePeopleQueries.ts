import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { useCompanyKey } from '../company/useCompanyKey';
import type { Invitation, Member, Team } from './peopleTypes';

/** The company's members, with their teams. */
export function useMembers(): UseQueryResult<Member[]> {
  const { client } = useApi();
  const company = useCompanyKey();
  return useQuery({
    queryKey: ['people', company, 'members'],
    queryFn: async () => unwrap(await client.GET('/admin/v1/companies/{companyKey}/members', { params: { path: { companyKey: company } } })),
  });
}

/** The company's teams, with members and grants; Owners first. */
export function useTeams(): UseQueryResult<Team[]> {
  const { client } = useApi();
  const company = useCompanyKey();
  return useQuery({
    queryKey: ['people', company, 'teams'],
    queryFn: async () => unwrap(await client.GET('/admin/v1/companies/{companyKey}/teams', { params: { path: { companyKey: company } } })),
  });
}

/** The company's pending invitations. */
export function useInvitations(): UseQueryResult<Invitation[]> {
  const { client } = useApi();
  const company = useCompanyKey();
  return useQuery({
    queryKey: ['people', company, 'invitations'],
    queryFn: async () => unwrap(await client.GET('/admin/v1/companies/{companyKey}/invitations', { params: { path: { companyKey: company } } })),
  });
}
