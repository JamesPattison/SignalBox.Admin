/** Where sign-in redirects go; tests replace `assign` to watch it. */
export const signInNavigation = {
  /** Loads `url` in the browser. */
  assign: (url: string): void => { window.location.assign(url); },
};

/** Sends the browser to the API's sign-in, coming back to the current page afterwards. */
export function redirectToSignIn(): void {
  const returnUrl = window.location.pathname + window.location.search;
  signInNavigation.assign(`/auth/sign-in?returnUrl=${encodeURIComponent(returnUrl)}`);
}
