import type { Me } from '../auth/useMe';

/** A company the person can open. */
export type CompanySummary = Me['companies'][number];

/** Companies alphabetically by name, ignoring case. */
export function sortCompanies(companies: readonly CompanySummary[]): CompanySummary[] {
  return [...companies].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
}
