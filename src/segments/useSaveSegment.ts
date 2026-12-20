import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { useConfirmedWrite } from '../confirmation/useConfirmedWrite';
import { segmentQueryKeys } from './segmentQueryKeys';
import { useCompanyKey } from '../company/useCompanyKey';

type Schemas = components['schemas'];

/** Saves a segment with the version it was read at, so a concurrent change gets a 409 instead of being overwritten. */
export function useSaveSegment(product: string, env: string, segmentKey: string): UseMutationResult<Schemas['SegmentResponse'], Error, Schemas['UpdateSegmentRequest']> {
  const { client } = useApi();
  const company = useCompanyKey();
  const confirmed = useConfirmedWrite(env);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: Schemas['UpdateSegmentRequest']) => confirmed(async (headers) => unwrap(await client.PUT(
      '/admin/v1/companies/{companyKey}/products/{productKey}/environments/{environmentKey}/segments/{segmentKey}',
      { params: { path: { companyKey: company, productKey: product, environmentKey: env, segmentKey } }, body, headers },
    ))),
    onSuccess: async (segment) => {
      queryClient.setQueryData(segmentQueryKeys.segment(company, product, env, segmentKey), segment);
      await queryClient.invalidateQueries({ queryKey: segmentQueryKeys.list(company, product, env) });
    },
  });
}
