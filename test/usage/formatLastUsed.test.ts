import { describe, expect, it } from 'vitest';
import { formatLastUsed } from '../../src/usage/formatLastUsed';

const Now = new Date('2026-12-19T12:00:00Z');

function ago(milliseconds: number): string {
  return new Date(Now.getTime() - milliseconds).toISOString();
}

describe('formatLastUsed', () => {
  it.each([
    [null, 'Never'],
    [ago(30_000), 'Just now'],
    [ago(2 * 60_000), '2 min ago'],
    [ago(3 * 3_600_000), '3 h ago'],
    [ago(24 * 3_600_000), '1 day ago'],
    [ago(3 * 24 * 3_600_000), '3 days ago'],
  ])('formatLastUsed_%s_shouldRead_%s', (time, expected) => {
    // Act
    const text = formatLastUsed(time, Now);

    // Assert
    expect(text).toBe(expected);
  });

  it('formatLastUsed_inTheFuture_shouldReadJustNow', () => {
    // Act
    const text = formatLastUsed('2026-12-19T12:00:05Z', Now);

    // Assert
    expect(text).toBe('Just now');
  });
});
