import type { ReactNode } from 'react';
import { NavLink, Outlet, useParams } from 'react-router';
import { ConfirmationProvider } from '../confirmation/ConfirmationProvider';
import { EnvironmentPicker } from './EnvironmentPicker';
import { environmentPath } from './environmentPath';
import { ProtectedEnvironmentStrip } from './ProtectedEnvironmentStrip';
import './Shell.css';

/** The sections of an environment, in navigation order. */
const Sections = [
  { path: 'flags', label: 'Flags' },
  { path: 'segments', label: 'Segments' },
  { path: 'client-keys', label: 'Keys' },
  { path: 'audit', label: 'Audit log' },
] as const;

/** The product and environment pickers and navigation around every environment page. */
export function Shell(): ReactNode {
  const { company = '', product = '', env = '' } = useParams();
  return (
    <ConfirmationProvider>
      <div className="shell">
        <div className="shell-subheader">
          <EnvironmentPicker />
        </div>
        <ProtectedEnvironmentStrip />
        <nav className="shell-nav" aria-label="Sections">
          {Sections.map((section) => (
            <NavLink key={section.path} to={environmentPath(company, product, env, section.path)}>{section.label}</NavLink>
          ))}
        </nav>
        <main className="shell-main">
          <Outlet />
        </main>
      </div>
    </ConfirmationProvider>
  );
}
