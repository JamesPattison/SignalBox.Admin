import { useState } from 'react';
import type { ReactNode } from 'react';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { describeGrant } from './describeGrant';
import { GrantPicker } from './GrantPicker';
import type { Team } from './peopleTypes';
import { peopleWrites } from './peopleWrites';
import { usePeopleMutation } from './usePeopleMutation';
import { useMembers } from './usePeopleQueries';

/** One team: its members (add and remove) and grants. The Owners team keeps its name and grant; only members change. */
export function TeamDetail({ team }: { team: Team }): ReactNode {
  const members = useMembers().data ?? [];
  const [personId, setPersonId] = useState('');
  const addMember = usePeopleMutation(peopleWrites.addTeamMember);
  const removeMember = usePeopleMutation(peopleWrites.removeTeamMember);
  const addGrant = usePeopleMutation(peopleWrites.addGrant);
  const removeGrant = usePeopleMutation(peopleWrites.removeGrant);
  const candidates = members.filter((member) => !team.members.some((existing) => existing.personId === member.personId));
  return (
    <div className="team-detail">
      <ApiErrorBanner error={addMember.error ?? removeMember.error ?? addGrant.error ?? removeGrant.error} />
      <h3>Members</h3>
      <ul>
        {team.members.map((member) => (
          <li key={member.personId}>
            {member.displayName} <span className="page-status">{member.email}</span>{' '}
            <button type="button" onClick={() => { removeMember.mutate({ teamId: team.id, personId: member.personId }); }}>
              Remove <span className="visually-hidden">{member.displayName} from {team.name}</span>
            </button>
          </li>
        ))}
      </ul>
      <label>
        Add member
        <select value={personId} onChange={(event) => { setPersonId(event.target.value); }}>
          <option value="">Choose a member</option>
          {candidates.map((member) => <option key={member.personId} value={member.personId}>{member.displayName}</option>)}
        </select>
      </label>
      <button type="button" disabled={personId === ''} onClick={() => { addMember.mutate({ teamId: team.id, personId }); setPersonId(''); }}>Add</button>
      <h3>Grants</h3>
      <ul>
        {team.grants.map((grant) => (
          <li key={grant.id}>
            {describeGrant(grant)}{' '}
            {!team.isOwners && <button type="button" onClick={() => { removeGrant.mutate({ teamId: team.id, grantId: grant.id }); }}>Remove grant</button>}
          </li>
        ))}
      </ul>
      {!team.isOwners && <GrantPicker pending={addGrant.isPending} onAdd={(grant) => { addGrant.mutate({ teamId: team.id, grant }); }} />}
    </div>
  );
}
