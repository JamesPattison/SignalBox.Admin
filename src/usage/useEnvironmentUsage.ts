import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { flagQueryKeys } from '../flags/flagQueryKeys';
import { UsageRefreshMs } from './usageRefreshMs';

/** Every flag's last read and status in the environment, refreshed every 30 s. */
export function useEnvironmentUsage(project: string, env: string): UseQueryResult<components['schemas']['EnvironmentUsageResponse']> {
  const { client } = useApi();
  return useQuery({
    queryKey: flagQueryKeys.usage(project, env),
    queryFn: async () => unwrap(await client.GET('/admin/v1/projects/{projectKey}/environments/{environmentKey}/usage', {
      params: { path: { projectKey: project, environmentKey: env } },
    })),
    refetchInterval: UsageRefreshMs,
  });
}
