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

/**
 * Whether `access` holds `capability` at `place`. Company-level capabilities, and any capability checked with no
 * product (a company page, such as the company audit log), read the company list, as the API does.
 */
export function canIn(access: MyAccess, capability: Capability, place: Place): boolean {
  const level = CapabilityLevels[capability];
  if (level === 'company' || place.product === undefined || place.product === '') {
    return access.company.includes(capability);
  }

  const product = access.products.find((candidate) => candidate.key === place.product);
  if (level === 'product') {
    return product?.capabilities.includes(capability) ?? false;
  }

  return product?.environments.find((candidate) => candidate.key === place.environment)?.capabilities.includes(capability) ?? false;
}
