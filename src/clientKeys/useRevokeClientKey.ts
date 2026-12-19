import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { useConfirmedWrite } from '../confirmation/useConfirmedWrite';
import { clientKeyQueryKeys } from './clientKeyQueryKeys';

/** Revokes a client key by id, then refetches the list. */
export function useRevokeClientKey(project: string, env: string): UseMutationResult<components['schemas']['ClientKeyResponse'], Error, number> {
  const { client } = useApi();
  const confirmed = useConfirmedWrite(env);
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (clientKeyId: number) => confirmed(async (headers) => unwrap(await client.POST(
      '/admin/v1/projects/{projectKey}/environments/{environmentKey}/client-keys/{clientKeyId}/revoke',
      { params: { path: { projectKey: project, environmentKey: env, clientKeyId } }, headers },
    ))),
    onSettled: () => queryClient.invalidateQueries({ queryKey: clientKeyQueryKeys.list(project, env) }),
  });
}
