import type { Grant } from './peopleTypes';

/** "Editor on demo / dev", "Viewer on demo" or "Admin across the company". */
export function describeGrant(grant: Grant): string {
  const role = grant.role.charAt(0).toUpperCase() + grant.role.slice(1);
  if (grant.productKey === null || grant.productKey === undefined) {
    return `${role} across the company`;
  }

  return grant.environmentKey === null || grant.environmentKey === undefined
    ? `${role} on ${grant.productKey}`
    : `${role} on ${grant.productKey} / ${grant.environmentKey}`;
}
