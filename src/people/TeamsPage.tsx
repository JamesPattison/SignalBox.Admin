import { useState } from 'react';
import type { ReactNode } from 'react';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { TextField } from '../components/TextField';
import type { Team } from './peopleTypes';
import { peopleWrites } from './peopleWrites';
import { TeamDetail } from './TeamDetail';
import { usePeopleMutation } from './usePeopleMutation';
import { useTeams } from './usePeopleQueries';

function TeamHeading({ team }: { team: Team }): ReactNode {
  const rename = usePeopleMutation(peopleWrites.renameTeam);
  const remove = usePeopleMutation(peopleWrites.deleteTeam);
  const askRename = (): void => {
    const name = window.prompt('New team name', team.name);
    if (name !== null && name.trim() !== '') {
      rename.mutate({ teamId: team.id, name: name.trim() });
    }
  };

  return (
    <div className="team-heading">
      <h2>{team.name}</h2>
      {!team.isOwners && <button type="button" onClick={askRename}>Rename</button>}
      {!team.isOwners && (
        <button type="button" onClick={() => { if (window.confirm(`Delete the team ${team.name}?`)) { remove.mutate(team.id); } }}>Delete team</button>
      )}
      <ApiErrorBanner error={rename.error ?? remove.error} />
    </div>
  );
}

/** Teams: create one, and for each its members and grants. */
export function TeamsPage(): ReactNode {
  const teams = useTeams();
  const create = usePeopleMutation(peopleWrites.createTeam);
  const [name, setName] = useState('');
  return (
    <section>
      <form className="inline-form" onSubmit={(event) => { event.preventDefault(); create.mutate(name.trim(), { onSuccess: () => { setName(''); } }); }}>
        <TextField label="New team name" value={name} onChange={setName} />
        <button type="submit" className="primary" disabled={name.trim() === '' || create.isPending}>Create team</button>
      </form>
      <ApiErrorBanner error={create.error ?? teams.error} />
      {teams.data?.map((team) => (
        <article key={team.id} className="team-card" aria-label={team.name}>
          <TeamHeading team={team} />
          <TeamDetail team={team} />
        </article>
      ))}
    </section>
  );
}
