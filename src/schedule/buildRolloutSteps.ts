/** One step of a progressive rollout as the dialog plans it. */
export interface PlannedStep {
  runAt: Date;
  percent: number;
}

/** The steps of a rollout: one per percent, in the order given, `intervalMs` apart from `start`. */
export function buildRolloutSteps(percents: readonly number[], start: Date, intervalMs: number): PlannedStep[] {
  return percents.map((percent, index) => ({ runAt: new Date(start.getTime() + index * intervalMs), percent }));
}

/**
 * Reads "10, 25, 50, 100" (commas or spaces) into rising percents above 0 and at most 100, with at most two
 * decimals, as the API requires; null when the text isn't that.
 */
export function parseRolloutPercents(text: string): number[] | null {
  const parts = text.split(/[\s,]+/).filter((part) => part !== '');
  if (parts.length === 0 || parts.length > 20 || !parts.every((part) => /^\d+(\.\d{1,2})?$/.test(part))) {
    return null;
  }

  const percents = parts.map(Number);
  const valid = percents.every((percent, index) => percent > 0 && percent <= 100 && (index === 0 || percent > (percents[index - 1] ?? 0)));
  return valid ? percents : null;
}
