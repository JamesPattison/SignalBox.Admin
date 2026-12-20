import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { flagQueryKeys } from '../flags/flagQueryKeys';
import { useCompanyKey } from '../company/useCompanyKey';

/** One flag's scheduled changes: pending soonest first, then the 20 most recently finished. Refreshed every 30 s. */
export function useFlagSchedule(product: string, env: string, flagKey: string): UseQueryResult<components['schemas']['ScheduledChangeListResponse']> {
  const { client } = useApi();
  const company = useCompanyKey();
  return useQuery({
    queryKey: flagQueryKeys.flagSchedule(company, product, env, flagKey),
    queryFn: async () => unwrap(await client.GET('/admin/v1/companies/{companyKey}/products/{productKey}/environments/{environmentKey}/flags/{flagKey}/schedule', {
      params: { path: { companyKey: company, productKey: product, environmentKey: env, flagKey } },
    })),
    refetchInterval: 30_000,
  });
}
