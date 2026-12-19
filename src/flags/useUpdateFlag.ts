import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { useConfirmedWrite } from '../confirmation/useConfirmedWrite';
import { flagQueryKeys } from './flagQueryKeys';

type Schemas = components['schemas'];

/**
 * Saves a flag's definition (name, description, variations), which is shared by every environment, with the
 * definition's version so a concurrent change gets a 409. Other environments' cached copies are marked stale.
 */
export function useUpdateFlag(project: string, env: string, flagKey: string): UseMutationResult<Schemas['FlagResponse'], Error, Schemas['UpdateFlagRequest']> {
  const { client } = useApi();
  const confirmed = useConfirmedWrite(env);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: Schemas['UpdateFlagRequest']) => confirmed(async (headers) => unwrap(await client.PUT(
      '/admin/v1/projects/{projectKey}/environments/{environmentKey}/flags/{flagKey}',
      { params: { path: { projectKey: project, environmentKey: env, flagKey } }, body, headers },
    ))),
    onSuccess: async (flag) => {
      queryClient.setQueryData(flagQueryKeys.flag(project, env, flagKey), flag);
      await queryClient.invalidateQueries({ queryKey: ['flags', project], refetchType: 'none' });
    },
  });
}
