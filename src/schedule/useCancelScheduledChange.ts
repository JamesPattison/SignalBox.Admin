import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { useConfirmedWrite } from '../confirmation/useConfirmedWrite';
import { flagQueryKeys } from '../flags/flagQueryKeys';
import { useCompanyKey } from '../company/useCompanyKey';

/** Which change to cancel, and whether to cancel the later steps of its rollout too. */
export interface CancelRequest {
  id: number;
  laterSteps: boolean;
}

/** Cancels a pending scheduled change; Production asks for confirmation first. */
export function useCancelScheduledChange(product: string, env: string, flagKey: string): UseMutationResult<components['schemas']['ScheduledChangeListResponse'], Error, CancelRequest> {
  const { client } = useApi();
  const company = useCompanyKey();
  const confirmed = useConfirmedWrite(env);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, laterSteps }) => confirmed(async (headers) => unwrap(await client.POST('/admin/v1/companies/{companyKey}/products/{productKey}/environments/{environmentKey}/flags/{flagKey}/schedule/{scheduledChangeId}/cancel', {
      params: { path: { companyKey: company, productKey: product, environmentKey: env, flagKey, scheduledChangeId: id } },
      headers,
      body: { laterSteps },
    }))),
    onSettled: () => queryClient.invalidateQueries({ queryKey: flagQueryKeys.environment(company, product, env) }),
  });
}
