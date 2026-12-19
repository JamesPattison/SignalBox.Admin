import type { ReactNode } from 'react';
import type { components } from '../../api/schema';
import { FieldMessages } from '../../components/FieldMessages';
import type { FieldErrors } from '../../forms/fieldErrors';
import { ClauseEditor } from './ClauseEditor';
import type { RuleDraft } from './draft';
import { clausePaths, rulePaths, servePaths } from './editorPaths';
import { newClause } from './newDrafts';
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
  const at = (paths: string[]): string[] => paths.flatMap((path) => errors.at(path));
  return (
    <fieldset className="rule">
      <legend>{name}</legend>
      <div className="rule-actions">
        <button type="button" disabled={index === 0} onClick={() => { onMove(index - 1); }}>Move rule up</button>
        <button type="button" disabled={index === count - 1} onClick={() => { onMove(index + 1); }}>Move rule down</button>
        <button type="button" onClick={onRemove}>Remove rule</button>
      </div>
      <FieldMessages messages={at(rulePaths(index))} />
      {rule.clauses.map((clause, clauseIndex) => (
        <ClauseEditor
          // Clauses have no id; their position is their identity within the rule.
           
          key={clauseIndex}
          legend={`Condition ${String(clauseIndex + 1)}`}
          clause={clause}
          onChange={(next) => { onChange({ ...rule, clauses: rule.clauses.map((item, i) => (i === clauseIndex ? next : item)) }); }}
          onRemove={rule.clauses.length > 1 ? () => { onChange({ ...rule, clauses: rule.clauses.filter((_, i) => i !== clauseIndex) }); } : undefined}
          valueMessages={errors.at(`rules[${String(index)}].clauses[${String(clauseIndex)}].values`)}
          otherMessages={at(clausePaths(index, clauseIndex))}
        />
      ))}
      <button type="button" onClick={() => { onChange({ ...rule, clauses: [...rule.clauses, newClause()] }); }}>Add condition</button>
      <ServeEditor legend={`${name} serves`} variations={variations} value={rule.serve} onChange={(serve) => { onChange({ ...rule, serve }); }} messages={at(servePaths(`rules[${String(index)}].serve`))} />
    </fieldset>
  );
}
