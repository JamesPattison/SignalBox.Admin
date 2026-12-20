import type { ReactNode } from 'react';
import { Outlet } from 'react-router';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { SignOutButton } from './SignOutButton';
import { useMe } from './useMe';

/**
 * Shows the admin only to someone with a person record. A signed-out visitor is sent to sign-in by the API client
 * (401); a pending identity (signed in, no person yet) is told to ask for an invitation.
 */
export function AuthGate(): ReactNode {
  const me = useMe();
  if (me.isError) {
    return <main className="shell-main"><ApiErrorBanner error={me.error} /></main>;
  }

  if (me.data === undefined) {
    return <p className="page-status">Loading…</p>;
  }

  if (me.data.person === null || me.data.person === undefined) {
    return (
      <main className="shell-main no-access">
        <h1>You don&apos;t have access to Signalbox yet.</h1>
        <p>Ask your company&apos;s admin for an invitation.</p>
        <p>Signed in as <strong>{me.data.signedInEmail}</strong>.</p>
        <SignOutButton />
      </main>
    );
  }

  return <Outlet />;
}
