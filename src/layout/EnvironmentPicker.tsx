import type { ReactNode } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router';
import { switchEnvironmentPath } from './switchEnvironmentPath';
import { useProducts } from './useProducts';

/** Product and environment selects; changing either keeps the current section. */
export function EnvironmentPicker(): ReactNode {
  const { company = '', product = '', env = '' } = useParams();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const products = useProducts().data ?? [];
  const current = products.find((candidate) => candidate.key === product);
  const go = (nextProduct: string, nextEnvironment: string): void => {
    void navigate(switchEnvironmentPath(pathname, company, nextProduct, nextEnvironment));
  };

  return (
    <div className="environment-picker">
      <label>
        Product
        <select value={product} onChange={(event) => {
          const next = products.find((candidate) => candidate.key === event.target.value);
          go(event.target.value, next?.environments[0]?.key ?? env);
        }}>
          {products.map((candidate) => <option key={candidate.key} value={candidate.key}>{candidate.name}</option>)}
        </select>
      </label>
      <label>
        Environment
        <select value={env} onChange={(event) => { go(product, event.target.value); }}>
          {(current?.environments ?? []).map((environment) => (
            <option key={environment.key} value={environment.key}>{environment.name}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
