import { useMe } from '../auth/useMe';
import type { CompanySummary } from './sortCompanies';
import { useCompanyKey } from './useCompanyKey';

/** The company in the route, from `/auth/me`; undefined until it loads or when the person can't open it. */
export function useCurrentCompany(): CompanySummary | undefined {
  const companyKey = useCompanyKey();
  return useMe().data?.companies.find((company) => company.key === companyKey);
}
