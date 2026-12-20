import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { useCompanyKey } from '../company/useCompanyKey';

/** The signed-in person's capabilities in a company. */
export type MyAccess = components['schemas']['MyAccessResponse'];

/** Your capabilities in the route's company: company-wide, then per product and environment. */
export function useMyAccess(): UseQueryResult<MyAccess> {
  const { client } = useApi();
  const company = useCompanyKey();
  return useQuery({
    queryKey: ['my-access', company],
    queryFn: async () => unwrap(await client.GET('/admin/v1/companies/{companyKey}/my-access', { params: { path: { companyKey: company } } })),
    enabled: company !== '',
    staleTime: 60_000,
  });
}
