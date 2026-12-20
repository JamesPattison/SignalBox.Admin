import { useId, useState } from 'react';
import type { ReactNode } from 'react';
import type { components } from '../api/schema';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { Dialog } from '../components/Dialog';
import { VariationSelect } from '../flags/editor/VariationSelect';
import { toLocalInputValue } from './formatLocalTime';
import { toUtcIso } from './toUtcIso';
import { useCreateScheduledChange } from './useCreateScheduledChange';

type Mode = 'on' | 'off' | 'variation';

interface ScheduleChangeDialogProps {
  product: string;
  env: string;
  flag: components['schemas']['FlagResponse'];
  onClose: () => void;
}

/** In one hour from now, on the minute, as a `datetime-local` value. */
export function inAnHour(): string {
  const time = new Date(Date.now() + 3_600_000);
  time.setSeconds(0, 0);
  return toLocalInputValue(time);
}

/** Schedules one change for a local date and time: turn on, turn off, or serve a variation by default. */
export function ScheduleChangeDialog({ product, env, flag, onClose }: ScheduleChangeDialogProps): ReactNode {
  const radioName = useId();
  const create = useCreateScheduledChange(product, env, flag.key);
  const [when, setWhen] = useState(inAnHour);
  const [mode, setMode] = useState<Mode>(flag.configuration.on ? 'off' : 'on');
  const [variation, setVariation] = useState(flag.configuration.fallthrough.variation ?? 0);
  const runAt = toUtcIso(when);

  const submit = (): void => {
    if (runAt === null) {
      return;
    }

    const body = mode === 'variation' ? { runAt, fallthrough: { variation } } : { runAt, on: mode === 'on' };
    create.mutate(body, { onSuccess: onClose });
  };

  return (
    <Dialog title="Schedule a change" onClose={onClose}>
      <ApiErrorBanner error={create.error} />
      <label className="schedule-field">When <input type="datetime-local" value={when} onChange={(event) => { setWhen(event.target.value); }} /></label>
      <fieldset className="schedule-modes">
        <legend>Change</legend>
        <label><input type="radio" name={radioName} checked={mode === 'on'} onChange={() => { setMode('on'); }} /> Turn on</label>
        <label><input type="radio" name={radioName} checked={mode === 'off'} onChange={() => { setMode('off'); }} /> Turn off</label>
        <label><input type="radio" name={radioName} checked={mode === 'variation'} onChange={() => { setMode('variation'); }} /> Serve a variation by default</label>
        {mode === 'variation' && <VariationSelect label="Variation" variations={flag.variations} value={variation} onChange={setVariation} />}
      </fieldset>
      <div className="dialog-actions">
        <button type="button" className="primary" disabled={runAt === null || create.isPending} onClick={submit}>Schedule</button>
        <button type="button" onClick={onClose}>Cancel</button>
      </div>
    </Dialog>
  );
}
