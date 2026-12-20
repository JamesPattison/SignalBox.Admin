/** TanStack Query keys for segments. */
export const segmentQueryKeys = {
  /** Everything about segments in one environment. */
  environment: (company: string, product: string, env: string) => ['segments', company, product, env] as const,
  /** The environment's segment list. */
  list: (company: string, product: string, env: string) => ['segments', company, product, env, 'list'] as const,
  /** One segment. */
  segment: (company: string, product: string, env: string, segmentKey: string) => ['segments', company, product, env, 'segment', segmentKey] as const,
};
