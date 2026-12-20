import { useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { Dialog } from '../components/Dialog';
import { TextField } from '../components/TextField';
import { useCompanyKey } from '../company/useCompanyKey';
import { environmentPath } from '../layout/environmentPath';
import { EnvironmentRows } from './EnvironmentRows';
import { productWrites } from './productWrites';
import { useCompanyMutation } from './useCompanyMutation';

/** The usual starting environments: Development, and Production with confirmation. */
const DefaultEnvironments = [
  { key: 'dev', name: 'Development', requiresConfirmation: false },
  { key: 'prod', name: 'Production', requiresConfirmation: true },
];

/** Creates a product with at least one environment, then opens its first environment's flags. */
export function NewProductDialog({ onClose }: { onClose: () => void }): ReactNode {
  const company = useCompanyKey();
  const navigate = useNavigate();
  const create = useCompanyMutation(productWrites.create);
  const [key, setKey] = useState('');
  const [name, setName] = useState('');
  const [environments, setEnvironments] = useState(DefaultEnvironments);
  const submit = (): void => {
    create.mutate({ key: key.trim(), name: name.trim(), environments }, {
      onSuccess: (product) => { void navigate(environmentPath(company, product.key, product.environments[0]?.key ?? 'dev')); },
    });
  };

  return (
    <Dialog title="New product" onClose={onClose}>
      <form onSubmit={(event) => { event.preventDefault(); submit(); }}>
        <TextField label="Key" value={key} onChange={setKey} placeholder="web" />
        <TextField label="Name" value={name} onChange={setName} placeholder="Web app" />
        <EnvironmentRows rows={environments} onChange={setEnvironments} />
        <ApiErrorBanner error={create.error} />
        <div className="dialog-actions">
          <button type="submit" className="primary" disabled={key.trim() === '' || name.trim() === '' || create.isPending}>Create product</button>
          <button type="button" onClick={onClose}>Cancel</button>
        </div>
      </form>
    </Dialog>
  );
}
