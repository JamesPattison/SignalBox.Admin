import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { flagQueryKeys } from '../flags/flagQueryKeys';
import { UsageRefreshMs } from './usageRefreshMs';
import { useCompanyKey } from '../company/useCompanyKey';

/** One flag's last 7 days of reads per variation, refreshed every 30 s. */
export function useFlagUsage(product: string, env: string, flagKey: string): UseQueryResult<components['schemas']['FlagUsageResponse']> {
  const { client } = useApi();
  const company = useCompanyKey();
  return useQuery({
    queryKey: flagQueryKeys.flagUsage(company, product, env, flagKey),
    queryFn: async () => unwrap(await client.GET('/admin/v1/companies/{companyKey}/products/{productKey}/environments/{environmentKey}/flags/{flagKey}/usage', {
      params: { path: { companyKey: company, productKey: product, environmentKey: env, flagKey } },
    })),
    refetchInterval: UsageRefreshMs,
  });
}
