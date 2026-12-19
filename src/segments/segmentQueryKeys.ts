/** TanStack Query keys for segments. */
export const segmentQueryKeys = {
  /** Everything about segments in one environment. */
  environment: (project: string, env: string) => ['segments', project, env] as const,
  /** The environment's segment list. */
  list: (project: string, env: string) => ['segments', project, env, 'list'] as const,
  /** One segment. */
  segment: (project: string, env: string, segmentKey: string) => ['segments', project, env, 'segment', segmentKey] as const,
};
