import { useState } from 'react';
import type { ReactNode } from 'react';
import { useProducts } from '../layout/useProducts';
import type { GrantRequest } from './peopleTypes';
import { GrantRoles } from './peopleTypes';

/** Picks a role (never Owner) and a scope: the whole company, one product, or one environment of a product. */
export function GrantPicker({ onAdd, pending }: { onAdd: (grant: GrantRequest) => void; pending: boolean }): ReactNode {
  const products = useProducts().data ?? [];
  const [role, setRole] = useState<string>('viewer');
  const [productKey, setProductKey] = useState('');
  const [environmentKey, setEnvironmentKey] = useState('');
  const environments = products.find((product) => product.key === productKey)?.environments ?? [];
  const add = (): void => {
    onAdd({ role, productKey: productKey === '' ? null : productKey, environmentKey: environmentKey === '' ? null : environmentKey });
  };

  return (
    <div className="grant-picker">
      <label>
        Role
        <select value={role} onChange={(event) => { setRole(event.target.value); }}>
          {GrantRoles.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}
        </select>
      </label>
      <label>
        Product
        <select value={productKey} onChange={(event) => { setProductKey(event.target.value); setEnvironmentKey(''); }}>
          <option value="">Whole company</option>
          {products.map((product) => <option key={product.key} value={product.key}>{product.name}</option>)}
        </select>
      </label>
      <label>
        Environment
        <select value={environmentKey} disabled={productKey === ''} onChange={(event) => { setEnvironmentKey(event.target.value); }}>
          <option value="">All environments</option>
          {environments.map((environment) => <option key={environment.key} value={environment.key}>{environment.name}</option>)}
        </select>
      </label>
      <button type="button" disabled={pending} onClick={add}>Add grant</button>
    </div>
  );
}
