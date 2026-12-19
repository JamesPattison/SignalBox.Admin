import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { flagQueryKeys } from '../flags/flagQueryKeys';

/** Every pending scheduled change in the environment, soonest first. Refreshed every 30 s. */
export function useEnvironmentSchedule(project: string, env: string): UseQueryResult<components['schemas']['ScheduledChangeListResponse']> {
  const { client } = useApi();
  return useQuery({
    queryKey: flagQueryKeys.schedule(project, env),
    queryFn: async () => unwrap(await client.GET('/admin/v1/projects/{projectKey}/environments/{environmentKey}/schedule', {
      params: { path: { projectKey: project, environmentKey: env } },
    })),
    refetchInterval: 30_000,
  });
}
