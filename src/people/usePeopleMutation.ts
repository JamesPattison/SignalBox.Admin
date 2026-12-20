import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';
import { useApi } from '../api/useApi';
import type { SignalboxClient } from '../api/client';
import { useCompanyKey } from '../company/useCompanyKey';

/**
 * A change to the company's people, teams, grants or invitations. Afterwards every people list and the person's own
 * access are refetched, since a team or grant change can change what they may do.
 */
export function usePeopleMutation<TVariables, TResult = unknown>(
  run: (client: SignalboxClient, companyKey: string, variables: TVariables) => Promise<TResult>,
): UseMutationResult<TResult, Error, TVariables> {
  const { client } = useApi();
  const company = useCompanyKey();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: TVariables) => run(client, company, variables),
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: ['people', company] });
      await queryClient.invalidateQueries({ queryKey: ['my-access', company] });
    },
  });
}
