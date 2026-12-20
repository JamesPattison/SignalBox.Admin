import type { ReactNode } from 'react';
import { NavLink, Outlet, useParams } from 'react-router';
import { ConfirmationProvider } from '../confirmation/ConfirmationProvider';
import { Can } from '../access/Can';
import type { Capability } from '../access/capabilities';
import { EnvironmentPicker } from './EnvironmentPicker';
import { environmentPath } from './environmentPath';
import { ProtectedEnvironmentStrip } from './ProtectedEnvironmentStrip';
import './Shell.css';

/** The sections of an environment, in navigation order. */
const Sections: readonly { path: string; label: string; capability?: Capability }[] = [
  { path: 'flags', label: 'Flags' },
  { path: 'segments', label: 'Segments' },
  { path: 'client-keys', label: 'Keys', capability: 'keys.manage' },
  { path: 'audit', label: 'Audit log', capability: 'audit.read' },
];

/** A navigation item, shown only to people holding its capability (if it needs one). */
function NavItem({ capability, children }: { capability?: Capability | undefined; children: ReactNode }): ReactNode {
  return capability === undefined ? children : <Can capability={capability}>{children}</Can>;
}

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
            <NavItem key={section.path} capability={section.capability}>
              <NavLink to={environmentPath(company, product, env, section.path)}>{section.label}</NavLink>
            </NavItem>
          ))}
        </nav>
        <main className="shell-main">
          <Outlet />
        </main>
      </div>
    </ConfirmationProvider>
  );
}
