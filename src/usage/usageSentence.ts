import type { components } from '../api/schema';
import { variationLabel } from '../flags/editor/variationLabel';

/** One sentence saying what a flag's usage status means and what to do about it. */
export function usageSentence(usage: components['schemas']['FlagUsageResponse'], variations: components['schemas']['VariationDto'][]): string {
  switch (usage.status) {
    case 'oneValue': {
      const served = usage.days.flatMap((day) => day.variations).find((entry) => entry.variation !== null && entry.variation !== undefined);
      const variation = served?.variation === null || served?.variation === undefined ? undefined : variations[served.variation];
      const label = variation === undefined ? 'one value' : variationLabel(variation);
      return `Every read for 7 days served ${label}. If that's the final value, this flag can be removed from code.`;
    }

    case 'unused':
      return usage.lastUsedAt === null || usage.lastUsedAt === undefined
        ? 'No SDK has ever read this flag. If no code uses it, it can be removed.'
        : 'No reads for 7 days or more. If no code uses it any more, it can be removed.';
    case 'new':
      return 'Created in the last 7 days and not read yet.';
    default:
      return 'In use: read in the last 7 days.';
  }
}
