import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { flagQueryKeys } from './flagQueryKeys';

/** Flags shown per page. */
export const FlagPageSize = 50;

/** One page of the environment's flags, keeping the last page on screen while the next loads. */
export function useFlagList(project: string, env: string, search: string, page: number): UseQueryResult<components['schemas']['PagedResponseOfFlagSummaryResponse']> {
  const { client } = useApi();
  return useQuery({
    queryKey: flagQueryKeys.list(project, env, search, page),
    queryFn: async () => unwrap(await client.GET('/admin/v1/projects/{projectKey}/environments/{environmentKey}/flags', {
      params: {
        path: { projectKey: project, environmentKey: env },
        query: { ...(search === '' ? {} : { Search: search }), Page: page, PageSize: FlagPageSize },
      },
    })),
    placeholderData: keepPreviousData,
  });
}
