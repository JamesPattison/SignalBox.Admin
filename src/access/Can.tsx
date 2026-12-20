import type { ReactNode } from 'react';
import type { Capability } from './capabilities';
import { useCan } from './useCan';

/** What `Can` checks and shows. */
interface CanProps {
  /** The capability needed. */
  capability: Capability;
  /** The product to check in; the route's by default. */
  product?: string;
  /** The environment to check in; the route's by default. */
  environment?: string;
  /** Shown instead when the person lacks it. Nothing by default. */
  fallback?: ReactNode;
  /** Shown when the person has it. */
  children: ReactNode;
}

/** Renders `children` only for people holding `capability` at the place; the API still enforces it. */
export function Can({ capability, product, environment, fallback = null, children }: CanProps): ReactNode {
  const place = { ...(product === undefined ? {} : { product }), ...(environment === undefined ? {} : { environment }) };
  return useCan(capability, place) ? children : fallback;
}
