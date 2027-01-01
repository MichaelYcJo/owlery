// Where the arrows of the board stand, apart from the page that draws them
// (#1004, `frame/design.md` of #724, *Scope* 12 and S29). The arrows that
// leave one lane with the same words share one line, which runs beside the
// lanes from that lane to each it leads to. Each line has a column of its own
// among those it passes, so no two lie on each other, and the shorter a line
// is, the nearer to the lanes it stands.

/** A lane as the arrows are placed by it: what names it, and the arrows that leave it. */
export interface ArrowsFrom {
  key: string;
  arrows: readonly { to: string; of: "build" | "merge" }[];
}

/** One line of arrows: the place among the lanes it leaves, those it leads to, what it says, and its column, counted from the lanes. */
export interface Line {
  from: number;
  to: number[];
  of: "build" | "merge";
  column: number;
}

/** Places the arrows of the lanes, which are given from the top. An arrow to a lane that does not stand there is none. */
export function arrowLines(lanes: readonly ArrowsFrom[]): { lines: Line[]; columns: number } {
  const places = new Map(lanes.map(({ key }, at) => [key, at]));
  const spans = lanes.flatMap(({ arrows }, from) =>
    (["build", "merge"] as const).flatMap((of) => {
      const to = arrows.flatMap((arrow) => (arrow.of === of ? (places.get(arrow.to) ?? []) : [])).sort((a, b) => a - b);
      return to.length === 0 ? [] : [{ from, to, of, top: Math.min(from, ...to), bottom: Math.max(from, ...to) }];
    }),
  );
  // What stands in each column so far, by the first and the last lane it passes.
  const columns: { top: number; bottom: number }[][] = [];
  const lines = spans
    .toSorted((a, b) => a.bottom - a.top - (b.bottom - b.top) || a.top - b.top)
    .map(({ from, to, of, top, bottom }): Line => {
      let column = columns.findIndex((stood) => stood.every((other) => other.bottom < top || other.top > bottom));
      if (column === -1) column = columns.push([]) - 1;
      columns[column]?.push({ top, bottom });
      return { from, to, of, column };
    });
  return { lines, columns: columns.length };
}
