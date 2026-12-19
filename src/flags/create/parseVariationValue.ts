import type { FlagKindName } from '../variations/flagKinds';

/** A parsed variation value, or why the text isn't one. */
export type ParsedVariationValue = { value: unknown } | { error: string };

const JsonError = 'Enter valid JSON, such as {"theme": "dark"}.';

function parseJson(text: string): ParsedVariationValue {
  try {
    const value: unknown = JSON.parse(text);
    return value === null ? { error: JsonError } : { value };
  } catch {
    return { error: JsonError };
  }
}

/** Typed text as a variation value of the flag's kind. String values are kept exactly as typed. */
export function parseVariationValue(kind: FlagKindName, text: string): ParsedVariationValue {
  switch (kind) {
    case 'Boolean':
      return text === 'true' || text === 'false' ? { value: text === 'true' } : { error: 'Enter true or false.' };
    case 'String':
      return { value: text };
    case 'Number':
      return text.trim() !== '' && Number.isFinite(Number(text)) ? { value: Number(text) } : { error: 'Enter a number.' };
    case 'Json':
      return parseJson(text);
  }
}

/** The reverse: a saved value as editable text. */
export function formatVariationValue(kind: FlagKindName, value: unknown): string {
  return kind === 'String' && typeof value === 'string' ? value : JSON.stringify(value);
}
