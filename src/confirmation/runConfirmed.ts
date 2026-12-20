import { ConfirmationCancelledError } from './ConfirmationCancelledError';
import type { AskConfirmation } from './ConfirmationContext';
import { confirmationAsked } from './confirmationAsked';

/** Headers for one write: the confirmation header when the person confirmed, otherwise none. */
export type WriteHeaders = Record<string, string>;

/** What a write needs to know about its environment. */
export interface WriteTarget {
  /** The environment's key, sent as the confirmation. */
  key: string;
  /** Its name and whether it asks for confirmation, once the products have loaded. */
  environment: { name: string; requiresConfirmation: boolean } | undefined;
}

async function confirmThenSend<T>(ask: AskConfirmation, name: string, key: string, send: (headers: WriteHeaders) => Promise<T>): Promise<T> {
  if (!(await ask(name))) {
    throw new ConfirmationCancelledError();
  }

  return send({ 'X-Confirm-Environment': key });
}

/**
 * Sends a write. A protected environment asks first, then sends with `X-Confirm-Environment`. Any other sends
 * directly; if the API still answers 428 (the products list was stale), it asks then and sends once more.
 */
export async function runConfirmed<T>(ask: AskConfirmation, target: WriteTarget, send: (headers: WriteHeaders) => Promise<T>): Promise<T> {
  if (target.environment?.requiresConfirmation === true) {
    return confirmThenSend(ask, target.environment.name, target.key, send);
  }

  try {
    return await send({});
  } catch (error) {
    const asked = confirmationAsked(error);
    if (asked === null) {
      throw error;
    }

    return confirmThenSend(ask, asked, target.key, send);
  }
}
