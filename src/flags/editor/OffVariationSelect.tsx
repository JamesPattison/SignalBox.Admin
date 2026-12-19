import type { ReactNode } from 'react';
import type { components } from '../../api/schema';
import { FieldMessages } from '../../components/FieldMessages';
import { VariationSelect } from './VariationSelect';

/** The variation served while the flag is off. */
export function OffVariationSelect(props: { variations: components['schemas']['VariationDto'][]; value: number; onChange: (value: number) => void; messages: string[] }): ReactNode {
  return (
    <label className="editor-field">
      <span>Serve when off</span>
      <VariationSelect label="Serve when off" variations={props.variations} value={props.value} onChange={props.onChange} />
      <FieldMessages messages={props.messages} />
    </label>
  );
}
