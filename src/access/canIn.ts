import type { Capability } from './capabilities';
import { CapabilityLevels } from './capabilities';
import type { MyAccess } from './useMyAccess';

/** Where to check a capability. */
export interface Place {
  /** The product key. */
  product?: string;
  /** The environment key, within the product. */
  environment?: string;
}

/** Whether `access` holds `capability` at `place`, reading the list for the capability's level. */
export function canIn(access: MyAccess, capability: Capability, place: Place): boolean {
  const level = CapabilityLevels[capability];
  if (level === 'company') {
    return access.company.includes(capability);
  }

  const product = access.products.find((candidate) => candidate.key === place.product);
  if (level === 'product') {
    return product?.capabilities.includes(capability) ?? false;
  }

  return product?.environments.find((candidate) => candidate.key === place.environment)?.capabilities.includes(capability) ?? false;
}
