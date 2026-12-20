import type { ReactNode } from 'react';
import { Outlet } from 'react-router';
import { SignOutButton } from '../auth/SignOutButton';
import { useMe } from '../auth/useMe';
import { CompanySwitcher } from './CompanySwitcher';
import { StaffViewBanner } from './StaffViewBanner';
import './Shell.css';

/** The header every company page shares: the switcher, the person and sign-out, and the staff-view banner. */
export function CompanyLayout(): ReactNode {
  const person = useMe().data?.person;
  return (
    <div className="company-layout">
      <header className="shell-header">
        <span className="shell-brand">Signalbox</span>
        <CompanySwitcher />
        <span className="shell-person">{person?.displayName}</span>
        <SignOutButton />
      </header>
      <StaffViewBanner />
      <Outlet />
    </div>
  );
}
