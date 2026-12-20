import { useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { useMe } from '../auth/useMe';
import { rememberLastCompany } from '../company/lastCompany';
import { sortCompanies } from '../company/sortCompanies';
import { useCurrentCompany } from '../company/useCurrentCompany';

/** Companies above this many get a filter box. */
const FilterThreshold = 8;

/**
 * The current company's name, opening a list of every company the person can open (staff: every company, marked
 * "Staff view" where they aren't a member). Choosing one opens its home page; the session doesn't change.
 */
export function CompanySwitcher(): ReactNode {
  const [open, setOpen] = useState(false);
  const [filter, setFilter] = useState('');
  const navigate = useNavigate();
  const current = useCurrentCompany();
  const companies = sortCompanies(useMe().data?.companies ?? []);
  const shown = companies.filter((company) => company.name.toLowerCase().includes(filter.trim().toLowerCase()));
  const choose = (key: string): void => {
    rememberLastCompany(key);
    setOpen(false);
    setFilter('');
    void navigate(`/c/${key}`);
  };

  return (
    <div className="company-switcher">
      <button type="button" aria-expanded={open} aria-haspopup="listbox" onClick={() => { setOpen(!open); }}>
        {current?.name ?? 'Choose a company'}
      </button>
      {open && (
        <div className="company-switcher-menu">
          {companies.length > FilterThreshold && (
            <input aria-label="Filter companies" value={filter} placeholder="Filter" onChange={(event) => { setFilter(event.target.value); }} />
          )}
          <ul role="listbox" aria-label="Companies">
            {shown.map((company) => (
              <li key={company.key} role="option" aria-selected={company.key === current?.key}>
                <button type="button" onClick={() => { choose(company.key); }}>
                  {company.name}
                  {!company.isMember && <span className="staff-mark">Staff view</span>}
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
