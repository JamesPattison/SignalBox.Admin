import type { ClauseDraft, RuleDraft } from './draft';

/** A new clause: `attribute is one of …`, values still to type. */
export function newClause(): ClauseDraft {
  return { attribute: '', op: 'in', raw: [], valueType: 'text', negate: false };
}

/** A new rule's id: a UUID where the browser can make one (only on secure origins), else a timestamp. */
export function newRuleId(): string {
  return typeof crypto.randomUUID === 'function' ? crypto.randomUUID() : `rule-${String(Date.now())}`;
}

/** A new rule with one empty condition, serving the first variation. */
export function newRule(variationCount: number): RuleDraft {
  const percents = Array.from({ length: variationCount }, (_, index) => (index === 0 ? '100' : '0'));
  return { id: newRuleId(), clauses: [newClause()], serve: { mode: 'variation', variation: 0, percents } };
}
