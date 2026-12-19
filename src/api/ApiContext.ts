import { createContext } from 'react';
import type { SignalboxClient } from './client';

/** The API client and the URL it talks to, for error messages. */
export interface ApiContextValue {
  /** The typed client. */
  client: SignalboxClient;
  /** The API's base URL. */
  baseUrl: string;
}

/** Set by `ApiProvider`. */
export const ApiContext = createContext<ApiContextValue | null>(null);
