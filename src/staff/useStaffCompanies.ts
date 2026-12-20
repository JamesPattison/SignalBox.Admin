import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult, UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';

/** A company in the staff list. */
export type StaffCompany = components['schemas']['StaffCompanyResponse'];

/** Every company with its member count (staff only). */
export function useStaffCompanies(): UseQueryResult<StaffCompany[]> {
  const { client } = useApi();
  return useQuery({ queryKey: ['staff-companies'], queryFn: async () => unwrap(await client.GET('/staff/v1/companies')) });
}

/** Creates a company with an empty Owners team; staff then invite its first Owner. */
export function useCreateCompany(): UseMutationResult<StaffCompany, Error, { key: string; name: string }> {
  const { client } = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: { key: string; name: string }) => unwrap(await client.POST('/staff/v1/companies', { body })),
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: ['staff-companies'] });
      await queryClient.invalidateQueries({ queryKey: ['me'] });
    },
  });
}
