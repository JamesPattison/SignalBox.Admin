/**
 * The API the UI talks to: `VITE_SIGNALBOX_API_URL`, or `''` for the same origin (the dev server proxies `/admin`,
 * `/auth` and `/staff` to the API, so the session cookie stays first-party). Trailing slashes are dropped.
 */
export function apiBaseUrl(configured: string | undefined = import.meta.env['VITE_SIGNALBOX_API_URL'] as string | undefined): string {
  const url = configured !== undefined && configured.trim() !== '' ? configured.trim() : '';
  return url.replace(/\/+$/, '');
}
