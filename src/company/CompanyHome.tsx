import { useState } from 'react';
import type { ReactNode } from 'react';
import { Can } from '../access/Can';
import { NewProductDialog } from '../products/NewProductDialog';
import { Link } from 'react-router';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { environmentPath } from '../layout/environmentPath';
import { useProducts } from '../layout/useProducts';
import { useCompanyKey } from './useCompanyKey';

/** The company's products, each with links to the environments the person can read. */
export function CompanyHome(): ReactNode {
  const company = useCompanyKey();
  const products = useProducts();
  const [creating, setCreating] = useState(false);
  if (products.isError) {
    return <main className="shell-main"><ApiErrorBanner error={products.error} /></main>;
  }

  return (
    <main className="shell-main company-home">
      <div className="page-heading">
        <h1>Products</h1>
        <Can capability="products.create"><button type="button" className="primary" onClick={() => { setCreating(true); }}>New product</button></Can>
      </div>
      {products.data === undefined && <p className="page-status">Loading…</p>}
      {products.data?.length === 0 && <p>No products you can see yet.</p>}
      <ul className="product-cards">
        {products.data?.map((product) => (
          <li key={product.key} className="product-card">
            <h2>{product.name}</h2>
            <Can capability="product.manage" product={product.key}><Link className="product-settings" to={`/c/${company}/p/${product.key}/settings`}>Settings <span className="visually-hidden">for {product.name}</span></Link></Can>
            <ul>
              {product.environments.map((environment) => (
                <li key={environment.key}>
                  <Link to={environmentPath(company, product.key, environment.key)}>{environment.name}</Link>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
      {creating && <NewProductDialog onClose={() => { setCreating(false); }} />}
    </main>
  );
}
