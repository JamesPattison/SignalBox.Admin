import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';

/** Every project with its environments. */
export function useProjects(): UseQueryResult<components['schemas']['ProjectResponse'][]> {
  const { client } = useApi();
  return useQuery({
    queryKey: ['projects'],
    queryFn: async () => unwrap(await client.GET('/admin/v1/projects')).items,
  });
}
