import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { flagQueryKeys } from './flagQueryKeys';
import { useCompanyKey } from '../company/useCompanyKey';

/** One flag with its configuration in the environment; nothing is requested while `flagKey` is blank. */
export function useFlag(product: string, env: string, flagKey: string): UseQueryResult<components['schemas']['FlagResponse']> {
  const { client } = useApi();
  const company = useCompanyKey();
  return useQuery({
    queryKey: flagQueryKeys.flag(company, product, env, flagKey),
    queryFn: async () => unwrap(await client.GET('/admin/v1/companies/{companyKey}/products/{productKey}/environments/{environmentKey}/flags/{flagKey}', {
      params: { path: { companyKey: company, productKey: product, environmentKey: env, flagKey } },
    })),
    enabled: flagKey !== '',
  });
}
