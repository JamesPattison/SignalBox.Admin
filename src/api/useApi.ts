import { useContext } from 'react';
import { ApiContext } from './ApiContext';
import type { ApiContextValue } from './ApiContext';

/** The API client from the nearest `ApiProvider`. */
export function useApi(): ApiContextValue {
  const value = useContext(ApiContext);
  if (value === null) {
    throw new Error('useApi must be used inside ApiProvider.');
  }

  return value;
}
