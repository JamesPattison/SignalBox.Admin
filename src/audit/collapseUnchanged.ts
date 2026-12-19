import type { DiffLine } from './jsonDiff';

/** A run of unchanged lines that isn't shown. */
export interface FoldLine {
  kind: 'fold';
  count: number;
}

/** Unchanged lines kept on each side of a change. */
const Context = 3;

/** The lines of a run of unchanged lines that stay visible: context next to changes, a fold for the rest. */
function collapseRun(run: DiffLine[], changeBefore: boolean, changeAfter: boolean): (DiffLine | FoldLine)[] {
  const head = changeBefore ? Context : 0;
  const tail = changeAfter ? Context : 0;
  if (run.length <= head + tail) {
    return run;
  }

  return [...run.slice(0, head), { kind: 'fold', count: run.length - head - tail }, ...run.slice(run.length - tail)];
}

/** A diff with long unchanged runs folded, keeping 3 lines of context around each change. */
export function collapseUnchanged(lines: DiffLine[]): (DiffLine | FoldLine)[] {
  const result: (DiffLine | FoldLine)[] = [];
  let start = 0;
  while (start < lines.length) {
    if (lines[start]?.kind !== 'same') {
      result.push(lines[start++] as DiffLine);
      continue;
    }

    let end = start;
    while (lines[end]?.kind === 'same') {
      end++;
    }

    result.push(...collapseRun(lines.slice(start, end), start > 0, end < lines.length));
    start = end;
  }

  return result;
}
