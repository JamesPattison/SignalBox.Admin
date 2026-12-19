import { describe, expect, it } from 'vitest';
import { buildRolloutSteps, parseRolloutPercents } from '../../src/schedule/buildRolloutSteps';

const Start = new Date('2026-12-20T09:00:00Z');
const FifteenMinutes = 15 * 60_000;

describe('buildRolloutSteps', () => {
  it('buildRolloutSteps_preset_shouldGiveFourSteps15MinutesApart', () => {
    // Act
    const steps = buildRolloutSteps([10, 25, 50, 100], Start, FifteenMinutes);

    // Assert
    expect(steps.map((step) => [step.runAt.toISOString(), step.percent])).toEqual([
      ['2026-12-20T09:00:00.000Z', 10],
      ['2026-12-20T09:15:00.000Z', 25],
      ['2026-12-20T09:30:00.000Z', 50],
      ['2026-12-20T09:45:00.000Z', 100],
    ]);
  });

  it('buildRolloutSteps_customPercents_shouldKeepTheirOrder', () => {
    // Act
    const steps = buildRolloutSteps([5, 33.33, 100], Start, FifteenMinutes);

    // Assert
    expect(steps.map((step) => step.percent)).toEqual([5, 33.33, 100]);
  });
});

describe('parseRolloutPercents', () => {
  it.each([
    ['10, 25, 50, 100', [10, 25, 50, 100]],
    ['5 33.33 100', [5, 33.33, 100]],
  ])('parseRolloutPercents_%s_shouldParse', (text, expected) => {
    expect(parseRolloutPercents(text)).toEqual(expected);
  });

  it.each(['', '50, 25', '0, 50', '50, 101', '10, abc', '10.123'])('parseRolloutPercents_%s_shouldBeNull', (text) => {
    expect(parseRolloutPercents(text)).toBeNull();
  });
});
