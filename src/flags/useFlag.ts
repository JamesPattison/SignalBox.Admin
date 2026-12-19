import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { flagQueryKeys } from './flagQueryKeys';

/** One flag with its configuration in the environment; nothing is requested while `flagKey` is blank. */
export function useFlag(project: string, env: string, flagKey: string): UseQueryResult<components['schemas']['FlagResponse']> {
  const { client } = useApi();
  return useQuery({
    queryKey: flagQueryKeys.flag(project, env, flagKey),
    queryFn: async () => unwrap(await client.GET('/admin/v1/projects/{projectKey}/environments/{environmentKey}/flags/{flagKey}', {
      params: { path: { projectKey: project, environmentKey: env, flagKey } },
    })),
    enabled: flagKey !== '',
  });
}
