import { useQueryClient } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router';
import { useCurrentCompany } from '../company/useCurrentCompany';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { peopleWrites } from '../people/peopleWrites';
import { usePeopleMutation } from '../people/usePeopleMutation';

/** "Leave {company}" for members, after a confirm. The last Owner gets told to add another Owner first. */
export function LeaveCompanyButton(): ReactNode {
  const company = useCurrentCompany();
  const leave = usePeopleMutation<undefined>((client, companyKey) => peopleWrites.leave(client, companyKey));
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  if (company === undefined || !company.isMember) {
    return null;
  }

  const confirmLeave = (): void => {
    if (window.confirm(`Leave ${company.name}? You lose access until someone invites you again.`)) {
      leave.mutate(undefined, {
        onSuccess: () => { void queryClient.invalidateQueries({ queryKey: ['me'] }).then(() => navigate('/')); },
      });
    }
  };

  return (
    <>
      <button type="button" className="link-button" onClick={confirmLeave}>Leave {company.name}</button>
      <ApiErrorBanner error={leave.error} />
    </>
  );
}
