import type { ReactNode } from 'react';
import { TextField } from '../../components/TextField';
import type { FieldErrors } from '../../forms/fieldErrors';
import { parseVariationValue } from '../create/parseVariationValue';
import type { FlagKindName } from './flagKinds';
import type { VariationRow } from './variationRows';
import { MaxVariations } from './variationRows';
import './VariationsFields.css';

/** What the variation fields show and do. */
interface VariationsFieldsProps {
  kind: FlagKindName;
  rows: VariationRow[];
  onChange: (rows: VariationRow[]) => void;
  /** Whether variations can be added and removed; the API fixes the count once a flag exists. */
  fixedCount: boolean;
  errors: FieldErrors;
}

/** The value typed so far is wrong; a blank value is only marked once the form is submitted by the API. */
function valueMessages(kind: FlagKindName, row: VariationRow, errors: FieldErrors, index: number): string[] {
  const parsed = parseVariationValue(kind, row.value);
  const local = 'error' in parsed && row.value !== '' ? [parsed.error] : [];
  return [...local, ...errors.at(`variations[${String(index)}]`), ...errors.at(`variations[${String(index)}].value`)];
}

/** One row per variation: value and optional name. Boolean values are fixed to true and false. */
export function VariationsFields({ kind, rows, onChange, fixedCount, errors }: VariationsFieldsProps): ReactNode {
  const resizable = !fixedCount && kind !== 'Boolean';
  const set = (index: number, patch: Partial<VariationRow>): void => { onChange(rows.map((row, at) => (at === index ? { ...row, ...patch } : row))); };
  return (
    <fieldset className="variations">
      <legend>Variations</legend>
      {rows.map((row, index) => (
        // Variations are positional: the index is the identity the API uses.
        <div key={index} className="variation-row">
          <TextField label={`Value of variation ${String(index + 1)}`} hideLabel value={row.value} readOnly={kind === 'Boolean'} placeholder="Value" onChange={(value) => { set(index, { value }); }} messages={valueMessages(kind, row, errors, index)} />
          <TextField label={`Name of variation ${String(index + 1)}`} hideLabel value={row.name} placeholder="Name (optional)" onChange={(name) => { set(index, { name }); }} messages={errors.at(`variations[${String(index)}].name`)} />
          {resizable && rows.length > 2 && <button type="button" onClick={() => { onChange(rows.filter((_, at) => at !== index)); }}>{`Remove variation ${String(index + 1)}`}</button>}
        </div>
      ))}
      {resizable && rows.length < MaxVariations && <button type="button" onClick={() => { onChange([...rows, { value: '', name: '' }]); }}>Add variation</button>}
      {errors.at('variations').map((message) => <p key={message} className="field-messages">{message}</p>)}
    </fieldset>
  );
}
