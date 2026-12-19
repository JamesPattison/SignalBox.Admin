import type { FlagDraft } from './draft';

/** The error paths, below `configuration`, that a serve editor at `base` shows. */
export function servePaths(base: string): string[] {
  return [base, `${base}.variation`, `${base}.rollout`, `${base}.rollout.variations`, `${base}.rollout.bucketBy`];
}

/** The paths a clause shows beside its values: everything about the clause but the values. */
export function clausePaths(rule: number, clause: number): string[] {
  const base = `rules[${String(rule)}].clauses[${String(clause)}]`;
  return [base, `${base}.attribute`, `${base}.op`, `${base}.negate`];
}

/** The paths a rule shows above its clauses. */
export function rulePaths(rule: number): string[] {
  const base = `rules[${String(rule)}]`;
  return [base, `${base}.id`, `${base}.clauses`];
}

/** The paths a prerequisite row shows. */
export function prerequisitePaths(index: number): string[] {
  const base = `prerequisites[${String(index)}]`;
  return [base, `${base}.flagKey`, `${base}.variation`];
}

/** Every path some field of the editor shows, so the rest go to the summary. */
export function claimedPaths(draft: FlagDraft): string[] {
  return [
    'on', 'offVariation', 'prerequisites', 'targets', 'rules',
    ...draft.prerequisites.flatMap((_, index) => prerequisitePaths(index)),
    ...draft.rules.flatMap((rule, ruleIndex) => [
      ...rulePaths(ruleIndex),
      ...servePaths(`rules[${String(ruleIndex)}].serve`),
      ...rule.clauses.flatMap((_, clauseIndex) => [...clausePaths(ruleIndex, clauseIndex), `rules[${String(ruleIndex)}].clauses[${String(clauseIndex)}].values`]),
    ]),
    ...servePaths('fallthrough'),
  ];
}
