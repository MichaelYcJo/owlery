// The lists a dialog names: lines each whole on a line of its own, what a
// delete would lose, and the sessions that run and those that wait for the
// machine. A part a draw keeps is drawn anew only where what it is drawn from
// changed, so a list keeps its scroll and the row under the pointer its
// tooltip.
import type { WorkItemLoss } from "../shared/protocol-work-item";
import { byId } from "./shared";
import { lossSections, sameValues, sessionSections, type LossRow, type SessionSection, type SessionsNamed } from "./view/removal";

/** The lines a dialog names, each whole on a line of a list. */
export function namedLines(lines: readonly string[], whole = false): HTMLUListElement {
  const list = document.createElement("ul");
  list.className = whole ? "named whole" : "named";
  list.append(...namedRows(lines));
  return list;
}

/** The rows of a list of named lines, each line whole in a row of its own. */
export function namedRows(lines: readonly string[]): HTMLLIElement[] {
  return lines.map((line) => {
    const item = document.createElement("li");
    const words = document.createElement("span");
    words.textContent = line;
    item.append(words);
    return item;
  });
}

// What each kept part of a dialog was last drawn from. A draw of the daemon's lists leaves a part alone while those values are the same, so a list keeps its scroll and the row under the pointer keeps its tooltip. A part is kept across a close and an opening too, so `opened` starts every list at its top.
const drawnFrom = new WeakMap<HTMLElement, readonly unknown[]>();

/** Draws a part of a dialog anew only where the values it is drawn from are not ./view/removal's `sameValues` as those it was last drawn from. `build` reads no value that `from` does not hold, so no value the drawing reads is left out of the comparison. */
export function drawWhereChanged(part: HTMLElement, from: readonly unknown[], build: () => Node[]): void {
  const last = drawnFrom.get(part);
  if (last !== undefined && sameValues(last, from)) return;
  part.replaceChildren(...build());
  drawnFrom.set(part, from);
}

/** A loss list's row: a commit's hash and its subject as two parts, or a path as one, with the whole subject or path in its tooltip. */
function lossRow(row: LossRow): HTMLLIElement {
  const item = document.createElement("li");
  const part = (className: string, text: string): HTMLSpanElement => {
    const span = document.createElement("span");
    span.className = className;
    span.textContent = text;
    return span;
  };
  if ("hash" in row) {
    item.title = row.subject;
    item.append(part("hash", row.hash), part("subject", row.subject));
  } else {
    item.title = row.path;
    item.append(part("path", row.path));
  }
  return item;
}

/** What a dialog draws of a loss: a section for each kind of thing it names, with its heading, a list of its rows, each on one line, and how many more there are where the daemon cut the list. */
export function lossParts(loss: WorkItemLoss): HTMLElement[] {
  return lossSections(loss).map(({ caption, rows, more }) => {
    const section = document.createElement("section");
    const head = document.createElement("h3");
    head.className = "caption";
    head.textContent = caption;
    const list = document.createElement("ul");
    list.className = "loss";
    list.append(...rows.map(lossRow));
    section.append(head, list);
    if (more !== "") {
      const rest = document.createElement("p");
      rest.className = "more";
      rest.textContent = more;
      section.append(rest);
    }
    return section;
  });
}

/** Draws into a session dialog's container the sections ./view/removal's `sessionSections` gives: the sessions that run, then those that wait for the machine (`drawSections`). */
export function drawSessions(id: string, named: SessionsNamed): void {
  drawSections(id, sessionSections(named));
}

/** Draws into a dialog's container the sections of sessions it is given, each with its heading and a list of its lines. The container is hidden where no section stands. The sections are drawn anew only where a heading or a line changed: the lines are new arrays at each draw, so they are compared by their words. */
export function drawSections(id: string, sections: readonly SessionSection[]): void {
  const container = byId(id);
  container.hidden = sections.length === 0;
  drawWhereChanged(
    container,
    sections.flatMap(({ caption, lines }) => [caption, lines.length, ...lines]),
    () =>
      sections.map(({ caption, lines }) => {
        const section = document.createElement("section");
        const head = document.createElement("h3");
        head.className = "caption";
        head.textContent = caption;
        section.append(head, namedLines(lines));
        return section;
      }),
  );
}
