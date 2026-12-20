import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { flagQueryKeys } from './flagQueryKeys';
import { useCompanyKey } from '../company/useCompanyKey';

/** Flags shown per page. */
export const FlagPageSize = 50;

/** One page of the environment's flags, keeping the last page on screen while the next loads. */
export function useFlagList(product: string, env: string, search: string, page: number): UseQueryResult<components['schemas']['PagedResponseOfFlagSummaryResponse']> {
  const { client } = useApi();
  const company = useCompanyKey();
  return useQuery({
    queryKey: flagQueryKeys.list(company, product, env, search, page),
    queryFn: async () => unwrap(await client.GET('/admin/v1/companies/{companyKey}/products/{productKey}/environments/{environmentKey}/flags', {
      params: {
        path: { companyKey: company, productKey: product, environmentKey: env },
        query: { ...(search === '' ? {} : { Search: search }), Page: page, PageSize: FlagPageSize },
      },
    })),
    placeholderData: keepPreviousData,
  });
}
