import { describe, expect, it } from 'vitest';
import type { components } from '../../src/api/schema';
import { describeChange } from '../../src/schedule/describeChange';

const Variations: components['schemas']['VariationDto'][] = [{ value: true }, { value: false }];
const QuarterRollout = { rollout: { variations: [{ variation: 0, weight: 2500 }, { variation: 1, weight: 7500 }] } };

describe('describeChange', () => {
  it('describeChange_on_shouldReadTurnOn', () => {
    expect(describeChange({ on: true }, Variations)).toBe('Turn on');
  });

  it('describeChange_off_shouldReadTurnOff', () => {
    expect(describeChange({ on: false }, Variations)).toBe('Turn off');
  });

  it('describeChange_fallthroughVariation_shouldNameTheVariation', () => {
    expect(describeChange({ fallthrough: { variation: 1 } }, Variations)).toBe('Serve false by default');
  });

  it('describeChange_rolloutWithTarget_shouldNameTheTargetShare', () => {
    expect(describeChange({ fallthrough: QuarterRollout }, Variations, 0)).toBe('Serve true to 25%');
  });

  it('describeChange_rolloutWithTurnOn_shouldJoinBoth', () => {
    expect(describeChange({ on: true, fallthrough: QuarterRollout }, Variations, 0)).toBe('Turn on and serve true to 25%');
  });

  it('describeChange_rolloutWithoutTarget_shouldListEveryShare', () => {
    expect(describeChange({ fallthrough: QuarterRollout }, Variations)).toBe('Serve true to 25%, false to 75%');
  });
});
