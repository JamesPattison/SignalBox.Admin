import type { InValueType } from './opKinds';

/** A clause's values as the editor shows them. */
export interface FormattedClauseValues {
  /** Each value as text. */
  raw: string[];
  /** For `in`, the type the values were sent as. */
  valueType: InValueType;
}

/** For `in`, the values' type when they all share one; mixed or other values are edited as text. */
function inTypeOf(values: unknown[]): InValueType {
  if (values.length > 0 && values.every((value) => typeof value === 'number')) {
    return 'number';
  }

  return values.length > 0 && values.every((value) => typeof value === 'boolean') ? 'boolean' : 'text';
}

/** The reverse of `parseClauseValues`: loads a saved clause's values into the editor. */
export function formatClauseValues(op: string, values: unknown[]): FormattedClauseValues {
  return {
    raw: values.map((value) => (typeof value === 'string' ? value : JSON.stringify(value))),
    valueType: op === 'in' ? inTypeOf(values) : 'text',
  };
}
