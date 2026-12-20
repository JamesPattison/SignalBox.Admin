import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { flagQueryKeys } from '../flags/flagQueryKeys';
import { UsageRefreshMs } from './usageRefreshMs';
import { useCompanyKey } from '../company/useCompanyKey';

/** Every flag's last read and status in the environment, refreshed every 30 s. */
export function useEnvironmentUsage(product: string, env: string): UseQueryResult<components['schemas']['EnvironmentUsageResponse']> {
  const { client } = useApi();
  const company = useCompanyKey();
  return useQuery({
    queryKey: flagQueryKeys.usage(company, product, env),
    queryFn: async () => unwrap(await client.GET('/admin/v1/companies/{companyKey}/products/{productKey}/environments/{environmentKey}/usage', {
      params: { path: { companyKey: company, productKey: product, environmentKey: env } },
    })),
    refetchInterval: UsageRefreshMs,
  });
}
