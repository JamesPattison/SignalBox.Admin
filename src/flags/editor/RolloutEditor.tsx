import type { ReactNode } from 'react';
import type { components } from '../../api/schema';
import { percentToWeight } from '../rollout/percentToWeight';
import { remainingWeight } from '../rollout/remainingWeight';
import { variationLabel } from './variationLabel';

/** What a rollout editor shows and does. */
interface RolloutEditorProps {
  /** The flag's variations. */
  variations: components['schemas']['VariationDto'][];
  /** One typed percentage per variation. */
  percents: string[];
  /** Called with the new percentages. */
  onChange: (percents: string[]) => void;
}

/** What is left, said in words. */
function describeRemaining(remaining: number | null): string {
  if (remaining === null) {
    return 'Enter a percentage from 0 to 100, with up to 2 decimals, for each variation.';
  }

  if (remaining === 0) {
    return 'Adds up to 100%.';
  }

  return remaining > 0 ? `${String(remaining / 100)}% left to allocate.` : `${String(-remaining / 100)}% over 100%.`;
}

/** One percentage per variation, with what is left to allocate; an invalid percentage is marked. */
export function RolloutEditor({ variations, percents, onChange }: RolloutEditorProps): ReactNode {
  const weights = percents.map(percentToWeight);
  const remaining = remainingWeight(weights);
  return (
    <div className="rollout">
      {variations.map((variation, index) => (
         
        <label key={index} className="rollout-row">
          <span>{variationLabel(variation)}</span>
          <input
            type="text"
            inputMode="decimal"
            aria-label={`${variationLabel(variation)} percentage`}
            aria-invalid={weights[index] === null}
            value={percents[index] ?? ''}
            onChange={(event) => { onChange(percents.map((percent, at) => (at === index ? event.target.value : percent))); }}
          />
          <span aria-hidden="true">%</span>
        </label>
      ))}
      <p className={remaining === 0 ? 'rollout-total' : 'rollout-total rollout-total-invalid'}>{describeRemaining(remaining)}</p>
    </div>
  );
}
