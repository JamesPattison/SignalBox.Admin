import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { environmentPath } from '../layout/environmentPath';
import { useProducts } from '../layout/useProducts';
import { useCompanyKey } from './useCompanyKey';

/** The company's products, each with links to the environments the person can read. */
export function CompanyHome(): ReactNode {
  const company = useCompanyKey();
  const products = useProducts();
  if (products.isError) {
    return <main className="shell-main"><ApiErrorBanner error={products.error} /></main>;
  }

  return (
    <main className="shell-main company-home">
      <h1>Products</h1>
      {products.data === undefined && <p className="page-status">Loading…</p>}
      {products.data?.length === 0 && <p>No products you can see yet.</p>}
      <ul className="product-cards">
        {products.data?.map((product) => (
          <li key={product.key} className="product-card">
            <h2>{product.name}</h2>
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
    </main>
  );
}
