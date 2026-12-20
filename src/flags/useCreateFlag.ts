import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { useConfirmedWrite } from '../confirmation/useConfirmedWrite';
import { flagQueryKeys } from './flagQueryKeys';
import { useCompanyKey } from '../company/useCompanyKey';

type Schemas = components['schemas'];

/** Creates a flag (off, in every environment) and caches it so its page opens without another request. */
export function useCreateFlag(product: string, env: string): UseMutationResult<Schemas['FlagResponse'], Error, Schemas['CreateFlagRequest']> {
  const { client } = useApi();
  const company = useCompanyKey();
  const confirmed = useConfirmedWrite(env);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: Schemas['CreateFlagRequest']) => confirmed(async (headers) => unwrap(await client.POST(
      '/admin/v1/companies/{companyKey}/products/{productKey}/environments/{environmentKey}/flags',
      { params: { path: { companyKey: company, productKey: product, environmentKey: env } }, body, headers },
    ))),
    onSuccess: async (flag) => {
      queryClient.setQueryData(flagQueryKeys.flag(company, product, env, flag.key), flag);
      await queryClient.invalidateQueries({ queryKey: flagQueryKeys.environment(company, product, env), refetchType: 'none' });
    },
  });
}
