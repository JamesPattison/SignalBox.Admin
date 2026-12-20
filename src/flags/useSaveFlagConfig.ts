import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { useConfirmedWrite } from '../confirmation/useConfirmedWrite';
import { flagQueryKeys } from './flagQueryKeys';
import { useCompanyKey } from '../company/useCompanyKey';

type Schemas = components['schemas'];

/**
 * Saves a flag's configuration in the environment with the version it was read at, so a concurrent change gets a 409
 * instead of being overwritten. The saved flag replaces the cached one before the environment's lists refresh.
 */
export function useSaveFlagConfig(product: string, env: string, flagKey: string): UseMutationResult<Schemas['FlagResponse'], Error, Schemas['UpdateFlagConfigRequest']> {
  const { client } = useApi();
  const company = useCompanyKey();
  const confirmed = useConfirmedWrite(env);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: Schemas['UpdateFlagConfigRequest']) => confirmed(async (headers) => unwrap(await client.PUT(
      '/admin/v1/companies/{companyKey}/products/{productKey}/environments/{environmentKey}/flags/{flagKey}/configuration',
      { params: { path: { companyKey: company, productKey: product, environmentKey: env, flagKey } }, body, headers },
    ))),
    onSuccess: async (flag) => {
      queryClient.setQueryData(flagQueryKeys.flag(company, product, env, flagKey), flag);
      await queryClient.invalidateQueries({ queryKey: flagQueryKeys.environment(company, product, env), refetchType: 'none' });
    },
  });
}
