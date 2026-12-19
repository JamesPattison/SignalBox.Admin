import type { ReactNode } from 'react';
import { FieldMessages } from '../components/FieldMessages';
import { OpNames } from '../flags/clauses/opKinds';
import { ClauseList } from '../flags/editor/ClauseList';
import { rulePaths } from '../flags/editor/editorPaths';
import { newClause, newRuleId } from '../flags/editor/newDrafts';
import type { FieldErrors } from '../forms/fieldErrors';
import type { SegmentDraft } from './segmentDraft';

/** A segment can't refer to another segment. */
const SegmentOps = OpNames.filter((op) => op !== 'segmentMatch');

type SegmentRule = SegmentDraft['rules'][number];

/** The segment's rules: a context matching every condition of any rule is in the segment. */
export function SegmentRulesEditor({ rules, onChange, errors }: { rules: SegmentRule[]; onChange: (rules: SegmentRule[]) => void; errors: FieldErrors }): ReactNode {
  return (
    <section className="editor-section">
      <h2>Rules</h2>
      {rules.length === 0 && <p className="page-status">No rules. Only included keys are in the segment.</p>}
      {rules.map((rule, index) => {
        const base = `definition.rules[${String(index)}]`;
        return (
          <fieldset key={rule.id} className="rule">
            <legend>{`Rule ${String(index + 1)}`}</legend>
            <div className="rule-actions">
              <button type="button" onClick={() => { onChange(rules.filter((_, at) => at !== index)); }}>Remove rule</button>
            </div>
            <FieldMessages messages={rulePaths(base).flatMap((path) => errors.at(path))} />
            <ClauseList clauses={rule.clauses} ops={SegmentOps} ruleBase={base} errors={errors} onChange={(clauses) => { onChange(rules.map((item, at) => (at === index ? { ...rule, clauses } : item))); }} />
          </fieldset>
        );
      })}
      <FieldMessages messages={errors.at('definition.rules')} />
      <button type="button" onClick={() => { onChange([...rules, { id: newRuleId(), clauses: [newClause()] }]); }}>Add rule</button>
    </section>
  );
}
