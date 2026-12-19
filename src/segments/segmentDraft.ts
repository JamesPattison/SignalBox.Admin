import type { components } from '../api/schema';
import type { ClauseDraft } from '../flags/editor/draft';
import { ruleAndClausePaths } from '../flags/editor/editorPaths';
import { toClause } from '../flags/editor/toConfiguration';
import { toClauseDraft } from '../flags/editor/toDraft';

type Schemas = components['schemas'];

/** A segment as the editor holds it. */
export interface SegmentDraft {
  name: string;
  included: string[];
  excluded: string[];
  rules: { id: string; clauses: ClauseDraft[] }[];
}

/** A segment as an editable draft. */
export function toSegmentDraft(segment: Schemas['SegmentResponse']): SegmentDraft {
  const { definition } = segment;
  return {
    name: segment.name,
    included: [...definition.included],
    excluded: [...definition.excluded],
    rules: definition.rules.map((rule) => ({ id: rule.id, clauses: rule.clauses.map(toClauseDraft) })),
  };
}

/** The definition to save, or null while any clause's values can't be parsed. */
export function toDefinition(draft: SegmentDraft): Schemas['SegmentDefinitionDto'] | null {
  const rules: Schemas['SegmentRuleDto'][] = [];
  for (const rule of draft.rules) {
    const clauses = rule.clauses.map(toClause);
    if (clauses.some((clause) => clause === null)) {
      return null;
    }

    rules.push({ id: rule.id, clauses: clauses as Schemas['ClauseDto'][] });
  }

  return { included: draft.included, excluded: draft.excluded, rules };
}

/** Every path some field of the segment editor shows. */
export function segmentClaimedPaths(draft: SegmentDraft): string[] {
  return [
    'name', 'definition', 'definition.included', 'definition.excluded', 'definition.rules',
    ...draft.rules.flatMap((rule, index) => ruleAndClausePaths(`definition.rules[${String(index)}]`, rule.clauses.length)),
  ];
}
