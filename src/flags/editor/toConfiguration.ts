import type { components } from '../../api/schema';
import { parseClauseValues } from '../clauses/parseClauseValues';
import { percentToWeight } from '../rollout/percentToWeight';
import { remainingWeight } from '../rollout/remainingWeight';
import type { ClauseDraft, FlagDraft, RuleDraft, ServeDraft } from './draft';

type Schemas = components['schemas'];

/** The serve to send, or null while a rollout's percentages are invalid or don't add up to 100. */
export function toServe(serve: ServeDraft): Schemas['ServeDto'] | null {
  if (serve.mode === 'variation') {
    return { variation: serve.variation };
  }

  const weights = serve.percents.map(percentToWeight);
  if (remainingWeight(weights) !== 0) {
    return null;
  }

  const variations = weights.map((weight, variation) => ({ variation, weight: weight ?? 0 }));
  return { rollout: { variations, ...(serve.bucketBy == null ? {} : { bucketBy: serve.bucketBy }), ...(serve.seed == null ? {} : { seed: serve.seed }) } };
}

/** The clause to send, or null while its values can't be parsed. */
export function toClause(clause: ClauseDraft): Schemas['ClauseDto'] | null {
  const parsed = parseClauseValues(clause.op, clause.raw, clause.valueType);
  return 'error' in parsed ? null : { attribute: clause.attribute, op: clause.op, values: parsed.values, negate: clause.negate };
}

function toRule(rule: RuleDraft): Schemas['RuleDto'] | null {
  const clauses = rule.clauses.map(toClause);
  const serve = toServe(rule.serve);
  return serve === null || clauses.some((clause) => clause === null) ? null : { id: rule.id, clauses: clauses as Schemas['ClauseDto'][], serve };
}

/** The configuration to save, keeping the salt it was loaded with, or null while any part is invalid. */
export function toConfiguration(draft: FlagDraft, loaded: Schemas['FlagConfigurationDto']): Schemas['FlagConfigurationDto'] | null {
  const rules = draft.rules.map(toRule);
  const fallthrough = toServe(draft.fallthrough);
  if (fallthrough === null || rules.some((rule) => rule === null)) {
    return null;
  }

  return {
    on: draft.on,
    offVariation: draft.offVariation,
    prerequisites: draft.prerequisites,
    targets: draft.targetKeys.flatMap((keys, variation) => (keys.length === 0 ? [] : [{ variation, keys }])),
    rules: rules as Schemas['RuleDto'][],
    fallthrough,
    ...(loaded.salt == null ? {} : { salt: loaded.salt }),
  };
}
