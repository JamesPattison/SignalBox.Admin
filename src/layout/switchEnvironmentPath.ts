/** The same page in another environment: `/demo/dev/flags/x` with `prod` becomes `/demo/prod/flags`. */
export function switchEnvironmentPath(pathname: string, project: string, environment: string): string {
  const section = pathname.split('/')[3] ?? 'flags';
  return `/${project}/${environment}/${section === '' ? 'flags' : section}`;
}
