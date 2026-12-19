import { describe, expect, it } from 'vitest';
import { formatClauseValues } from '../../../src/flags/clauses/formatClauseValues';
import { opKind, opLabel } from '../../../src/flags/clauses/opKinds';
import { parseClauseValues } from '../../../src/flags/clauses/parseClauseValues';

describe('clause values', () => {
  it('opKinds_shouldLabelInAndSegmentMatch', () => {
    // Assert
    expect(opLabel('in')).toBe('is one of');
    expect(opLabel('startsWith')).toBe('starts with');
    expect(opLabel('segmentMatch')).toBe('is in segment');
    expect(opKind('semVerLessThan')).toBe('semver');
  });

  it('parseClauseValues_withNumberOpAndText_shouldError', () => {
    // Act
    const result = parseClauseValues('lessThan', ['five']);

    // Assert
    expect(result).toEqual({ error: '"five" is not a number.' });
  });

  it('parseClauseValues_withLessThan5_shouldSendNumber5', () => {
    // Act
    const result = parseClauseValues('lessThan', ['5']);

    // Assert
    expect(result).toEqual({ values: [5] });
  });

  it('parseClauseValues_withInTrue_shouldSendTextUnlessTypeChosen', () => {
    // Act
    const asText = parseClauseValues('in', ['true']);
    const asBoolean = parseClauseValues('in', ['true', 'false'], 'boolean');
    const asNumber = parseClauseValues('in', ['7'], 'number');

    // Assert
    expect(asText).toEqual({ values: ['true'] });
    expect(asBoolean).toEqual({ values: [true, false] });
    expect(asNumber).toEqual({ values: [7] });
  });

  it('parseClauseValues_withInBooleanTypeAndOtherText_shouldError', () => {
    // Act
    const result = parseClauseValues('in', ['yes'], 'boolean');

    // Assert
    expect(result).toEqual({ error: '"yes" is not true or false.' });
  });

  it('parseClauseValues_withSemverInvalid_shouldError', () => {
    // Act
    const invalid = parseClauseValues('semVerEqual', ['1.2']);
    const valid = parseClauseValues('semVerEqual', ['1.2.3-beta.1+build.5']);

    // Assert
    expect(invalid).toEqual({ error: '"1.2" is not a version like 1.2.3.' });
    expect(valid).toEqual({ values: ['1.2.3-beta.1+build.5'] });
  });

  it('parseClauseValues_withDates_shouldSendIsoAsGivenAndDigitsAsEpoch', () => {
    // Act
    const valid = parseClauseValues('before', ['2027-01-01', '2027-01-01T09:30:00Z', '1700000000000']);
    const invalid = parseClauseValues('after', ['next week']);

    // Assert
    expect(valid).toEqual({ values: ['2027-01-01', '2027-01-01T09:30:00Z', 1700000000000] });
    expect(invalid).toEqual({ error: '"next week" is not a date like 2027-01-31 or 2027-01-31T09:00:00Z.' });
  });

  it('parseClauseValues_withNoValues_shouldError', () => {
    // Act
    const result = parseClauseValues('in', []);

    // Assert
    expect(result).toEqual({ error: 'Add at least one value.' });
  });

  it('parseClauseValues_withInfinity_shouldError', () => {
    // Act
    const result = parseClauseValues('greaterThan', ['Infinity']);

    // Assert
    expect(result).toEqual({ error: '"Infinity" is not a number.' });
  });

  it.each([
    ['in', ['GB', 'FR']],
    ['in', [1, 2.5]],
    ['in', [true]],
    ['lessThan', [5]],
    ['before', ['2027-01-01', 1700000000000]],
    ['semVerGreaterThan', ['2.0.0']],
    ['segmentMatch', ['beta-testers']],
    ['matches', ['^a.*z$']],
  ])('formatClauseValues_roundTrip_shouldReturnSameValues (%s %j)', (op, values) => {
    // Act
    const formatted = formatClauseValues(op, values);
    const parsed = parseClauseValues(op, formatted.raw, formatted.valueType);

    // Assert
    expect(parsed).toEqual({ values });
  });
});
