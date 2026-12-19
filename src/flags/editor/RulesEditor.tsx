import { useId } from 'react';
import type { ReactNode } from 'react';
import type { components } from '../../api/schema';
import { FieldMessages } from '../../components/FieldMessages';
import type { FieldErrors } from '../../forms/fieldErrors';
import type { RuleDraft } from './draft';
import { newRule } from './newDrafts';
import { RuleEditor } from './RuleEditor';

/** What the rules editor shows and does. */
interface RulesEditorProps {
  rules: RuleDraft[];
  variations: components['schemas']['VariationDto'][];
  onChange: (rules: RuleDraft[]) => void;
  errors: FieldErrors;
}

/** The rule list with `from` moved to `to`. */
function moved(rules: RuleDraft[], from: number, to: number): RuleDraft[] {
  const next = [...rules];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
}

/** The flag's rules, checked in order: add, remove, and move up or down. */
export function RulesEditor({ rules, variations, onChange, errors }: RulesEditorProps): ReactNode {
  const headingId = useId();
  return (
    <section className="editor-section" aria-labelledby={headingId}>
      <h2 id={headingId}>Rules</h2>
      <FieldMessages messages={errors.at('rules')} />
      {rules.length === 0 && <p className="page-status">No rules. Everyone not targeted gets the default rule.</p>}
      {rules.map((rule, index) => (
        <RuleEditor
          key={rule.id}
          index={index}
          count={rules.length}
          rule={rule}
          variations={variations}
          errors={errors}
          onChange={(next) => { onChange(rules.map((item, at) => (at === index ? next : item))); }}
          onRemove={() => { onChange(rules.filter((_, at) => at !== index)); }}
          onMove={(to) => { onChange(moved(rules, index, to)); }}
        />
      ))}
      <button type="button" onClick={() => { onChange([...rules, newRule(variations.length)]); }}>Add rule</button>
    </section>
  );
}
