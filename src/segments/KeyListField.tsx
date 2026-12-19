import type { ReactNode } from 'react';
import { ChipInput } from '../components/ChipInput';
import { FieldMessages } from '../components/FieldMessages';

/** What a key list field shows and does. */
interface KeyListFieldProps {
  legend: string;
  hint: string;
  keys: string[];
  onChange: (keys: string[]) => void;
  messages: string[];
}

/** Context keys listed one by one, such as a segment's included keys. */
export function KeyListField({ legend, hint, keys, onChange, messages }: KeyListFieldProps): ReactNode {
  return (
    <fieldset className="serve">
      <legend>{legend}</legend>
      <p className="page-status">{hint}</p>
      <ChipInput label={`${legend} context keys`} values={keys} onChange={onChange} placeholder="Type a context key, then Enter" />
      <FieldMessages messages={messages} />
    </fieldset>
  );
}
