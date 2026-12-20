import { environmentPath } from './environmentPath';

/** The same section in another product or environment: `/c/demo/p/web/e/dev/flags/x` with `prod` becomes `/c/demo/p/web/e/prod/flags`. */
export function switchEnvironmentPath(pathname: string, company: string, product: string, environment: string): string {
  const section = pathname.split('/')[7] ?? 'flags';
  return environmentPath(company, product, environment, section === '' ? 'flags' : section);
}
