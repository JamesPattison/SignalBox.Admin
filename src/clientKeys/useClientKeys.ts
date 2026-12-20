import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { clientKeyQueryKeys } from './clientKeyQueryKeys';
import { useCompanyKey } from '../company/useCompanyKey';

/** The environment's client keys. */
export function useClientKeys(product: string, env: string): UseQueryResult<components['schemas']['ListClientKeysResponse']> {
  const { client } = useApi();
  const company = useCompanyKey();
  return useQuery({
    queryKey: clientKeyQueryKeys.list(company, product, env),
    queryFn: async () => unwrap(await client.GET('/admin/v1/companies/{companyKey}/products/{productKey}/environments/{environmentKey}/client-keys', {
      params: { path: { companyKey: company, productKey: product, environmentKey: env } },
    })),
  });
}
