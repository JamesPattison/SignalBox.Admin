/** TanStack Query keys for flags, so a save can invalidate exactly the environment it changed. */
export const flagQueryKeys = {
  /** Everything about flags in one environment. */
  environment: (company: string, product: string, env: string) => ['flags', company, product, env] as const,
  /** One page of the flag list. */
  list: (company: string, product: string, env: string, search: string, page: number) => ['flags', company, product, env, 'list', search, page] as const,
  /** One flag with its configuration. */
  flag: (company: string, product: string, env: string, flagKey: string) => ['flags', company, product, env, 'flag', flagKey] as const,
  /** Usage of every flag in the environment. */
  usage: (company: string, product: string, env: string) => ['flags', company, product, env, 'usage'] as const,
  /** 7 days of usage of one flag. */
  flagUsage: (company: string, product: string, env: string, flagKey: string) => ['flags', company, product, env, 'usage', flagKey] as const,
  /** Every pending scheduled change in the environment. */
  schedule: (company: string, product: string, env: string) => ['flags', company, product, env, 'schedule'] as const,
  /** One flag's scheduled changes, pending and recent. */
  flagSchedule: (company: string, product: string, env: string, flagKey: string) => ['flags', company, product, env, 'schedule', flagKey] as const,
};
