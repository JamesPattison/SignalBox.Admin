import { describe, expect, it } from 'vitest';
import { formatVariationValue, parseVariationValue } from '../../../src/flags/create/parseVariationValue';

describe('parseVariationValue', () => {
  it('parseVariationValue_withNumberText_shouldParse', () => {
    // Act
    const result = parseVariationValue('Number', ' 2.5 ');

    // Assert
    expect(result).toEqual({ value: 2.5 });
  });

  it.each(['', 'ten', 'Infinity'])('parseVariationValue_withNumberKindAnd%j_shouldError', (text) => {
    // Act
    const result = parseVariationValue('Number', text);

    // Assert
    expect(result).toEqual({ error: 'Enter a number.' });
  });

  it('parseVariationValue_withBadJson_shouldError', () => {
    // Act
    const result = parseVariationValue('Json', '{"theme": dark}');

    // Assert
    expect(result).toEqual({ error: 'Enter valid JSON, such as {"theme": "dark"}.' });
  });

  it('parseVariationValue_withJsonNull_shouldError', () => {
    // Act
    const result = parseVariationValue('Json', 'null');

    // Assert
    expect(result).toEqual({ error: 'Enter valid JSON, such as {"theme": "dark"}.' });
  });

  it('parseVariationValue_withJsonObject_shouldParse', () => {
    // Act
    const result = parseVariationValue('Json', '{"theme": "dark", "size": 2}');

    // Assert
    expect(result).toEqual({ value: { theme: 'dark', size: 2 } });
  });

  it('parseVariationValue_withStringKind_shouldKeepTextAsTyped', () => {
    // Act
    const result = parseVariationValue('String', ' Welcome ');

    // Assert
    expect(result).toEqual({ value: ' Welcome ' });
  });

  it('parseVariationValue_withBooleanKind_shouldParseTrueAndFalseOnly', () => {
    // Assert
    expect(parseVariationValue('Boolean', 'true')).toEqual({ value: true });
    expect(parseVariationValue('Boolean', 'yes')).toEqual({ error: 'Enter true or false.' });
  });

  it.each([['String', 'hi'], ['Number', 3], ['Json', { a: [1, 2] }], ['Boolean', false]] as const)('formatVariationValue_roundTrip_%s', (kind, value) => {
    // Act
    const result = parseVariationValue(kind, formatVariationValue(kind, value));

    // Assert
    expect(result).toEqual({ value });
  });
});
