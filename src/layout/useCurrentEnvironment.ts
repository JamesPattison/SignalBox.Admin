import { useParams } from 'react-router';
import type { components } from '../api/schema';
import { useProducts } from './useProducts';

/** The environment in the route, once the products have loaded. */
export function useCurrentEnvironment(): components['schemas']['EnvironmentResponse'] | undefined {
  const { product = '', env = '' } = useParams();
  const products = useProducts().data ?? [];
  return products.find((candidate) => candidate.key === product)?.environments.find((environment) => environment.key === env);
}
