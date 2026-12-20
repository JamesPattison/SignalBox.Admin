import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { useConfirmedWrite } from '../confirmation/useConfirmedWrite';
import { flagQueryKeys } from './flagQueryKeys';
import { useCompanyKey } from '../company/useCompanyKey';

/** What to toggle: a flag key and the state to set. */
export interface ToggleRequest {
  /** The flag. */
  flagKey: string;
  /** Whether it should be on. */
  on: boolean;
}

/**
 * Turns a flag on or off in the environment: reads its configuration, then saves it with only `on` changed and the
 * version read, so a concurrent change gets a 409 instead of being overwritten.
 */
export function useToggleFlag(product: string, env: string): UseMutationResult<unknown, Error, ToggleRequest> {
  const { client } = useApi();
  const company = useCompanyKey();
  const confirmed = useConfirmedWrite(env);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ flagKey, on }: ToggleRequest) => confirmed(async (headers) => {
      const path = { companyKey: company, productKey: product, environmentKey: env, flagKey };
      const flag = unwrap(await client.GET('/admin/v1/companies/{companyKey}/products/{productKey}/environments/{environmentKey}/flags/{flagKey}', { params: { path } }));
      return unwrap(await client.PUT('/admin/v1/companies/{companyKey}/products/{productKey}/environments/{environmentKey}/flags/{flagKey}/configuration', {
        params: { path },
        headers,
        body: { configuration: { ...flag.configuration, on }, clientSideAvailable: flag.clientSideAvailable, expectedVersion: flag.version },
      }));
    }),
    onSettled: () => queryClient.invalidateQueries({ queryKey: flagQueryKeys.environment(company, product, env) }),
  });
}
