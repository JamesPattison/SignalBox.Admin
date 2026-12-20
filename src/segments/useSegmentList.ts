import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { segmentQueryKeys } from './segmentQueryKeys';
import { useCompanyKey } from '../company/useCompanyKey';

/** The environment's segments. */
export function useSegmentList(product: string, env: string): UseQueryResult<components['schemas']['ListSegmentsResponse']> {
  const { client } = useApi();
  const company = useCompanyKey();
  return useQuery({
    queryKey: segmentQueryKeys.list(company, product, env),
    queryFn: async () => unwrap(await client.GET('/admin/v1/companies/{companyKey}/products/{productKey}/environments/{environmentKey}/segments', {
      params: { path: { companyKey: company, productKey: product, environmentKey: env } },
    })),
  });
}
