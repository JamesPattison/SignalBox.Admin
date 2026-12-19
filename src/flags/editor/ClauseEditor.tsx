import { useId } from 'react';
import type { ReactNode } from 'react';
import { ChipInput } from '../../components/ChipInput';
import { FieldMessages } from '../../components/FieldMessages';
import type { InValueType } from '../clauses/opKinds';
import { opKind, opLabel } from '../clauses/opKinds';
import { parseClauseValues } from '../clauses/parseClauseValues';
import type { ClauseDraft } from './draft';
import { SegmentValues } from './SegmentValues';

/** What a clause editor shows and does. */
interface ClauseEditorProps {
  /** The group's name, such as "Condition 1". */
  legend: string;
  clause: ClauseDraft;
  /** The operators offered. */
  ops: string[];
  onChange: (clause: ClauseDraft) => void;
  /** Removes the clause; absent when it is the rule's only one. */
  onRemove?: (() => void) | undefined;
  /** Server messages for the values, and for the rest of the clause. */
  valueMessages: string[];
  otherMessages: string[];
}

/** Which values an `in` clause sends. */
const InTypes: { value: InValueType; label: string }[] = [
  { value: 'text', label: 'Text' },
  { value: 'number', label: 'Number' },
  { value: 'boolean', label: 'True or false' },
];

/** One condition: attribute, operator, values (segments for "is in segment") and Not. */
export function ClauseEditor({ legend, clause, ops, onChange, onRemove, valueMessages, otherMessages }: ClauseEditorProps): ReactNode {
  const messageId = useId();
  const parsed = parseClauseValues(clause.op, clause.raw, clause.valueType);
  const messages = [...('error' in parsed ? [parsed.error] : []), ...valueMessages];
  const setRaw = (raw: string[]): void => { onChange({ ...clause, raw }); };
  return (
    <fieldset className="clause">
      <legend className="visually-hidden">{legend}</legend>
      <input type="text" aria-label="Attribute" placeholder="Attribute, such as country" value={clause.attribute} onChange={(event) => { onChange({ ...clause, attribute: event.target.value }); }} />
      <label className="clause-negate">
        <input type="checkbox" checked={clause.negate} onChange={(event) => { onChange({ ...clause, negate: event.target.checked }); }} />
        Not
      </label>
      <select aria-label="Operator" value={clause.op} onChange={(event) => { onChange({ ...clause, op: event.target.value }); }}>
        {(ops.includes(clause.op) ? ops : [...ops, clause.op]).map((op) => <option key={op} value={op}>{opLabel(op)}</option>)}
      </select>
      {clause.op === 'in' && (
        <select aria-label="Value type" value={clause.valueType} onChange={(event) => { onChange({ ...clause, valueType: event.target.value as InValueType }); }}>
          {InTypes.map((type) => <option key={type.value} value={type.value}>{type.label}</option>)}
        </select>
      )}
      {opKind(clause.op) === 'segment'
        ? <SegmentValues values={clause.raw} onChange={setRaw} />
        : <ChipInput label="Values" values={clause.raw} onChange={setRaw} invalidMessageId={messages.length > 0 ? messageId : undefined} placeholder="Type a value, then Enter" />}
      {onRemove !== undefined && <button type="button" onClick={onRemove}>Remove condition</button>}
      <FieldMessages id={messageId} messages={[...messages, ...otherMessages]} />
    </fieldset>
  );
}
