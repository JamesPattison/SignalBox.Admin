import { useMutation, useQueryClient } from '@tanstack/react-query';
import type { UseMutationResult } from '@tanstack/react-query';
import type { SignalboxClient } from '../api/client';
import { useApi } from '../api/useApi';
import { useCompanyKey } from '../company/useCompanyKey';

/** A change to the company or its products. Afterwards the products, access and `/auth/me` (company names) are refetched. */
export function useCompanyMutation<TVariables, TResult = unknown>(
  run: (client: SignalboxClient, companyKey: string, variables: TVariables) => Promise<TResult>,
): UseMutationResult<TResult, Error, TVariables> {
  const { client } = useApi();
  const company = useCompanyKey();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (variables: TVariables) => run(client, company, variables),
    onSettled: async () => {
      await queryClient.invalidateQueries({ queryKey: ['products', company] });
      await queryClient.invalidateQueries({ queryKey: ['my-access', company] });
      await queryClient.invalidateQueries({ queryKey: ['me'] });
    },
  });
}
