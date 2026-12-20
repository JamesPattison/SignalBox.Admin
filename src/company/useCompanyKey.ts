import { useParams } from 'react-router';

/** The company key from the route (`/c/:company/...`), or `''` outside a company. */
export function useCompanyKey(): string {
  const { company = '' } = useParams();
  return company;
}
