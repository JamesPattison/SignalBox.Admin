import { useQuery } from '@tanstack/react-query';
import type { UseQueryResult } from '@tanstack/react-query';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';

/** Who is signed in. */
export type Me = components['schemas']['MeResponse'];

/** Who is signed in and the companies they can open. Fetching it also refreshes the CSRF token. */
export function useMe(): UseQueryResult<Me> {
  const { client } = useApi();
  return useQuery({ queryKey: ['me'], queryFn: async () => unwrap(await client.GET('/auth/me')), staleTime: 60_000 });
}
