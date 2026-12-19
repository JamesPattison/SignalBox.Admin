import type { components } from '../../api/schema';
import { formatVariationValue, parseVariationValue } from '../create/parseVariationValue';
import type { FlagKindName } from './flagKinds';

type Variation = components['schemas']['VariationDto'];

/** A variation as the form holds it: value and name as typed. */
export interface VariationRow {
  value: string;
  name: string;
}

/** Most variations a flag can have, as the API allows. */
export const MaxVariations = 20;

/** The rows a new flag of `kind` starts with: true/false named on/off for Boolean, two blank rows otherwise. */
export function defaultRows(kind: FlagKindName): VariationRow[] {
  return kind === 'Boolean'
    ? [{ value: 'true', name: 'on' }, { value: 'false', name: 'off' }]
    : [{ value: '', name: '' }, { value: '', name: '' }];
}

/** Saved variations as rows. */
export function toRows(kind: FlagKindName, variations: Variation[]): VariationRow[] {
  return variations.map((variation) => ({ value: formatVariationValue(kind, variation.value), name: variation.name ?? '' }));
}

/** The variations to send, a blank name left out, or null while any value doesn't parse. */
export function toVariations(kind: FlagKindName, rows: VariationRow[]): Variation[] | null {
  const variations: Variation[] = [];
  for (const row of rows) {
    const parsed = parseVariationValue(kind, row.value);
    if ('error' in parsed) {
      return null;
    }

    variations.push(row.name === '' ? { value: parsed.value } : { value: parsed.value, name: row.name });
  }

  return variations;
}

/** The paths the variation fields show, so the rest go to the summary. */
export function variationPaths(count: number): string[] {
  return ['variations', ...Array.from({ length: count }, (_, index) => [`variations[${String(index)}]`, `variations[${String(index)}].value`, `variations[${String(index)}].name`]).flat()];
}
