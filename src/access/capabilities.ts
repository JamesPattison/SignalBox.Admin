import type { components } from '../api/schema';

/** A capability, as the API's OpenAPI enum names it. */
export type Capability = components['schemas']['MyAccessResponse']['company'][number];

/** Where a capability is granted: the whole company, one product, or one environment. */
export type CapabilityLevel = 'company' | 'product' | 'environment';

/** Each capability's level, as the API's `CapabilityInfo` defines it. Typed by the enum, so a new capability fails the build here. */
export const CapabilityLevels: Record<Capability, CapabilityLevel> = {
  'company.manage': 'company',
  'members.manage': 'company',
  'products.create': 'company',
  'billing.manage': 'company',
  'product.manage': 'product',
  'flags.create': 'product',
  'flags.read': 'environment',
  'flags.write': 'environment',
  'flags.schedule': 'environment',
  'keys.manage': 'environment',
  'audit.read': 'environment',
};

/** What each capability lets you do, for messages: "You don't have permission to {description}." */
export const CapabilityDescriptions: Record<Capability, string> = {
  'company.manage': 'manage this company',
  'members.manage': 'manage people and teams',
  'products.create': 'create products',
  'billing.manage': 'manage billing',
  'product.manage': 'manage this product',
  'flags.create': 'create or redefine flags',
  'flags.read': 'read flags here',
  'flags.write': 'change flags here',
  'flags.schedule': 'schedule changes here',
  'keys.manage': 'manage keys here',
  'audit.read': 'read the audit log here',
};
