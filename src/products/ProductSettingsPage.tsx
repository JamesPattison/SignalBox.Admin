import { useState } from 'react';
import type { ReactNode } from 'react';
import { useParams } from 'react-router';
import { Can } from '../access/Can';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { TextField } from '../components/TextField';
import { useProducts } from '../layout/useProducts';
import { EnvironmentRows } from './EnvironmentRows';
import { productWrites } from './productWrites';
import { useCompanyMutation } from './useCompanyMutation';

function ProductSettings({ productKey, currentName }: { productKey: string; currentName: string }): ReactNode {
  const rename = useCompanyMutation(productWrites.rename);
  const add = useCompanyMutation(productWrites.addEnvironment);
  const [name, setName] = useState(currentName);
  const [rows, setRows] = useState([{ key: '', name: '', requiresConfirmation: false }]);
  const [first] = rows;
  return (
    <>
      <form className="inline-form" onSubmit={(event) => { event.preventDefault(); rename.mutate({ productKey, name: name.trim() }); }}>
        <TextField label="Product name" value={name} onChange={setName} />
        <button type="submit" className="primary" disabled={name.trim() === '' || rename.isPending}>Rename</button>
      </form>
      <ApiErrorBanner error={rename.error} />
      <h2>Add an environment</h2>
      <p className="page-status">Every flag gets a configuration there, off.</p>
      <form onSubmit={(event) => {
        event.preventDefault();
        if (first !== undefined) {
          add.mutate({ productKey, environment: first }, { onSuccess: () => { setRows([{ key: '', name: '', requiresConfirmation: false }]); } });
        }
      }}>
        <EnvironmentRows rows={rows} onChange={setRows} single />
        <button type="submit" disabled={first === undefined || first.key.trim() === '' || add.isPending}>Add environment</button>
      </form>
      <ApiErrorBanner error={add.error} />
    </>
  );
}

/** Rename the product and add environments, for people with `product.manage` on it. */
export function ProductSettingsPage(): ReactNode {
  const { product = '' } = useParams();
  const current = useProducts().data?.find((candidate) => candidate.key === product);
  return (
    <main className="shell-main">
      <h1>{current?.name ?? product} settings</h1>
      <Can capability="product.manage" product={product} fallback={<p className="page-status">You don&apos;t have permission to manage this product.</p>}>
        {current !== undefined && <ProductSettings key={current.key} productKey={current.key} currentName={current.name} />}
      </Can>
    </main>
  );
}
