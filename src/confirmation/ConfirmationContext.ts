import { createContext } from 'react';

/** Asks the person to confirm a change to the named environment; resolves true when they do. */
export type AskConfirmation = (environmentName: string) => Promise<boolean>;

/** Set by `ConfirmationProvider`. */
export const ConfirmationContext = createContext<AskConfirmation | null>(null);
