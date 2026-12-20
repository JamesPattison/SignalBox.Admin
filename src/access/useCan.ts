import { useParams } from 'react-router';
import type { Capability } from './capabilities';
import { canIn } from './canIn';
import type { Place } from './canIn';
import { useMyAccess } from './useMyAccess';

/** Whether the person holds `capability` at `place` (by default the route's product and environment). False while loading. */
export function useCan(capability: Capability, place: Place = {}): boolean {
  const { product = '', env = '' } = useParams();
  const access = useMyAccess().data;
  return access !== undefined && canIn(access, capability, { product: place.product ?? product, environment: place.environment ?? env });
}
