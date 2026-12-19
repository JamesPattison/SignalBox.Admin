import type { ReactNode } from 'react';
import type { components } from '../../api/schema';
import { ChipInput } from '../../components/ChipInput';
import { FieldMessages } from '../../components/FieldMessages';
import { variationLabel } from './variationLabel';

/** What the targets editor shows and does. */
interface TargetsEditorProps {
  variations: components['schemas']['VariationDto'][];
  /** Context keys, one list per variation. */
  targetKeys: string[][];
  onChange: (targetKeys: string[][]) => void;
  messages: string[];
}

/** Individual targets: context keys that always get a given variation, checked before any rule. */
export function TargetsEditor({ variations, targetKeys, onChange, messages }: TargetsEditorProps): ReactNode {
  return (
    <section className="editor-section">
      <h2>Individual targets</h2>
      {variations.map((variation, index) => (
         
        <div key={index} className="target-row">
          <span className="target-variation">{variationLabel(variation)}</span>
          <ChipInput
            label={`Targets for ${variationLabel(variation)}`}
            values={targetKeys[index] ?? []}
            onChange={(keys) => { onChange(variations.map((_, at) => (at === index ? keys : targetKeys[at] ?? []))); }}
            placeholder="Type a context key, then Enter"
          />
        </div>
      ))}
      <FieldMessages messages={messages} />
    </section>
  );
}
