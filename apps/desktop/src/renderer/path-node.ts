// One node of a work item's path as the page draws it, in the strip under an
// approval line (./path-strip) and in a lane of the board (./board): its
// mark, its keyword and its note, or the answer of a question on the joint
// after it. What the node says is ./view/path's.
import { iconOf, part } from "./shared";
import type { StripNode } from "./view/path";

type Drawn = Pick<StripNode, "mark" | "keyword" | "note" | "answer" | "whole">;

/** The face of a node: a button where a press does something, and a mark with its whole line as its name otherwise. */
export function nodeFace(node: Drawn, presses: boolean): HTMLElement {
  const face = document.createElement(presses ? "button" : "span");
  const says = part("path-says", "");
  says.append(part("keyword", node.keyword), ...(node.note === null ? [] : [" ", part("note", node.note)]), ...(node.answer === null ? [] : [" ", part("answer", node.answer)]));
  // A lapsed inspection draws the mark of a wait for the person, as the line of a work item does.
  face.append(iconOf(node.mark === "lapsed" ? "waiting" : node.mark, null), says);
  face.setAttribute("aria-label", node.whole);
  face.title = node.whole;
  face.className = presses ? "press" : "face";
  if (face instanceof HTMLButtonElement) face.type = "button";
  else face.setAttribute("role", "img");
  return face;
}

/** The classes of a node's item, which the page's style gives its colours by. */
export const nodeClass = ({ mark, answer }: Pick<StripNode, "mark" | "answer">): string => `path-node ${mark}${mark === "question" && answer === null ? " unanswered" : ""}`;
