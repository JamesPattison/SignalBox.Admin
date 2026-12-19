/** The field errors of a `400`, looked up by path below a prefix. */
export interface FieldErrors {
  /** The messages for one path below the prefix, such as `rules[0].clauses[1].values`. */
  at(path: string): string[];
  /** Every message whose path is not in `claimed`: shown in a summary so none is dropped. */
  unclaimed(claimed: string[]): string[];
}

/** The API camel-cases each path segment; older or hand-written paths may not, so compare with first letters lowered. */
function normalise(path: string): string {
  return path.split('.').map((segment) => segment.charAt(0).toLowerCase() + segment.slice(1)).join('.');
}

/** Wraps a ProblemDetails `errors` map for the form whose fields live under `prefix`; `''` for a form at the top level. */
export function fieldErrors(errors: Record<string, string[]> | undefined, prefix: string): FieldErrors {
  const entries = Object.entries(errors ?? {}).map(([path, messages]) => ({ path: normalise(path), messages }));
  const below = (path: string): string | null => {
    if (prefix === '') {
      return path;
    }

    return path.startsWith(`${prefix}.`) ? path.slice(prefix.length + 1) : null;
  };
  return {
    at: (path) => entries.filter((entry) => below(entry.path) === normalise(path)).flatMap((entry) => entry.messages),
    unclaimed: (claimed) => {
      const taken = new Set(claimed.map(normalise));
      return entries
        .filter((entry) => !taken.has(below(entry.path) ?? '\0'))
        .flatMap((entry) => entry.messages.map((message) => (below(entry.path) === null ? `${entry.path}: ${message}` : message)));
    },
  };
}
