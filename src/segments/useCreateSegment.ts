import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { useConfirmedWrite } from '../confirmation/useConfirmedWrite';
import { segmentQueryKeys } from './segmentQueryKeys';
import { useCompanyKey } from '../company/useCompanyKey';

type Schemas = components['schemas'];

/** Creates a segment in the environment and caches it so its page opens without another request. */
export function useCreateSegment(product: string, env: string): UseMutationResult<Schemas['SegmentResponse'], Error, Schemas['CreateSegmentRequest']> {
  const { client } = useApi();
  const company = useCompanyKey();
  const confirmed = useConfirmedWrite(env);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: Schemas['CreateSegmentRequest']) => confirmed(async (headers) => unwrap(await client.POST(
      '/admin/v1/companies/{companyKey}/products/{productKey}/environments/{environmentKey}/segments',
      { params: { path: { companyKey: company, productKey: product, environmentKey: env } }, body, headers },
    ))),
    onSuccess: async (segment) => {
      queryClient.setQueryData(segmentQueryKeys.segment(company, product, env, segment.key), segment);
      await queryClient.invalidateQueries({ queryKey: segmentQueryKeys.list(company, product, env) });
    },
  });
}
