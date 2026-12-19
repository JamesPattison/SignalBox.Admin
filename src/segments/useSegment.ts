import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { segmentQueryKeys } from './segmentQueryKeys';

/** One segment in the environment. */
export function useSegment(project: string, env: string, segmentKey: string): UseQueryResult<components['schemas']['SegmentResponse']> {
  const { client } = useApi();
  return useQuery({
    queryKey: segmentQueryKeys.segment(project, env, segmentKey),
    queryFn: async () => unwrap(await client.GET('/admin/v1/projects/{projectKey}/environments/{environmentKey}/segments/{segmentKey}', {
      params: { path: { projectKey: project, environmentKey: env, segmentKey } },
    })),
  });
}
