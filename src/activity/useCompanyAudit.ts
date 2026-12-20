import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { useCompanyKey } from '../company/useCompanyKey';

/** Events shown per page. */
export const ActivityPageSize = 50;

/** One page of the company's audit log, newest first: people, teams, grants, products and flags. */
export function useCompanyAudit(page: number): UseQueryResult<components['schemas']['PagedResponseOfAuditEventResponse']> {
  const { client } = useApi();
  const company = useCompanyKey();
  return useQuery({
    queryKey: ['company-audit', company, page],
    queryFn: async () => unwrap(await client.GET('/admin/v1/companies/{companyKey}/audit', {
      params: { path: { companyKey: company }, query: { page, pageSize: ActivityPageSize } },
    })),
    placeholderData: keepPreviousData,
  });
}
