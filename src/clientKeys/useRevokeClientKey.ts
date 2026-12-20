import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { useConfirmedWrite } from '../confirmation/useConfirmedWrite';
import { clientKeyQueryKeys } from './clientKeyQueryKeys';
import { useCompanyKey } from '../company/useCompanyKey';

/** Revokes a client key by id, then refetches the list. */
export function useRevokeClientKey(product: string, env: string): UseMutationResult<components['schemas']['ClientKeyResponse'], Error, number> {
  const { client } = useApi();
  const company = useCompanyKey();
  const confirmed = useConfirmedWrite(env);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (clientKeyId: number) => confirmed(async (headers) => unwrap(await client.POST(
      '/admin/v1/companies/{companyKey}/products/{productKey}/environments/{environmentKey}/client-keys/{clientKeyId}/revoke',
      { params: { path: { companyKey: company, productKey: product, environmentKey: env, clientKeyId } }, headers },
    ))),
    onSettled: () => queryClient.invalidateQueries({ queryKey: clientKeyQueryKeys.list(company, product, env) }),
  });
}
