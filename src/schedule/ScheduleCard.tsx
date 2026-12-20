import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import type { components } from '../api/schema';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { describeChange, planTarget } from './describeChange';
import { formatLocalTime } from './formatLocalTime';
import { RolloutPlanDialog } from './RolloutPlanDialog';
import { ScheduleChangeDialog } from './ScheduleChangeDialog';
import { useCancelScheduledChange } from './useCancelScheduledChange';
import { useFlagSchedule } from './useFlagSchedule';
import './Schedule.css';
import { Can } from '../access/Can';
import { useCan } from '../access/useCan';

type Change = components['schemas']['ScheduledChangeResponse'];

interface ScheduleCardProps {
  product: string;
  env: string;
  flag: components['schemas']['FlagResponse'];
}

function statusLabel(change: Change): string {
  switch (change.status) {
    case 'applied': return 'Applied';
    case 'failed': return `Failed: ${change.error ?? 'unknown reason'}`;
    case 'cancelled': return 'Cancelled';
    default: return change.status;
  }
}

/** The flag page's Schedule card: pending changes with Cancel, recent history, and the two scheduling dialogs. */
export function ScheduleCard({ product, env, flag }: ScheduleCardProps): ReactNode {
  const headingId = useId();
  const canSchedule = useCan('flags.schedule');
  const schedule = useFlagSchedule(product, env, flag.key);
  const cancel = useCancelScheduledChange(product, env, flag.key);
  const [dialog, setDialog] = useState<'change' | 'rollout' | null>(null);
  const changes = schedule.data?.changes ?? [];
  const pending = changes.filter((change) => change.status === 'pending');
  const finished = changes.filter((change) => change.status !== 'pending');
  const describe = (change: Change): string => {
    const target = change.planId === null || change.planId === undefined ? undefined : planTarget(changes.filter((other) => other.planId === change.planId));
    const step = change.step === null || change.step === undefined ? '' : `Step ${String(change.step)}: `;
    return `${step}${describeChange(change, flag.variations, target)}`;
  };

  return (
    <section className="editor-section schedule-card" aria-labelledby={headingId}>
      <h2 id={headingId}>Schedule</h2>
      <div className="schedule-actions">
        <Can capability="flags.schedule">
          <button type="button" onClick={() => { setDialog('change'); }}>Schedule a change</button>
          {flag.variations.length >= 2 && <button type="button" onClick={() => { setDialog('rollout'); }}>Progressive rollout</button>}
        </Can>
      </div>
      <ApiErrorBanner error={schedule.error ?? cancel.error} />
      {schedule.data !== undefined && pending.length === 0 && <p className="page-status">Nothing scheduled.</p>}
      {pending.length > 0 && (
        <ul className="schedule-list" aria-label="Pending changes">
          {pending.map((change) => {
            const inPlan = change.planId !== null && change.planId !== undefined;
            return (
              <li key={change.id}>
                <span><time dateTime={change.runAt}>{formatLocalTime(change.runAt)}</time> · {describe(change)}</span>
                <button type="button" disabled={!canSchedule || cancel.isPending} onClick={() => { cancel.mutate({ id: change.id, laterSteps: inPlan }); }}>
                  {inPlan ? 'Cancel this and later steps' : 'Cancel'}
                </button>
              </li>
            );
          })}
        </ul>
      )}
      {finished.length > 0 && (
        <>
          <h3 className="schedule-history-heading">Recent</h3>
          <ul className="schedule-list schedule-history" aria-label="Recent changes">
            {finished.map((change) => (
              <li key={change.id} className={`schedule-${change.status}`}>
                <span><time dateTime={change.runAt}>{formatLocalTime(change.runAt)}</time> · {describe(change)}</span>
                <span className="schedule-status">{statusLabel(change)}</span>
              </li>
            ))}
          </ul>
        </>
      )}
      {dialog === 'change' && <ScheduleChangeDialog product={product} env={env} flag={flag} onClose={() => { setDialog(null); }} />}
      {dialog === 'rollout' && <RolloutPlanDialog product={product} env={env} flag={flag} onClose={() => { setDialog(null); }} />}
    </section>
  );
}
