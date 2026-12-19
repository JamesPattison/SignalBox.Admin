import { useContext } from 'react';
import { useCurrentEnvironment } from '../layout/useCurrentEnvironment';
import { ConfirmationContext } from './ConfirmationContext';
import { runConfirmed } from './runConfirmed';
import type { WriteHeaders } from './runConfirmed';

/** Runs a write, confirming first when the environment asks for it. Throws `ConfirmationCancelledError` on cancel. */
export type ConfirmedWrite = <T>(send: (headers: WriteHeaders) => Promise<T>) => Promise<T>;

/** Wraps writes to the environment `env` so protected environments are confirmed by name first (see `runConfirmed`). */
export function useConfirmedWrite(env: string): ConfirmedWrite {
  const ask = useContext(ConfirmationContext);
  const environment = useCurrentEnvironment();
  if (ask === null) {
    throw new Error('useConfirmedWrite must be used inside ConfirmationProvider.');
  }

  return async (send) => runConfirmed(ask, { key: env, environment }, send);
}
