import { describe, expect, it } from 'vitest';
import { percentToWeight } from '../../../src/flags/rollout/percentToWeight';
import { remainingWeight } from '../../../src/flags/rollout/remainingWeight';
import { weightsToPercents } from '../../../src/flags/rollout/weightsToPercents';

describe('rollout weights', () => {
  it('weightsToPercents_withSeedRollout_shouldBe25And75', () => {
    // Act
    const percents = weightsToPercents([2500, 7500]);

    // Assert
    expect(percents).toEqual(['25', '75']);
  });

  it('weightsToPercents_withHundredths_shouldKeepTwoDecimals', () => {
    // Act
    const percents = weightsToPercents([3333, 3334, 3330]);

    // Assert
    expect(percents).toEqual(['33.33', '33.34', '33.3']);
  });

  it('percentToWeight_with33Point33_shouldBe3333', () => {
    // Act
    const weight = percentToWeight('33.33');

    // Assert
    expect(weight).toBe(3333);
  });

  it('percentToWeight_withThreeDecimals_shouldBeNull', () => {
    // Act
    const weight = percentToWeight('33.333');

    // Assert
    expect(weight).toBeNull();
  });

  it('percentToWeight_withBlank_shouldBeNull', () => {
    // Act
    const weight = percentToWeight('  ');

    // Assert
    expect(weight).toBeNull();
  });

  it.each(['-1', '100.01', 'abc', '1e2', '0x10', '50%'])('percentToWeight_with%s_shouldBeNull', (text) => {
    // Act
    const weight = percentToWeight(text);

    // Assert
    expect(weight).toBeNull();
  });

  it.each([['0', 0], ['100', 10000], [' 50 ', 5000], ['0.01', 1], ['12.5', 1250]])('percentToWeight_with%s_shouldBe%d', (text, expected) => {
    // Act
    const weight = percentToWeight(text);

    // Assert
    expect(weight).toBe(expected);
  });

  it('remainingWeight_withThirds_shouldBeOne', () => {
    // Act
    const remaining = remainingWeight([3333, 3333, 3333]);

    // Assert
    expect(remaining).toBe(1);
  });

  it('remainingWeight_withBlank_shouldBeNull', () => {
    // Act
    const remaining = remainingWeight([5000, null]);

    // Assert
    expect(remaining).toBeNull();
  });
});
