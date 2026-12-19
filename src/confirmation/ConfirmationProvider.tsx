import { useCallback, useState } from 'react';
import type { ReactNode } from 'react';
import { ConfirmationContext } from './ConfirmationContext';
import { ConfirmEnvironmentDialog } from './ConfirmEnvironmentDialog';

/** The confirmation being asked, and who is waiting for the answer. */
interface Pending {
  environmentName: string;
  answer: (confirmed: boolean) => void;
}

/** Lets any write below ask for an environment confirmation, and shows the dialog while one is asked. */
export function ConfirmationProvider({ children }: { children: ReactNode }): ReactNode {
  const [pending, setPending] = useState<Pending | null>(null);
  const ask = useCallback((environmentName: string) => new Promise<boolean>((resolve) => {
    setPending({ environmentName, answer: resolve });
  }), []);
  const finish = (confirmed: boolean): void => {
    pending?.answer(confirmed);
    setPending(null);
  };

  return (
    <ConfirmationContext value={ask}>
      {children}
      {pending !== null && (
        <ConfirmEnvironmentDialog environmentName={pending.environmentName} onConfirm={() => { finish(true); }} onCancel={() => { finish(false); }} />
      )}
    </ConfirmationContext>
  );
}
