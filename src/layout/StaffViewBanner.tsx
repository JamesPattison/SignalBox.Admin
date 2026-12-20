import type { ReactNode } from 'react';
import { useMe } from '../auth/useMe';
import { useCurrentCompany } from '../company/useCurrentCompany';

/** Tells staff they are looking at a company they aren't a member of. */
export function StaffViewBanner(): ReactNode {
  const me = useMe().data;
  const company = useCurrentCompany();
  if (me?.person?.isStaff !== true || company === undefined || company.isMember) {
    return null;
  }

  return <div className="staff-view-banner" role="status">Staff view: you&apos;re seeing {company.name} as Pattisoft staff.</div>;
}
