import type { ReactNode } from 'react';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { peopleWrites } from './peopleWrites';
import { usePeopleMutation } from './usePeopleMutation';
import { useMembers } from './usePeopleQueries';

/** Every member with their teams, and Remove (after a confirm). The last Owner can't be removed. */
export function MembersPage(): ReactNode {
  const members = useMembers();
  const remove = usePeopleMutation(peopleWrites.removeMember);
  const confirmRemove = (personId: string, name: string): void => {
    if (window.confirm(`Remove ${name} from the company? They lose access to everything in it.`)) {
      remove.mutate(personId);
    }
  };

  return (
    <section>
      <ApiErrorBanner error={remove.error ?? members.error} />
      {members.data === undefined
        ? <p className="page-status">{members.isError ? '' : 'Loading members…'}</p>
        : (
          <table className="data-table" aria-label="Members">
            <thead><tr><th>Name</th><th>Email</th><th>Teams</th><th><span className="visually-hidden">Actions</span></th></tr></thead>
            <tbody>
              {members.data.map((member) => (
                <tr key={member.personId}>
                  <td>{member.displayName}</td>
                  <td>{member.email}</td>
                  <td>{member.teams.map((team) => team.name).join(', ')}</td>
                  <td>
                    <button type="button" disabled={remove.isPending} onClick={() => { confirmRemove(member.personId, member.displayName); }}>
                      Remove <span className="visually-hidden">{member.displayName}</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
    </section>
  );
}
