import { describe, expect, it } from 'vitest';
import { toUtcIso } from '../../src/schedule/toUtcIso';

describe('toUtcIso', () => {
  it('toUtcIso_localDateTime_shouldGiveTheSameInstantInUtc', () => {
    // Act
    const iso = toUtcIso('2026-12-20T14:00');

    // Assert
    expect(iso).toBe(new Date(2026, 11, 20, 14, 0).toISOString());
    expect(iso?.endsWith('Z')).toBe(true);
  });

  it('toUtcIso_blank_shouldBeNull', () => {
    expect(toUtcIso('')).toBeNull();
  });
});
