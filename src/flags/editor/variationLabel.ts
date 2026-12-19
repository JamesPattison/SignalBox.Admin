import type { components } from '../../api/schema';

/** How a variation is named on screen: its name, else its JSON value. */
export function variationLabel(variation: components['schemas']['VariationDto']): string {
  return variation.name !== undefined && variation.name !== null && variation.name !== '' ? variation.name : JSON.stringify(variation.value);
}
