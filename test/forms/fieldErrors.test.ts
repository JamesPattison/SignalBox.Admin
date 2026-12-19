import { describe, expect, it } from 'vitest';
import { fieldErrors } from '../../src/forms/fieldErrors';

/** A 400's errors for a configuration save. */
const ConfigurationErrors = {
  'configuration.rules[0].clauses[0].values': ['Values are required.'],
  'Configuration.Fallthrough.Rollout.Variations': ['Weights must add up to 10000.'],
  'clientSideAvailable': ['Odd.'],
};

describe('fieldErrors', () => {
  it('fieldErrors_withExactPath_shouldReturnMessages', () => {
    // Arrange
    const errors = fieldErrors(ConfigurationErrors, 'configuration');

    // Act
    const messages = errors.at('rules[0].clauses[0].values');

    // Assert
    expect(messages).toEqual(['Values are required.']);
  });

  it('fieldErrors_withPascalCasePath_shouldStillMatch', () => {
    // Arrange
    const errors = fieldErrors(ConfigurationErrors, 'configuration');

    // Act
    const messages = errors.at('fallthrough.rollout.variations');

    // Assert
    expect(messages).toEqual(['Weights must add up to 10000.']);
  });

  it('fieldErrors_unclaimed_shouldListPathsNoFieldClaimed', () => {
    // Arrange
    const errors = fieldErrors(ConfigurationErrors, 'configuration');

    // Act
    const unclaimed = errors.unclaimed(['rules[0].clauses[0].values']);

    // Assert
    expect(unclaimed).toEqual(['Weights must add up to 10000.', 'clientSideAvailable: Odd.']);
  });

  it('fieldErrors_withNoErrors_shouldReturnEmpty', () => {
    // Arrange
    const errors = fieldErrors(undefined, 'configuration');

    // Act
    const messages = errors.at('rules');

    // Assert
    expect(messages).toEqual([]);
    expect(errors.unclaimed([])).toEqual([]);
  });
});

describe('fieldErrors without a prefix', () => {
  it('fieldErrors_withEmptyPrefix_shouldMatchTopLevelPaths', () => {
    // Arrange
    const errors = fieldErrors({ Key: ['Key is taken.'], 'Variations[1].Name': ['Names must be unique.'], Other: ['Odd.'] }, '');

    // Act
    const key = errors.at('key');
    const name = errors.at('variations[1].name');
    const rest = errors.unclaimed(['key', 'variations[1].name']);

    // Assert
    expect(key).toEqual(['Key is taken.']);
    expect(name).toEqual(['Names must be unique.']);
    expect(rest).toEqual(['Odd.']);
  });
});
