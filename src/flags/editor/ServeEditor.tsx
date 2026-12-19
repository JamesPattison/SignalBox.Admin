import { useId } from 'react';
import type { ReactNode } from 'react';
import type { components } from '../../api/schema';
import { FieldMessages } from '../../components/FieldMessages';
import type { ServeDraft } from './draft';
import { RolloutEditor } from './RolloutEditor';
import { VariationSelect } from './VariationSelect';

/** What a serve editor shows and does. */
interface ServeEditorProps {
  /** The group's name, such as "Default rule" or "Rule 1 serves". */
  legend: string;
  /** The flag's variations. */
  variations: components['schemas']['VariationDto'][];
  /** What is served. */
  value: ServeDraft;
  /** Called with the new serve. */
  onChange: (value: ServeDraft) => void;
  /** Server messages for this serve. */
  messages: string[];
}

/** Serve one variation, or split by percentage: used for the default rule and for each rule. */
export function ServeEditor({ legend, variations, value, onChange, messages }: ServeEditorProps): ReactNode {
  const name = useId();
  return (
    <fieldset className="serve">
      <legend>{legend}</legend>
      <div className="serve-modes">
        <label>
          <input type="radio" name={name} checked={value.mode === 'variation'} onChange={() => { onChange({ ...value, mode: 'variation' }); }} />
          Serve variation
        </label>
        <label>
          <input type="radio" name={name} checked={value.mode === 'rollout'} onChange={() => { onChange({ ...value, mode: 'rollout' }); }} />
          Percentage rollout
        </label>
      </div>
      {value.mode === 'variation'
        ? <VariationSelect label="Variation" variations={variations} value={value.variation} onChange={(variation) => { onChange({ ...value, variation }); }} />
        : <RolloutEditor variations={variations} percents={value.percents} onChange={(percents) => { onChange({ ...value, percents }); }} />}
      <FieldMessages messages={messages} />
    </fieldset>
  );
}
