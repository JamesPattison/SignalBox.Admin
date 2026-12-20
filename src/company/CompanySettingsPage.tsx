import { useState } from 'react';
import type { ReactNode } from 'react';
import { Can } from '../access/Can';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { TextField } from '../components/TextField';
import { productWrites } from '../products/productWrites';
import { useCompanyMutation } from '../products/useCompanyMutation';
import { useCurrentCompany } from './useCurrentCompany';

function RenameCompany({ currentName }: { currentName: string }): ReactNode {
  const rename = useCompanyMutation(productWrites.renameCompany);
  const [name, setName] = useState(currentName);
  return (
    <>
      <form className="inline-form" onSubmit={(event) => { event.preventDefault(); rename.mutate(name.trim()); }}>
        <TextField label="Company name" value={name} onChange={setName} />
        <button type="submit" className="primary" disabled={name.trim() === '' || name.trim() === currentName || rename.isPending}>Rename</button>
      </form>
      {rename.isSuccess && <p role="status">Renamed.</p>}
      <ApiErrorBanner error={rename.error} />
    </>
  );
}

/** The company's own settings, for people with `company.manage`. Its key never changes. */
export function CompanySettingsPage(): ReactNode {
  const company = useCurrentCompany();
  return (
    <main className="shell-main">
      <h1>Company settings</h1>
      <Can capability="company.manage" fallback={<p className="page-status">You don&apos;t have permission to manage this company.</p>}>
        {company !== undefined && <RenameCompany key={company.key} currentName={company.name} />}
      </Can>
    </main>
  );
}
