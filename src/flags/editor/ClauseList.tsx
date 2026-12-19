import type { ReactNode } from 'react';
import type { FieldErrors } from '../../forms/fieldErrors';
import { OpNames } from '../clauses/opKinds';
import { ClauseEditor } from './ClauseEditor';
import type { ClauseDraft } from './draft';
import { clausePaths, clauseValuesPath } from './editorPaths';
import { newClause } from './newDrafts';

/** What a clause list shows and does. */
interface ClauseListProps {
  clauses: ClauseDraft[];
  onChange: (clauses: ClauseDraft[]) => void;
  /** The rule's error path, such as `rules[0]` or `definition.rules[0]`. */
  ruleBase: string;
  errors: FieldErrors;
  /** The operators offered; segment rules leave out `segmentMatch`. */
  ops?: string[];
}

/** A rule's conditions, all of which must match: edit, add, and remove all but the last. */
export function ClauseList({ clauses, onChange, ruleBase, errors, ops = OpNames }: ClauseListProps): ReactNode {
  return (
    <>
      {clauses.map((clause, index) => (
        <ClauseEditor
          // Clauses have no id; their position is their identity within the rule.
          key={index}
          legend={`Condition ${String(index + 1)}`}
          clause={clause}
          ops={ops}
          onChange={(next) => { onChange(clauses.map((item, at) => (at === index ? next : item))); }}
          onRemove={clauses.length > 1 ? () => { onChange(clauses.filter((_, at) => at !== index)); } : undefined}
          valueMessages={errors.at(clauseValuesPath(ruleBase, index))}
          otherMessages={clausePaths(ruleBase, index).flatMap((path) => errors.at(path))}
        />
      ))}
      <button type="button" onClick={() => { onChange([...clauses, newClause()]); }}>Add condition</button>
    </>
  );
}
