import type { ReactNode } from 'react';
import { Link, Navigate } from 'react-router';
import { useMe } from '../auth/useMe';
import { readLastCompany, rememberLastCompany } from '../company/lastCompany';
import { sortCompanies } from '../company/sortCompanies';

/** Opens the person's only company, or lets them pick one, the last used first. */
export function RootRedirect(): ReactNode {
  const companies = sortCompanies(useMe().data?.companies ?? []);
  if (companies.length === 0) {
    return <main className="shell-main"><p>You aren&apos;t in any company yet. Ask your company&apos;s admin for an invitation.</p></main>;
  }

  const [only] = companies;
  if (companies.length === 1 && only !== undefined) {
    return <Navigate to={`/c/${only.key}`} replace />;
  }

  const last = readLastCompany();
  const ordered = [...companies.filter((company) => company.key === last), ...companies.filter((company) => company.key !== last)];
  return (
    <main className="shell-main company-picker">
      <h1>Choose a company</h1>
      <ul>
        {ordered.map((company) => (
          <li key={company.key}>
            <Link to={`/c/${company.key}`} onClick={() => { rememberLastCompany(company.key); }}>{company.name}</Link>
            {company.key === last && <span className="last-used"> (last used)</span>}
            {!company.isMember && <span className="staff-mark">Staff view</span>}
          </li>
        ))}
      </ul>
    </main>
  );
}
