import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { segmentQueryKeys } from './segmentQueryKeys';

/** The environment's segments. */
export function useSegmentList(project: string, env: string): UseQueryResult<components['schemas']['ListSegmentsResponse']> {
  const { client } = useApi();
  return useQuery({
    queryKey: segmentQueryKeys.list(project, env),
    queryFn: async () => unwrap(await client.GET('/admin/v1/projects/{projectKey}/environments/{environmentKey}/segments', {
      params: { path: { projectKey: project, environmentKey: env } },
    })),
  });
}
