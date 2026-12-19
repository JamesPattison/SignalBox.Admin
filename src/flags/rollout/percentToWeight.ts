import { TotalWeight } from './rolloutConstants';

/** Plain decimal notation with at most two decimals: no signs, exponents or units. */
const PercentPattern = /^\d{1,3}(\.\d{1,2})?$/;

/** A typed percentage as a weight in hundredths of a percent, or null when it is not a percentage from 0 to 100. */
export function percentToWeight(text: string): number | null {
  const trimmed = text.trim();
  if (!PercentPattern.test(trimmed)) {
    return null;
  }

  const weight = Math.round(Number(trimmed) * 100);
  return weight <= TotalWeight ? weight : null;
}
