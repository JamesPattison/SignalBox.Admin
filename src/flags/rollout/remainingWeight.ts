import { TotalWeight } from './rolloutConstants';

/** What is left to allocate (negative when over), or null while any weight is invalid. */
export function remainingWeight(weights: (number | null)[]): number | null {
  let sum = 0;
  for (const weight of weights) {
    if (weight === null) {
      return null;
    }

    sum += weight;
  }

  return TotalWeight - sum;
}
