/** The path of a page in an environment: `/c/demo/p/web/e/dev/flags`. */
export function environmentPath(company: string, product: string, environment: string, section = 'flags'): string {
  return `/c/${company}/p/${product}/e/${environment}/${section}`;
}
