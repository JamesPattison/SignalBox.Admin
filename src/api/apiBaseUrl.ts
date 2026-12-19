/** The API the UI talks to: `VITE_SIGNALBOX_API_URL`, or the local default. Trailing slashes are dropped. */
export function apiBaseUrl(configured: string | undefined = import.meta.env['VITE_SIGNALBOX_API_URL'] as string | undefined): string {
  const url = configured !== undefined && configured.trim() !== '' ? configured.trim() : 'http://localhost:5080';
  return url.replace(/\/+$/, '');
}
