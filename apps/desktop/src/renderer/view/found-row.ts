// Where a row of a file's diff stands in a later diff of the same file, for
// a person who reads the row, or holds the keyboard on its control, while the
// file changes. The numbers of a line move with each line added above it, so
// a line is found by its kind and its text, and among equal lines by the
// rows around it.

/** A row of a file's diff: a hunk's head, or a line with its number on each side it stands on. */
export interface DiffRow {
  kind: "hunk" | "context" | "added" | "removed";
  text: string;
  old?: number | null;
  new?: number | null;
}

/** How many rows on each side of a line are held against the rows around an equal one. */
const AROUND = 50;

/** Whether two rows read the same. A hunk's head reads the same as another, since its numbers move with the lines above it. */
function same(a: DiffRow | undefined, b: DiffRow | undefined): boolean {
  return a !== undefined && b !== undefined && a.kind === b.kind && (a.kind === "hunk" || a.text === b.text);
}

/** How many rows in a row read the same before and after the two places, up to `AROUND` on each side. */
function alike(before: readonly DiffRow[], at: number, after: readonly DiffRow[], place: number): number {
  let count = 0;
  for (const step of [-1, 1]) for (let far = 1; far <= AROUND && same(before[at + step * far], after[place + step * far]); far += 1) count += 1;
  return count;
}

/** How far a line's number is from another's of its kind: on the old side where the kind stands there, since a file edited in its worktree moves the numbers of the new side alone. */
function apart(a: DiffRow, b: DiffRow): number {
  const side = a.kind === "added" ? "new" : "old";
  return Math.abs((a[side] ?? 0) - (b[side] ?? 0));
}

/** The place in `after` of the line at `at` in `before`: of the lines with its kind and its text, the one with the most rows around it alike, and of those the one nearest its number. Null for a hunk's head and where `after` holds no such line. */
export function foundRow(before: readonly DiffRow[], at: number, after: readonly DiffRow[]): number | null {
  const row = before[at];
  if (row === undefined || row.kind === "hunk") return null;
  let best: { place: number; alike: number; apart: number } | null = null;
  after.forEach((each, place) => {
    if (!same(row, each)) return;
    const found = { place, alike: alike(before, at, after, place), apart: apart(row, each) };
    if (best === null || found.alike > best.alike || (found.alike === best.alike && found.apart < best.apart)) best = found;
  });
  return best === null ? null : (best as { place: number }).place;
}

/** The place in `after`, which holds a row at least, nearest to where the row at `at` in `before` stood: the row's own where it is found, and otherwise as far under the nearest found line before it as it stood, but not past the nearest found line after it. Where no line is found, the same place, or the last. */
export function nearestRow(before: readonly DiffRow[], at: number, after: readonly DiffRow[]): number {
  const found = foundRow(before, at, after);
  if (found !== null) return found;
  const texts = new Set(after.map((row) => `${row.kind} ${row.text}`));
  const toward = (step: 1 | -1): { from: number; place: number } | null => {
    for (let from = at + step; from >= 0 && from < before.length; from += step) {
      const row = before[from]!;
      const place = texts.has(`${row.kind} ${row.text}`) ? foundRow(before, from, after) : null;
      if (place !== null) return { from, place };
    }
    return null;
  };
  const [above, below] = [toward(-1), toward(1)];
  const place = above !== null ? above.place + at - above.from : below !== null ? below.place + at - below.from : at;
  const last = above !== null && below !== null && below.place > above.place ? below.place : after.length - 1;
  return Math.max(0, Math.min(place, last));
}
