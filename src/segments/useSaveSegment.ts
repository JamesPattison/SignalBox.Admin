import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { segmentQueryKeys } from './segmentQueryKeys';

type Schemas = components['schemas'];

/** Saves a segment with the version it was read at, so a concurrent change gets a 409 instead of being overwritten. */
export function useSaveSegment(project: string, env: string, segmentKey: string): UseMutationResult<Schemas['SegmentResponse'], Error, Schemas['UpdateSegmentRequest']> {
  const { client } = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: Schemas['UpdateSegmentRequest']) => unwrap(await client.PUT(
      '/admin/v1/projects/{projectKey}/environments/{environmentKey}/segments/{segmentKey}',
      { params: { path: { projectKey: project, environmentKey: env, segmentKey } }, body },
    )),
    onSuccess: async (segment) => {
      queryClient.setQueryData(segmentQueryKeys.segment(project, env, segmentKey), segment);
      await queryClient.invalidateQueries({ queryKey: segmentQueryKeys.list(project, env) });
    },
  });
}
