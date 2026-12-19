import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { flagQueryKeys } from '../flags/flagQueryKeys';

/** One flag's scheduled changes: pending soonest first, then the 20 most recently finished. Refreshed every 30 s. */
export function useFlagSchedule(project: string, env: string, flagKey: string): UseQueryResult<components['schemas']['ScheduledChangeListResponse']> {
  const { client } = useApi();
  return useQuery({
    queryKey: flagQueryKeys.flagSchedule(project, env, flagKey),
    queryFn: async () => unwrap(await client.GET('/admin/v1/projects/{projectKey}/environments/{environmentKey}/flags/{flagKey}/schedule', {
      params: { path: { projectKey: project, environmentKey: env, flagKey } },
    })),
    refetchInterval: 30_000,
  });
}
