import type { ReactNode } from 'react';
import type { components } from '../../api/schema';
import { FieldMessages } from '../../components/FieldMessages';
import type { FieldErrors } from '../../forms/fieldErrors';
import { ClauseList } from './ClauseList';
import type { RuleDraft } from './draft';
import { rulePaths, servePaths } from './editorPaths';
import { ServeEditor } from './ServeEditor';

/** What one rule's editor shows and does. */
interface RuleEditorProps {
  index: number;
  count: number;
  rule: RuleDraft;
  variations: components['schemas']['VariationDto'][];
  errors: FieldErrors;
  onChange: (rule: RuleDraft) => void;
  onRemove: () => void;
  onMove: (to: number) => void;
}

/** One rule: its conditions, all of which must match, and what it serves. */
export function RuleEditor({ index, count, rule, variations, errors, onChange, onRemove, onMove }: RuleEditorProps): ReactNode {
  const name = `Rule ${String(index + 1)}`;
  const base = `rules[${String(index)}]`;
  return (
    <fieldset className="rule">
      <legend>{name}</legend>
      <div className="rule-actions">
        <button type="button" disabled={index === 0} onClick={() => { onMove(index - 1); }}>Move rule up</button>
        <button type="button" disabled={index === count - 1} onClick={() => { onMove(index + 1); }}>Move rule down</button>
        <button type="button" onClick={onRemove}>Remove rule</button>
      </div>
      <FieldMessages messages={rulePaths(base).flatMap((path) => errors.at(path))} />
      <ClauseList clauses={rule.clauses} onChange={(clauses) => { onChange({ ...rule, clauses }); }} ruleBase={base} errors={errors} />
      <ServeEditor legend={`${name} serves`} variations={variations} value={rule.serve} onChange={(serve) => { onChange({ ...rule, serve }); }} messages={servePaths(`${base}.serve`).flatMap((path) => errors.at(path))} />
    </fieldset>
  );
}
