import { useState } from 'react';
import type { ReactNode } from 'react';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { formatUtc } from '../components/formatUtc';
import { TextField } from '../components/TextField';
import { NewInvitationReveal } from './NewInvitationReveal';
import { peopleWrites } from './peopleWrites';
import { usePeopleMutation } from './usePeopleMutation';
import { useInvitations, useTeams } from './usePeopleQueries';

/** Invite an email into chosen teams, then see pending invitations and revoke them. */
export function InvitationsPage(): ReactNode {
  const invitations = useInvitations();
  const teams = useTeams().data ?? [];
  const create = usePeopleMutation(peopleWrites.createInvitation);
  const revoke = usePeopleMutation(peopleWrites.revokeInvitation);
  const [email, setEmail] = useState('');
  const [teamIds, setTeamIds] = useState<string[]>([]);
  const [revealed, setRevealed] = useState<{ email: string; link: string } | null>(null);
  const toggleTeam = (id: string): void => { setTeamIds(teamIds.includes(id) ? teamIds.filter((existing) => existing !== id) : [...teamIds, id]); };
  const submit = (): void => {
    create.mutate({ email: email.trim(), teamIds }, {
      onSuccess: (created) => { setRevealed({ email: created.email, link: created.link }); setEmail(''); setTeamIds([]); },
    });
  };

  return (
    <section>
      <form className="invite-form" onSubmit={(event) => { event.preventDefault(); submit(); }}>
        <TextField label="Email" value={email} onChange={setEmail} placeholder="name@example.com" />
        <fieldset>
          <legend>Teams</legend>
          {teams.map((team) => (
            <label key={team.id}><input type="checkbox" checked={teamIds.includes(team.id)} onChange={() => { toggleTeam(team.id); }} /> {team.name}</label>
          ))}
        </fieldset>
        <button type="submit" className="primary" disabled={email.trim() === '' || create.isPending}>Invite</button>
      </form>
      <ApiErrorBanner error={create.error ?? revoke.error ?? invitations.error} />
      <h2>Pending</h2>
      {invitations.data?.length === 0 && <p className="page-status">No pending invitations.</p>}
      <ul className="invitation-list">
        {invitations.data?.map((invitation) => (
          <li key={invitation.id}>
            {invitation.email} <span className="page-status">expires {formatUtc(invitation.expiresAt)}</span>{' '}
            <button type="button" onClick={() => { revoke.mutate(invitation.id); }}>Revoke <span className="visually-hidden">{invitation.email}</span></button>
          </li>
        ))}
      </ul>
      {revealed !== null && <NewInvitationReveal email={revealed.email} link={revealed.link} onClose={() => { setRevealed(null); }} />}
    </section>
  );
}
