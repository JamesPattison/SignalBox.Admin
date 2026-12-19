import type { ReactNode } from 'react';
import { useCurrentEnvironment } from './useCurrentEnvironment';

/** A red strip under the top bar while the environment asks for confirmation before every change. */
export function ProtectedEnvironmentStrip(): ReactNode {
  const environment = useCurrentEnvironment();
  if (environment?.requiresConfirmation !== true) {
    return null;
  }

  return <div className="protected-strip">{environment.name}: changes need confirmation</div>;
}
