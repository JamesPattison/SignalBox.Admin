import type { FlagDraft } from './draft';

/** The error paths, below `configuration`, that a serve editor at `base` shows. */
export function servePaths(base: string): string[] {
  return [base, `${base}.variation`, `${base}.rollout`, `${base}.rollout.variations`, `${base}.rollout.bucketBy`];
}

/** The path of a clause's values, in the rule at `ruleBase` (such as `rules[0]`). */
export function clauseValuesPath(ruleBase: string, clause: number): string {
  return `${ruleBase}.clauses[${String(clause)}].values`;
}

/** The paths a clause shows beside its values: everything about the clause but the values. */
export function clausePaths(ruleBase: string, clause: number): string[] {
  const base = `${ruleBase}.clauses[${String(clause)}]`;
  return [base, `${base}.attribute`, `${base}.op`, `${base}.negate`];
}

/** The paths a rule at `ruleBase` shows above its clauses, and every path of its clauses. */
export function rulePaths(ruleBase: string): string[] {
  return [ruleBase, `${ruleBase}.id`, `${ruleBase}.clauses`];
}

/** Every path the rule at `ruleBase` with `clauseCount` clauses shows. */
export function ruleAndClausePaths(ruleBase: string, clauseCount: number): string[] {
  return [
    ...rulePaths(ruleBase),
    ...Array.from({ length: clauseCount }, (_, clause) => [...clausePaths(ruleBase, clause), clauseValuesPath(ruleBase, clause)]).flat(),
  ];
}

/** The paths a prerequisite row shows. */
export function prerequisitePaths(index: number): string[] {
  const base = `prerequisites[${String(index)}]`;
  return [base, `${base}.flagKey`, `${base}.variation`];
}

/** Every path some field of the flag editor shows, so the rest go to the summary. */
export function claimedPaths(draft: FlagDraft): string[] {
  return [
    'on', 'offVariation', 'prerequisites', 'targets', 'rules',
    ...draft.prerequisites.flatMap((_, index) => prerequisitePaths(index)),
    ...draft.rules.flatMap((rule, index) => [...ruleAndClausePaths(`rules[${String(index)}]`, rule.clauses.length), ...servePaths(`rules[${String(index)}].serve`)]),
    ...servePaths('fallthrough'),
  ];
}
