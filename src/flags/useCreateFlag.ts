import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { useConfirmedWrite } from '../confirmation/useConfirmedWrite';
import { flagQueryKeys } from './flagQueryKeys';

type Schemas = components['schemas'];

/** Creates a flag (off, in every environment) and caches it so its page opens without another request. */
export function useCreateFlag(project: string, env: string): UseMutationResult<Schemas['FlagResponse'], Error, Schemas['CreateFlagRequest']> {
  const { client } = useApi();
  const confirmed = useConfirmedWrite(env);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: Schemas['CreateFlagRequest']) => confirmed(async (headers) => unwrap(await client.POST(
      '/admin/v1/projects/{projectKey}/environments/{environmentKey}/flags',
      { params: { path: { projectKey: project, environmentKey: env } }, body, headers },
    ))),
    onSuccess: async (flag) => {
      queryClient.setQueryData(flagQueryKeys.flag(project, env, flag.key), flag);
      await queryClient.invalidateQueries({ queryKey: flagQueryKeys.environment(project, env), refetchType: 'none' });
    },
  });
}
