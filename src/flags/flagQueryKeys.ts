/** TanStack Query keys for flags, so a save can invalidate exactly the environment it changed. */
export const flagQueryKeys = {
  /** Everything about flags in one environment. */
  environment: (project: string, env: string) => ['flags', project, env] as const,
  /** One page of the flag list. */
  list: (project: string, env: string, search: string, page: number) => ['flags', project, env, 'list', search, page] as const,
  /** One flag with its configuration. */
  flag: (project: string, env: string, flagKey: string) => ['flags', project, env, 'flag', flagKey] as const,
  /** Usage of every flag in the environment. */
  usage: (project: string, env: string) => ['flags', project, env, 'usage'] as const,
  /** 7 days of usage of one flag. */
  flagUsage: (project: string, env: string, flagKey: string) => ['flags', project, env, 'usage', flagKey] as const,
  /** Every pending scheduled change in the environment. */
  schedule: (project: string, env: string) => ['flags', project, env, 'schedule'] as const,
  /** One flag's scheduled changes, pending and recent. */
  flagSchedule: (project: string, env: string, flagKey: string) => ['flags', project, env, 'schedule', flagKey] as const,
};
