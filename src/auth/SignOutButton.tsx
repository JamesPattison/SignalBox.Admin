import type { ReactNode } from 'react';
import { useApi } from '../api/useApi';
import { signInNavigation } from './redirectToSignIn';

/** Ends the session (a CSRF-checked POST), then signs out of Entra too through `auth/sign-out/continue`. */
export function SignOutButton(): ReactNode {
  const { client } = useApi();
  const signOut = async (): Promise<void> => {
    await client.POST('/auth/sign-out');
    signInNavigation.assign('/auth/sign-out/continue');
  };

  return <button type="button" className="link-button" onClick={() => { void signOut(); }}>Sign out</button>;
}
