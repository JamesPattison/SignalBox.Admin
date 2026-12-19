/** Weights in hundredths of a percent as editable percentages: 2500 becomes "25", 3333 becomes "33.33". */
export function weightsToPercents(weights: number[]): string[] {
  return weights.map((weight) => String(weight / 100));
}
