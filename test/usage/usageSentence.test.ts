import { describe, expect, it } from 'vitest';
import type { components } from '../../src/api/schema';
import { usageSentence } from '../../src/usage/usageSentence';

type FlagUsage = components['schemas']['FlagUsageResponse'];

const Variations: components['schemas']['VariationDto'][] = [{ value: true, name: 'on' }, { value: false }];

function usage(status: string, days: FlagUsage['days'] = [], lastUsedAt: string | null = '2026-12-19T11:00:00Z'): FlagUsage {
  return { key: 'new-checkout', status, lastUsedAt, days };
}

describe('usageSentence', () => {
  it('usageSentence_oneValue_shouldNameTheVariationLabel', () => {
    // Arrange
    const oneValue = usage('oneValue', [{ date: '2026-12-19', variations: [{ variation: 1, count: 4 }] }]);

    // Act
    const sentence = usageSentence(oneValue, Variations);

    // Assert
    expect(sentence).toBe('Every read for 7 days served false. If that\'s the final value, this flag can be removed from code.');
  });

  it('usageSentence_unusedNeverRead_shouldSaySo', () => {
    // Act
    const sentence = usageSentence(usage('unused', [], null), Variations);

    // Assert
    expect(sentence).toBe('No SDK has ever read this flag. If no code uses it, it can be removed.');
  });

  it('usageSentence_unusedReadBefore_shouldSayNotFor7Days', () => {
    // Act
    const sentence = usageSentence(usage('unused'), Variations);

    // Assert
    expect(sentence).toBe('No reads for 7 days or more. If no code uses it any more, it can be removed.');
  });

  it('usageSentence_new_shouldSayNotReadYet', () => {
    // Act
    const sentence = usageSentence(usage('new', [], null), Variations);

    // Assert
    expect(sentence).toBe('Created in the last 7 days and not read yet.');
  });

  it('usageSentence_active_shouldSayInUse', () => {
    // Act
    const sentence = usageSentence(usage('active'), Variations);

    // Assert
    expect(sentence).toBe('In use: read in the last 7 days.');
  });
});
