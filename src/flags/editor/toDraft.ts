import type { components } from '../../api/schema';
import { formatClauseValues } from '../clauses/formatClauseValues';
import { weightsToPercents } from '../rollout/weightsToPercents';
import type { ClauseDraft, FlagDraft, ServeDraft } from './draft';

type Schemas = components['schemas'];

/** A serve as a draft. A plain variation starts its rollout at 100% for that variation. */
export function toServeDraft(serve: Schemas['ServeDto'], variationCount: number): ServeDraft {
  const variation = serve.variation ?? 0;
  const rollout = serve.rollout;
  if (rollout === undefined || rollout === null) {
    return { mode: 'variation', variation, percents: Array.from({ length: variationCount }, (_, index) => (index === variation ? '100' : '0')) };
  }

  const weights = Array.from({ length: variationCount }, (_, index) => rollout.variations.find((entry) => entry.variation === index)?.weight ?? 0);
  return {
    mode: 'rollout', variation, percents: weightsToPercents(weights),
    ...(rollout.bucketBy === undefined ? {} : { bucketBy: rollout.bucketBy }),
    ...(rollout.seed === undefined ? {} : { seed: rollout.seed }),
  };
}

/** A clause as a draft. */
export function toClauseDraft(clause: Schemas['ClauseDto']): ClauseDraft {
  const { raw, valueType } = formatClauseValues(clause.op, clause.values);
  return { attribute: clause.attribute, op: clause.op, raw, valueType, negate: clause.negate };
}

/** A flag's environment configuration as an editable draft. */
export function toDraft(flag: Schemas['FlagResponse']): FlagDraft {
  const { configuration, variations } = flag;
  return {
    on: configuration.on,
    offVariation: configuration.offVariation,
    clientSideAvailable: flag.clientSideAvailable,
    prerequisites: configuration.prerequisites.map((prerequisite) => ({ ...prerequisite })),
    targetKeys: variations.map((_, index) => configuration.targets.filter((target) => target.variation === index).flatMap((target) => target.keys)),
    rules: configuration.rules.map((rule) => ({ id: rule.id, clauses: rule.clauses.map(toClauseDraft), serve: toServeDraft(rule.serve, variations.length) })),
    fallthrough: toServeDraft(configuration.fallthrough, variations.length),
  };
}
