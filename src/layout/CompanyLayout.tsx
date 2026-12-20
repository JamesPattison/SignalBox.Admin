import type { ReactNode } from 'react';
import { NavLink, Outlet } from 'react-router';
import { Can } from '../access/Can';
import { SignOutButton } from '../auth/SignOutButton';
import { useMe } from '../auth/useMe';
import { useCompanyKey } from '../company/useCompanyKey';
import { CompanySwitcher } from './CompanySwitcher';
import { LeaveCompanyButton } from './LeaveCompanyButton';
import { StaffViewBanner } from './StaffViewBanner';
import './Shell.css';

/** The header every company page shares: the switcher, the person and sign-out, and the staff-view banner. */
export function CompanyLayout(): ReactNode {
  const person = useMe().data?.person;
  const company = useCompanyKey();
  return (
    <div className="company-layout">
      <header className="shell-header">
        <span className="shell-brand">Signalbox</span>
        <CompanySwitcher />
        <nav className="company-nav" aria-label="Company">
          <NavLink to={`/c/${company}`} end>Products</NavLink>
          <Can capability="members.manage"><NavLink to={`/c/${company}/people`}>People</NavLink></Can>
        </nav>
        <span className="shell-person">{person?.displayName}</span>
        <LeaveCompanyButton />
        <SignOutButton />
      </header>
      <StaffViewBanner />
      <Outlet />
    </div>
  );
}
