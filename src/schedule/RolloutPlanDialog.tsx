import { useState } from 'react';
import type { ReactNode } from 'react';
import type { components } from '../api/schema';
import { ApiErrorBanner } from '../components/ApiErrorBanner';
import { Dialog } from '../components/Dialog';
import { variationLabel } from '../flags/editor/variationLabel';
import { VariationSelect } from '../flags/editor/VariationSelect';
import { buildRolloutSteps, parseRolloutPercents } from './buildRolloutSteps';
import { formatLocalTime } from './formatLocalTime';
import { inAnHour } from './ScheduleChangeDialog';
import { toUtcIso } from './toUtcIso';
import { useCreateRolloutPlan } from './useCreateRolloutPlan';

/** The intervals offered between steps. */
const Intervals: readonly { label: string; ms: number }[] = [
  { label: '1 minute', ms: 60_000 },
  { label: '15 minutes', ms: 15 * 60_000 },
  { label: '1 hour', ms: 3_600_000 },
  { label: '1 day', ms: 86_400_000 },
];

const PresetSteps = '10, 25, 50, 100';

interface RolloutPlanDialogProps {
  project: string;
  env: string;
  flag: components['schemas']['FlagResponse'];
  onClose: () => void;
}

/**
 * Plans a progressive rollout: which variation replaces which, the percentages, the start and the interval, with a
 * preview of every step in local time. Raising a step never takes the variation away from a user who had it.
 */
export function RolloutPlanDialog({ project, env, flag, onClose }: RolloutPlanDialogProps): ReactNode {
  const create = useCreateRolloutPlan(project, env, flag.key);
  const initialBaseline = flag.configuration.fallthrough.variation ?? flag.configuration.offVariation;
  const [baseline, setBaseline] = useState(initialBaseline);
  const [variation, setVariation] = useState(initialBaseline === 0 ? 1 : 0);
  const [stepsText, setStepsText] = useState(PresetSteps);
  const [start, setStart] = useState(inAnHour);
  const [interval, setInterval] = useState('1 hour');
  const [turnOn, setTurnOn] = useState(!flag.configuration.on);
  const percents = parseRolloutPercents(stepsText);
  const startIso = toUtcIso(start);
  const intervalMs = Intervals.find((option) => option.label === interval)?.ms ?? 3_600_000;
  const steps = percents === null || startIso === null ? [] : buildRolloutSteps(percents, new Date(startIso), intervalMs);
  const sameVariation = variation === baseline;
  const label = variationLabel(flag.variations[variation] ?? { value: null });

  const submit = (): void => {
    create.mutate(
      { variation, baselineVariation: baseline, turnOn: turnOn && !flag.configuration.on, steps: steps.map((step) => ({ runAt: step.runAt.toISOString(), percent: step.percent })) },
      { onSuccess: onClose },
    );
  };

  return (
    <Dialog title="Progressive rollout" onClose={onClose}>
      <ApiErrorBanner error={create.error} />
      <div className="schedule-grid">
        <label className="schedule-field">Roll out <VariationSelect label="Roll out" variations={flag.variations} value={variation} onChange={setVariation} /></label>
        <label className="schedule-field">Replacing <VariationSelect label="Replacing" variations={flag.variations} value={baseline} onChange={setBaseline} /></label>
        <label className="schedule-field">Steps (%) <input type="text" aria-label="Steps (%)" value={stepsText} onChange={(event) => { setStepsText(event.target.value); }} /></label>
        <label className="schedule-field">Start <input type="datetime-local" value={start} onChange={(event) => { setStart(event.target.value); }} /></label>
        <label className="schedule-field">Interval
          <select aria-label="Interval" value={interval} onChange={(event) => { setInterval(event.target.value); }}>
            {Intervals.map((option) => <option key={option.label} value={option.label}>{option.label}</option>)}
          </select>
        </label>
      </div>
      {!flag.configuration.on && (
        <label className="schedule-field"><input type="checkbox" checked={turnOn} onChange={(event) => { setTurnOn(event.target.checked); }} /> Turn the flag on with the first step</label>
      )}
      {percents === null && <p className="field-error" role="alert">Steps must rise, each above 0 and at most 100, with at most two decimals (up to 20 steps).</p>}
      {sameVariation && <p className="field-error" role="alert">Pick two different variations.</p>}
      <ol className="schedule-preview" aria-label="Steps preview">
        {steps.map((step) => <li key={step.percent}>{formatLocalTime(step.runAt)} · {label} to {step.percent}%</li>)}
      </ol>
      <div className="dialog-actions">
        <button type="button" className="primary" disabled={steps.length === 0 || sameVariation || create.isPending} onClick={submit}>Schedule rollout</button>
        <button type="button" onClick={onClose}>Cancel</button>
      </div>
    </Dialog>
  );
}
