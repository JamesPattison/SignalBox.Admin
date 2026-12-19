import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { clientKeyQueryKeys } from './clientKeyQueryKeys';

/** The environment's client keys. */
export function useClientKeys(project: string, env: string): UseQueryResult<components['schemas']['ListClientKeysResponse']> {
  const { client } = useApi();
  return useQuery({
    queryKey: clientKeyQueryKeys.list(project, env),
    queryFn: async () => unwrap(await client.GET('/admin/v1/projects/{projectKey}/environments/{environmentKey}/client-keys', {
      params: { path: { projectKey: project, environmentKey: env } },
    })),
  });
}
