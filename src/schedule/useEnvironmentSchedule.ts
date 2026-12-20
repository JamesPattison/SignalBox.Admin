import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { flagQueryKeys } from '../flags/flagQueryKeys';
import { useCompanyKey } from '../company/useCompanyKey';

/** Every pending scheduled change in the environment, soonest first. Refreshed every 30 s. */
export function useEnvironmentSchedule(product: string, env: string): UseQueryResult<components['schemas']['ScheduledChangeListResponse']> {
  const { client } = useApi();
  const company = useCompanyKey();
  return useQuery({
    queryKey: flagQueryKeys.schedule(company, product, env),
    queryFn: async () => unwrap(await client.GET('/admin/v1/companies/{companyKey}/products/{productKey}/environments/{environmentKey}/schedule', {
      params: { path: { companyKey: company, productKey: product, environmentKey: env } },
    })),
    refetchInterval: 30_000,
  });
}
