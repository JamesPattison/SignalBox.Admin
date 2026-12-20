/** Why an API call failed: no answer at all, or an answer with a ProblemDetails body. */
export type ApiError =
  | { kind: 'network' }
  | { kind: 'problem'; status: number; title: string; detail?: string; errors?: Record<string, string[]>; environmentName?: string; code?: string; capability?: string };
