import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { useCompanyKey } from '../company/useCompanyKey';

/** The company's products the person can see, each with the environments where they can read flags. */
export function useProducts(companyKey?: string): UseQueryResult<components['schemas']['ProductResponse'][]> {
  const { client } = useApi();
  const routeCompany = useCompanyKey();
  const company = companyKey ?? routeCompany;
  return useQuery({
    queryKey: ['products', company],
    queryFn: async () => unwrap(await client.GET('/admin/v1/companies/{companyKey}/products', { params: { path: { companyKey: company } } })).items,
    enabled: company !== '',
  });
}
