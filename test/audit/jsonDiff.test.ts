import { describe, expect, it } from 'vitest';
import { collapseUnchanged } from '../../src/audit/collapseUnchanged';
import type { DiffLine } from '../../src/audit/jsonDiff';
import { canonicalJson, jsonDiff } from '../../src/audit/jsonDiff';

describe('jsonDiff', () => {
  it('canonicalJson_shouldSortKeysAtEveryDepthAndKeepArrayOrder', () => {
    // Act
    const text = canonicalJson({ b: 1, a: { d: [3, 1], c: null } });

    // Assert
    expect(text).toBe('{\n  "a": {\n    "c": null,\n    "d": [\n      3,\n      1\n    ]\n  },\n  "b": 1\n}');
  });

  it('jsonDiff_withOnFlipped_shouldShowOneRemovedOneAdded', () => {
    // Act
    const lines = jsonDiff({ on: true, offVariation: 1 }, { on: false, offVariation: 1 });

    // Assert
    expect(lines).toEqual([
      { kind: 'same', text: '{' },
      { kind: 'same', text: '  "offVariation": 1,' },
      { kind: 'removed', text: '  "on": true' },
      { kind: 'added', text: '  "on": false' },
      { kind: 'same', text: '}' },
    ]);
  });

  it('jsonDiff_withKeyOrderChanged_shouldShowNoChanges', () => {
    // Act
    const lines = jsonDiff({ a: 1, b: { c: 2, d: 3 } }, { b: { d: 3, c: 2 }, a: 1 });

    // Assert
    expect(lines.every((line) => line.kind === 'same')).toBe(true);
  });

  it('jsonDiff_withCreated_shouldShowAllAdded', () => {
    // Act
    const lines = jsonDiff(null, { key: 'dark-mode' });

    // Assert
    expect(lines).toEqual([
      { kind: 'added', text: '{' },
      { kind: 'added', text: '  "key": "dark-mode"' },
      { kind: 'added', text: '}' },
    ]);
  });

  it('jsonDiff_withDeleted_shouldShowAllRemoved', () => {
    // Act
    const lines = jsonDiff([1], undefined);

    // Assert
    expect(lines.map((line) => line.kind)).toEqual(['removed', 'removed', 'removed']);
  });

  it('collapseUnchanged_withLongSameRun_shouldFold', () => {
    // Arrange
    const same = (count: number): DiffLine[] => Array.from({ length: count }, (_, index) => ({ kind: 'same', text: `s${String(index)}` }));
    const lines: DiffLine[] = [...same(10), { kind: 'added', text: 'new' }, ...same(10)];

    // Act
    const collapsed = collapseUnchanged(lines);

    // Assert
    expect(collapsed).toEqual([
      { kind: 'fold', count: 7 },
      { kind: 'same', text: 's7' }, { kind: 'same', text: 's8' }, { kind: 'same', text: 's9' },
      { kind: 'added', text: 'new' },
      { kind: 'same', text: 's0' }, { kind: 'same', text: 's1' }, { kind: 'same', text: 's2' },
      { kind: 'fold', count: 7 },
    ]);
  });

  it('collapseUnchanged_withShortRunBetweenChanges_shouldKeepIt', () => {
    // Arrange
    const lines: DiffLine[] = [
      { kind: 'removed', text: 'a' },
      ...Array.from({ length: 6 }, (_, index): DiffLine => ({ kind: 'same', text: String(index) })),
      { kind: 'added', text: 'b' },
    ];

    // Act
    const collapsed = collapseUnchanged(lines);

    // Assert
    expect(collapsed).toEqual(lines);
  });
});
