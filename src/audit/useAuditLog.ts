import { keepPreviousData, useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';

/** Audit events shown per page. */
export const AuditPageSize = 25;

/** One page of the environment's audit log, newest first, keeping the last page on screen while the next loads. */
export function useAuditLog(project: string, env: string, page: number): UseQueryResult<components['schemas']['PagedResponseOfAuditEventResponse']> {
  const { client } = useApi();
  return useQuery({
    queryKey: ['audit', project, env, page],
    queryFn: async () => unwrap(await client.GET('/admin/v1/projects/{projectKey}/environments/{environmentKey}/audit', {
      params: { path: { projectKey: project, environmentKey: env }, query: { Page: page, PageSize: AuditPageSize } },
    })),
    placeholderData: keepPreviousData,
  });
}
