import type { ReactNode } from 'react';
import { NavLink, Outlet, useParams } from 'react-router';
import { ConfirmationProvider } from '../confirmation/ConfirmationProvider';
import { EnvironmentPicker } from './EnvironmentPicker';
import { ProtectedEnvironmentStrip } from './ProtectedEnvironmentStrip';
import './Shell.css';

/** The sections of an environment, in navigation order. */
const Sections = [
  { path: 'flags', label: 'Flags' },
  { path: 'segments', label: 'Segments' },
  { path: 'client-keys', label: 'Keys' },
  { path: 'audit', label: 'Audit log' },
] as const;

/** The header, pickers and navigation around every environment page. */
export function Shell(): ReactNode {
  const { project = '', env = '' } = useParams();
  return (
    <ConfirmationProvider>
      <div className="shell">
        <header className="shell-header">
          <span className="shell-brand">Signalbox</span>
          <span className="shell-badge" title="The API signs every admin call in as dev@signalbox.local">Development sign-in</span>
          <EnvironmentPicker />
        </header>
        <ProtectedEnvironmentStrip />
        <nav className="shell-nav" aria-label="Sections">
          {Sections.map((section) => (
            <NavLink key={section.path} to={`/${project}/${env}/${section.path}`}>{section.label}</NavLink>
          ))}
        </nav>
        <main className="shell-main">
          <Outlet />
        </main>
      </div>
    </ConfirmationProvider>
  );
}
