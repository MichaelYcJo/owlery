// The inbox's group of draft releases, drawn after the states' groups: the
// head in the form of a group's head, a row for each draft, and under the
// rows the sentence of each repository whose latest read failed. What the
// group holds and says is decided in ./view/drafts. A row is a button that
// takes no part in the lines: it is no work item's line, it selects nothing,
// and J and K do not reach it. Its press opens the draft's page on GitHub,
// where the person edits and publishes it, through the window's `openLink`.
import { part } from "./shared";
import { DRAFT_OPENS, type DraftGroup, type DraftRow } from "./view/drafts";

function rowElement(draft: DraftRow): HTMLElement {
  const button = document.createElement("button");
  button.className = "draft";
  button.title = DRAFT_OPENS;
  button.dataset.draft = draft.url;
  const first = part("first", "");
  first.append(part("title", draft.title), part("age", draft.age));
  const second = part("second", "");
  second.append(part("tag", draft.tag), part("repo", draft.repository));
  button.append(first, second);
  button.addEventListener("click", () => void window.owlery.openLink(draft.url));
  const item = document.createElement("li");
  item.append(button);
  return item;
}

/** The group's elements in the order they stand: its head, its list of rows, and its sentences. */
export function draftsPart(group: DraftGroup): HTMLElement[] {
  const heading = document.createElement("h2");
  heading.className = "caption";
  heading.append(part("word", group.heading), part("count", String(group.rows.length)));
  const list = document.createElement("ul");
  list.append(...group.rows.map(rowElement));
  const notes = group.notes.map((note) => {
    const sentence = document.createElement("p");
    sentence.className = "draft-note";
    sentence.textContent = note;
    return sentence;
  });
  return [heading, list, ...notes];
}
