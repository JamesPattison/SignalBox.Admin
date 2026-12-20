/** TanStack Query keys for client keys. A created key's plaintext is never cached under any of them. */
export const clientKeyQueryKeys = {
  /** The environment's client keys, which never include a plaintext key. */
  list: (company: string, product: string, env: string) => ['client-keys', company, product, env] as const,
};
