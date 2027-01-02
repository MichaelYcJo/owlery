// The arrows of the board, in the room at the left of its lanes: one line of
// them for each lane that others wait for, whole where a build waits and
// broken where a merge does, with a head at each lane it leads to. Where each
// stands among the others is ./view/board-arrows's. Its words stand in the
// lanes, which also say each wait in a sentence, so the drawing is hidden from
// a screen reader.
import { byId } from "./shared";
import { arrowLines, type ArrowsFrom } from "./view/board-arrows";

const SVG = "http://www.w3.org/2000/svg";
const drawing = document.getElementById("board-arrows") as Element as SVGSVGElement;
const list = byId("board-lanes");

/** The widest room between two lines, how far a head reaches, and how far from a lane's middle a line leaves it and comes to it, so the two do not meet in a lane that has both. */
const APART = 6;
const HEAD = 4;
const ASIDE = 5;

/** Draws the arrows of the lanes that stand in the list, which are given in the list's order. */
export function drawArrows(lanes: readonly ArrowsFrom[]): void {
  const { lines, columns } = arrowLines(lanes);
  const [first] = list.children;
  if (!(first instanceof HTMLElement) || lines.length === 0) {
    if (drawing.childElementCount > 0) drawing.replaceChildren();
    delete drawing.dataset.said;
    return;
  }
  const middles = ([...list.children] as HTMLElement[]).map(({ offsetTop, offsetHeight }) => offsetTop + offsetHeight / 2);
  const edge = first.offsetLeft + Number.parseFloat(getComputedStyle(first).paddingLeft);
  const room = Number.parseFloat(getComputedStyle(first).paddingLeft) - 3 * HEAD;
  const apart = Math.min(APART, room / columns);
  const shapes = lines.map(({ from, to, of, column }) => {
    const x = edge - 2 * HEAD - apart * (column + 0.5);
    const start = (middles[from] ?? 0) + ASIDE;
    const ends = to.map((at) => (middles[at] ?? 0) - ASIDE);
    const [top, bottom] = [Math.min(start, ...ends), Math.max(start, ...ends)];
    const line = `M${String(edge)} ${String(start)}H${String(x)}M${String(x)} ${String(top)}V${String(bottom)}${ends.map((end) => `M${String(x)} ${String(end)}H${String(edge)}`).join("")}`;
    const heads = ends.map((end) => `M${String(edge - HEAD)} ${String(end - HEAD)}L${String(edge)} ${String(end)}L${String(edge - HEAD)} ${String(end + HEAD)}`).join("");
    return { of, from, line, heads };
  });
  const said = JSON.stringify(shapes);
  if (drawing.dataset.said === said) return;
  drawing.dataset.said = said;
  drawing.replaceChildren(
    ...shapes.flatMap(({ of, from, line, heads }) =>
      [["line", line], ["head", heads]].map(([part = "", d = ""]) => {
        const path = document.createElementNS(SVG, "path");
        path.setAttribute("class", `${of} ${part}`);
        path.setAttribute("d", d);
        path.dataset.from = lanes[from]?.key ?? "";
        return path;
      }),
    ),
  );
}
