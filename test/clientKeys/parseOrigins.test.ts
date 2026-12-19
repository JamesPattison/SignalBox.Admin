import { describe, expect, it } from 'vitest';
import { parseOrigins } from '../../src/clientKeys/parseOrigins';

describe('parseOrigins', () => {
  it('parseOrigins_withOnePerLine_shouldTrimAndSkipBlankLines', () => {
    // Act
    const result = parseOrigins(' http://localhost:5174 \n\nhttps://app.example/\n');

    // Assert
    expect(result).toEqual({ origins: ['http://localhost:5174', 'https://app.example/'] });
  });

  it.each([
    'http://localhost:5174/app',
    'ftp://files.example',
    'localhost:5174',
    'http://localhost:5174?x=1',
    'http://localhost:5174/#top',
    'http://user@localhost:5174',
  ])('parseOrigins_with%s_shouldError', (origin) => {
    // Act
    const result = parseOrigins(origin);

    // Assert
    expect(result).toEqual({ error: `"${origin}" isn't an origin. Use scheme://host[:port], such as http://localhost:5174, with no path.` });
  });

  it('parseOrigins_withNone_shouldError', () => {
    // Act
    const result = parseOrigins('  \n ');

    // Assert
    expect(result).toEqual({ error: 'Add at least one origin.' });
  });

  it('parseOrigins_withTwentyOne_shouldError', () => {
    // Act
    const result = parseOrigins(Array.from({ length: 21 }, (_, index) => `http://host${String(index)}.example`).join('\n'));

    // Assert
    expect(result).toEqual({ error: 'A key can have at most 20 origins.' });
  });
});
