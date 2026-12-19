import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { flagQueryKeys } from '../flags/flagQueryKeys';
import { UsageRefreshMs } from './usageRefreshMs';

/** One flag's last 7 days of reads per variation, refreshed every 30 s. */
export function useFlagUsage(project: string, env: string, flagKey: string): UseQueryResult<components['schemas']['FlagUsageResponse']> {
  const { client } = useApi();
  return useQuery({
    queryKey: flagQueryKeys.flagUsage(project, env, flagKey),
    queryFn: async () => unwrap(await client.GET('/admin/v1/projects/{projectKey}/environments/{environmentKey}/flags/{flagKey}/usage', {
      params: { path: { projectKey: project, environmentKey: env, flagKey } },
    })),
    refetchInterval: UsageRefreshMs,
  });
}
