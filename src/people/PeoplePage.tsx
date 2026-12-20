import type { ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import { Can } from '../access/Can';
import { InvitationsPage } from './InvitationsPage';
import { MembersPage } from './MembersPage';
import { TeamsPage } from './TeamsPage';
import './People.css';

/** The tabs of the People area; `?tab=` picks one. */
const Tabs = [
  { key: 'members', label: 'Members' },
  { key: 'teams', label: 'Teams' },
  { key: 'invitations', label: 'Invitations' },
] as const;

/** Members, teams and invitations, for people with `members.manage`. */
export function PeoplePage(): ReactNode {
  const [params, setParams] = useSearchParams();
  const tab = Tabs.find((candidate) => candidate.key === params.get('tab'))?.key ?? 'members';
  return (
    <main className="shell-main">
      <Can capability="members.manage" fallback={<p className="page-status">You don&apos;t have permission to manage people and teams.</p>}>
        <h1>People</h1>
        <div role="tablist" aria-label="People" className="tabs">
          {Tabs.map((candidate) => (
            <button key={candidate.key} type="button" role="tab" aria-selected={tab === candidate.key} onClick={() => { setParams({ tab: candidate.key }); }}>
              {candidate.label}
            </button>
          ))}
        </div>
        {tab === 'members' && <MembersPage />}
        {tab === 'teams' && <TeamsPage />}
        {tab === 'invitations' && <InvitationsPage />}
      </Can>
    </main>
  );
}
