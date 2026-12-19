import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { useConfirmedWrite } from '../confirmation/useConfirmedWrite';
import { clientKeyQueryKeys } from './clientKeyQueryKeys';

/** The create call's state, and the call itself. */
export interface CreateClientKey {
  /** Creates the key and resolves with its plaintext, or null when the call failed (see `error`). */
  create: (body: components['schemas']['CreateClientKeyRequest']) => Promise<string | null>;
  pending: boolean;
  error: unknown;
}

/**
 * Creates a client key. Deliberately not a TanStack mutation: a mutation keeps its result in the mutation cache, and
 * the plaintext key must live only in the caller's state. The list is refetched; it never contains the key.
 */
export function useCreateClientKey(project: string, env: string): CreateClientKey {
  const { client } = useApi();
  const confirmed = useConfirmedWrite(env);
  const queryClient = useQueryClient();
  const [state, setState] = useState<{ pending: boolean; error: unknown }>({ pending: false, error: null });
  const create = async (body: components['schemas']['CreateClientKeyRequest']): Promise<string | null> => {
    setState({ pending: true, error: null });
    try {
      const path = { projectKey: project, environmentKey: env };
      const created = await confirmed(async (headers) => unwrap(await client.POST('/admin/v1/projects/{projectKey}/environments/{environmentKey}/client-keys', { params: { path }, body, headers })));
      setState({ pending: false, error: null });
      await queryClient.invalidateQueries({ queryKey: clientKeyQueryKeys.list(project, env) });
      return created.key ?? null;
    } catch (error) {
      setState({ pending: false, error });
      return null;
    }
  };
  return { create, ...state };
}
