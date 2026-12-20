import { useState } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { useMe } from '../auth/useMe';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { TextField } from '../components/TextField';
import { useCreateCompany, useStaffCompanies } from './useStaffCompanies';

function CreateCompanyForm(): ReactNode {
  const create = useCreateCompany();
  const [key, setKey] = useState('');
  const [name, setName] = useState('');
  return (
    <>
      <form className="inline-form" onSubmit={(event) => { event.preventDefault(); create.mutate({ key: key.trim(), name: name.trim() }, { onSuccess: () => { setKey(''); setName(''); } }); }}>
        <TextField label="Company key" value={key} onChange={setKey} placeholder="acme" />
        <TextField label="Company name" value={name} onChange={setName} placeholder="Acme Ltd" />
        <button type="submit" className="primary" disabled={key.trim() === '' || name.trim() === '' || create.isPending}>Create company</button>
      </form>
      <ApiErrorBanner error={create.error} />
      {create.data !== undefined && (
        <p role="status">
          Created {create.data.name}. <Link to={`/c/${create.data.key}/people?tab=invitations`}>Invite the first Owner</Link>
        </p>
      )}
    </>
  );
}

function CompanyTable(): ReactNode {
  const companies = useStaffCompanies();
  if (companies.data === undefined) {
    return companies.isError ? <ApiErrorBanner error={companies.error} /> : <p className="page-status">Loading companies…</p>;
  }

  return (
    <table className="data-table" aria-label="Companies">
      <thead><tr><th>Name</th><th>Key</th><th>Members</th><th>Created</th></tr></thead>
      <tbody>
        {companies.data.map((company) => (
          <tr key={company.key}>
            <td><Link to={`/c/${company.key}`}>{company.name}</Link></td>
            <td><code>{company.key}</code></td>
            <td>{company.memberCount}</td>
            <td>{new Date(company.createdAt).toLocaleDateString()}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Pattisoft staff: every company, and creating one. Hidden from everyone else. */
export function StaffCompaniesPage(): ReactNode {
  const isStaff = useMe().data?.person?.isStaff === true;
  return (
    <main className="shell-main">
      <p><Link to="/">Back</Link></p>
      <h1>Companies (staff)</h1>
      {isStaff ? <><CreateCompanyForm /><CompanyTable /></> : <p className="page-status">This page is for Pattisoft staff.</p>}
    </main>
  );
}
