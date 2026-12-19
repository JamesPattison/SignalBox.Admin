import type { components } from '../api/schema';
import { variationLabel } from '../flags/editor/variationLabel';

type Schemas = components['schemas'];

/** What a scheduled change does. */
export interface ChangeWhat {
  on?: boolean | null;
  fallthrough?: Schemas['ServeDto'] | null;
}

function percentOf(weight: number): string {
  return `${String(Math.round(weight) / 100)}%`;
}

function labelOf(variations: Schemas['VariationDto'][], index: number): string {
  const variation = variations[index];
  return variation === undefined ? `variation ${String(index)}` : variationLabel(variation);
}

function describeServe(serve: Schemas['ServeDto'], variations: Schemas['VariationDto'][], target: number | undefined): string {
  if (serve.rollout === null || serve.rollout === undefined) {
    return `serve ${labelOf(variations, serve.variation ?? 0)} by default`;
  }

  const shares = serve.rollout.variations.filter((share) => share.weight > 0);
  const targetShare = target === undefined ? undefined : shares.find((share) => share.variation === target);
  if (targetShare !== undefined) {
    return `serve ${labelOf(variations, targetShare.variation)} to ${percentOf(targetShare.weight)}`;
  }

  return `serve ${shares.map((share) => `${labelOf(variations, share.variation)} to ${percentOf(share.weight)}`).join(', ')}`;
}

/**
 * Plain words for a scheduled change, using the admin's variation names: "Turn on", "Serve false by default",
 * "Turn on and serve true to 25%". For a step of a progressive rollout, `target` is the variation being rolled out,
 * so only its share is named; without it every share is.
 */
export function describeChange(change: ChangeWhat, variations: Schemas['VariationDto'][], target?: number): string {
  const parts: string[] = [];
  if (change.on !== null && change.on !== undefined) {
    parts.push(change.on ? 'turn on' : 'turn off');
  }

  if (change.fallthrough !== null && change.fallthrough !== undefined) {
    parts.push(describeServe(change.fallthrough, variations, target));
  }

  const text = parts.join(' and ');
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/**
 * The variation a rollout plan rolls out, from its steps: the one its last step serves outright, else the one whose
 * share grew from the first step to the last. Undefined when that can't be told.
 */
export function planTarget(steps: Schemas['ScheduledChangeResponse'][]): number | undefined {
  const ordered = [...steps].sort((a, b) => (a.step ?? 0) - (b.step ?? 0));
  const last = ordered.at(-1)?.fallthrough;
  if (last?.variation !== null && last?.variation !== undefined) {
    return last.variation;
  }

  const first = ordered[0]?.fallthrough?.rollout?.variations ?? [];
  const lastShares = last?.rollout?.variations ?? [];
  return lastShares.find((share) => share.weight > (first.find((before) => before.variation === share.variation)?.weight ?? 0))?.variation;
}
