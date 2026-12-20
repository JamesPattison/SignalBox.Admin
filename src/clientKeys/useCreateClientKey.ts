import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import type { components } from '../api/schema';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { useConfirmedWrite } from '../confirmation/useConfirmedWrite';
import { clientKeyQueryKeys } from './clientKeyQueryKeys';
import { useCompanyKey } from '../company/useCompanyKey';

/** The create call's state, and the call itself. */
export interface CreateClientKey {
  /** Creates the key and resolves with its plaintext, or null when the call failed (see `error`). */
  create: (body: components['schemas']['CreateClientKeyRequest']) => Promise<string | null>;
  pending: boolean;
  error: unknown;
}

/** The environment's client keys route. */
const KeysPath = '/admin/v1/companies/{companyKey}/products/{productKey}/environments/{environmentKey}/client-keys';

/**
 * Creates a client key. Deliberately not a TanStack mutation: a mutation keeps its result in the mutation cache, and
 * the plaintext key must live only in the caller's state. The list is refetched; it never contains the key.
 */
export function useCreateClientKey(product: string, env: string): CreateClientKey {
  const { client } = useApi();
  const company = useCompanyKey();
  const confirmed = useConfirmedWrite(env);
  const queryClient = useQueryClient();
  const [state, setState] = useState<{ pending: boolean; error: unknown }>({ pending: false, error: null });
  const create = async (body: components['schemas']['CreateClientKeyRequest']): Promise<string | null> => {
    setState({ pending: true, error: null });
    try {
      const path = { companyKey: company, productKey: product, environmentKey: env };
      const created = await confirmed(async (headers) => unwrap(await client.POST(KeysPath, { params: { path }, body, headers })));
      setState({ pending: false, error: null }); await queryClient.invalidateQueries({ queryKey: clientKeyQueryKeys.list(company, product, env) });
      return created.key ?? null;
    } catch (error) {
      setState({ pending: false, error });
      return null;
    }
  };
  return { create, ...state };
}
