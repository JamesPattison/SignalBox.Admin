import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { useConfirmedWrite } from '../confirmation/useConfirmedWrite';
import { flagQueryKeys } from '../flags/flagQueryKeys';

type Schemas = components['schemas'];

/** Schedules one change to a flag; Production asks for confirmation first. */
export function useCreateScheduledChange(project: string, env: string, flagKey: string): UseMutationResult<Schemas['ScheduledChangeResponse'], Error, Schemas['CreateScheduledChangeRequest']> {
  const { client } = useApi();
  const confirmed = useConfirmedWrite(env);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body) => confirmed(async (headers) => unwrap(await client.POST('/admin/v1/projects/{projectKey}/environments/{environmentKey}/flags/{flagKey}/schedule', {
      params: { path: { projectKey: project, environmentKey: env, flagKey } },
      headers,
      body,
    }))),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: flagQueryKeys.environment(project, env) }),
  });
}
