import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useNavigate, useParams } from 'react-router';
import { unwrap } from '../api/unwrap';
import { useApi } from '../api/useApi';
import { useMe } from '../auth/useMe';
import { rememberLastCompany } from '../company/lastCompany';
import { ApiErrorBanner } from '../components/ApiErrorBanner';

/**
 * Accepts the invitation in the link. Needs a signed-in person (or pending identity): a signed-out visitor is sent to
 * sign-in by the API client and comes back here. Then it opens the company.
 */
export function AcceptInvitationPage(): ReactNode {
  const { token = '' } = useParams();
  const { client } = useApi();
  const me = useMe();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [error, setError] = useState<unknown>(null);
  const started = useRef(false);
  const signedIn = me.data !== undefined;
  useEffect(() => {
    if (!signedIn || started.current) {
      return;
    }

    started.current = true;
    const accept = async (): Promise<void> => {
      try {
        const accepted = unwrap(await client.POST('/auth/invitations/accept', { body: { token } }));
        rememberLastCompany(accepted.companyKey);
        await queryClient.invalidateQueries({ queryKey: ['me'] });
        void navigate(`/c/${accepted.companyKey}`, { replace: true });
      } catch (caught) {
        setError(caught);
      }
    };
    void accept();
  }, [signedIn, client, token, queryClient, navigate]);

  return (
    <main className="shell-main">
      <h1>Accepting your invitation</h1>
      {error === null ? <p className="page-status">One moment…</p> : <ApiErrorBanner error={error} />}
      {me.data !== undefined && error !== null && <p className="page-status">Signed in as {me.data.signedInEmail}.</p>}
    </main>
  );
}
