import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { segmentQueryKeys } from './segmentQueryKeys';
import { useCompanyKey } from '../company/useCompanyKey';

/** One segment in the environment. */
export function useSegment(product: string, env: string, segmentKey: string): UseQueryResult<components['schemas']['SegmentResponse']> {
  const { client } = useApi();
  const company = useCompanyKey();
  return useQuery({
    queryKey: segmentQueryKeys.segment(company, product, env, segmentKey),
    queryFn: async () => unwrap(await client.GET('/admin/v1/companies/{companyKey}/products/{productKey}/environments/{environmentKey}/segments/{segmentKey}', {
      params: { path: { companyKey: company, productKey: product, environmentKey: env, segmentKey } },
    })),
  });
}
