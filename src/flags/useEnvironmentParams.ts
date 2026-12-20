import { useParams } from 'react-router';

/** The company, product and environment keys from the route `/c/:company/p/:product/e/:env`. */
export function useEnvironmentParams(): { company: string; product: string; env: string } {
  const { company = '', product = '', env = '' } = useParams();
  return { company, product, env };
}
