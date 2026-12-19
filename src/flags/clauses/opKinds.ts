/** How an operator's values are typed in. */
export type OpKind = 'text' | 'number' | 'date' | 'semver' | 'segment';

/** For `in`, which type the admin chose for its values; text unless they pick another. */
export type InValueType = 'text' | 'number' | 'boolean';

interface OpInfo {
  kind: OpKind;
  label: string;
}

/** Every operator the API knows, in the order the editor offers them, with its kind and label. */
const Ops: Record<string, OpInfo> = {
  in: { kind: 'text', label: 'is one of' },
  startsWith: { kind: 'text', label: 'starts with' },
  endsWith: { kind: 'text', label: 'ends with' },
  contains: { kind: 'text', label: 'contains' },
  matches: { kind: 'text', label: 'matches pattern' },
  lessThan: { kind: 'number', label: 'is less than' },
  lessThanOrEqual: { kind: 'number', label: 'is at most' },
  greaterThan: { kind: 'number', label: 'is more than' },
  greaterThanOrEqual: { kind: 'number', label: 'is at least' },
  before: { kind: 'date', label: 'is before' },
  after: { kind: 'date', label: 'is after' },
  semVerEqual: { kind: 'semver', label: 'is version' },
  semVerLessThan: { kind: 'semver', label: 'is a version below' },
  semVerGreaterThan: { kind: 'semver', label: 'is a version above' },
  segmentMatch: { kind: 'segment', label: 'is in segment' },
};

/** The operator names, in display order. */
export const OpNames = Object.keys(Ops);

/** The kind of an operator; an unknown one (from a newer API) is edited as text. */
export function opKind(op: string): OpKind {
  return Ops[op]?.kind ?? 'text';
}

/** The words shown for an operator; an unknown one shows its name. */
export function opLabel(op: string): string {
  return Ops[op]?.label ?? op;
}
