import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { flagQueryKeys } from './flagQueryKeys';

type Schemas = components['schemas'];

/**
 * Saves a flag's configuration in the environment with the version it was read at, so a concurrent change gets a 409
 * instead of being overwritten. The saved flag replaces the cached one before the environment's lists refresh.
 */
export function useSaveFlagConfig(project: string, env: string, flagKey: string): UseMutationResult<Schemas['FlagResponse'], Error, Schemas['UpdateFlagConfigRequest']> {
  const { client } = useApi();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: Schemas['UpdateFlagConfigRequest']) => unwrap(await client.PUT(
      '/admin/v1/projects/{projectKey}/environments/{environmentKey}/flags/{flagKey}/configuration',
      { params: { path: { projectKey: project, environmentKey: env, flagKey } }, body },
    )),
    onSuccess: async (flag) => {
      queryClient.setQueryData(flagQueryKeys.flag(project, env, flagKey), flag);
      await queryClient.invalidateQueries({ queryKey: flagQueryKeys.environment(project, env), refetchType: 'none' });
    },
  });
}
