/** The CSRF request token from the last `/auth/me` response, sent back on every write. */
let csrfToken: string | null = null;

/** The header the API reads the token from. */
export const CsrfHeader = 'X-Signalbox-Csrf';

/** Remembers the token from a `/auth/me` response's `X-Signalbox-Csrf` header. */
export function setCsrfToken(token: string | null): void {
  csrfToken = token;
}

/** The token to send, or null before `/auth/me` has answered. */
export function getCsrfToken(): string | null {
  return csrfToken;
}
