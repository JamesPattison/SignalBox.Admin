import type { InValueType, OpKind } from './opKinds';
import { opKind } from './opKinds';

/** A JSON value a clause can hold. */
export type ClauseValue = string | number | boolean;

/** The values to send, or why they can't be sent. */
export type ParsedClauseValues = { values: ClauseValue[] } | { error: string };

type Parsed = { value: ClauseValue } | { error: string };

/** major.minor.patch with optional pre-release and build parts. */
const SemverPattern = /^\d+\.\d+\.\d+(-[0-9A-Za-z.-]+)?(\+[0-9A-Za-z.-]+)?$/;

/** The ISO-8601 forms the API accepts: a date, or a date and time with optional seconds, fraction and offset. */
const IsoDatePattern = /^\d{4}-\d{2}-\d{2}(T\d{2}:\d{2}(:\d{2}(\.\d{1,7})?)?(Z|[+-]\d{2}:\d{2})?)?$/;

const Parsers: Record<OpKind | InValueType, (text: string) => Parsed> = {
  text: (text) => ({ value: text }),
  segment: (text) => ({ value: text }),
  number: (text) => (text.trim() !== '' && Number.isFinite(Number(text)) ? { value: Number(text) } : { error: `"${text}" is not a number.` }),
  boolean: (text) => (text === 'true' || text === 'false' ? { value: text === 'true' } : { error: `"${text}" is not true or false.` }),
  semver: (text) => (SemverPattern.test(text) ? { value: text } : { error: `"${text}" is not a version like 1.2.3.` }),
  date: parseDate,
};

/** An ISO date is sent as typed; digits alone are Unix epoch milliseconds, sent as a number. */
function parseDate(text: string): Parsed {
  if (/^\d+$/.test(text)) {
    return { value: Number(text) };
  }

  return IsoDatePattern.test(text) && !Number.isNaN(Date.parse(text))
    ? { value: text }
    : { error: `"${text}" is not a date like 2027-01-31 or 2027-01-31T09:00:00Z.` };
}

/** Turns typed values into the JSON values for an operator; `inType` applies only to `in`. */
export function parseClauseValues(op: string, raw: string[], inType: InValueType = 'text'): ParsedClauseValues {
  if (raw.length === 0) {
    return { error: 'Add at least one value.' };
  }

  const parse = Parsers[op === 'in' ? inType : opKind(op)];
  const values: ClauseValue[] = [];
  for (const text of raw) {
    const parsed = parse(text);
    if ('error' in parsed) {
      return parsed;
    }

    values.push(parsed.value);
  }

  return { values };
}
