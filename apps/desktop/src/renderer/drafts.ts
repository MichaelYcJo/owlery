// The inbox's group of draft releases, drawn after the states' groups: the
// head in the form of a group's head, a row for each tag whose run at its
// push failed and that no release names, a row for each draft after them, and
// under the rows the sentences of each repository whose latest read failed.
// What the group holds and says is decided in ./view/drafts. A row is a
// button that takes no part in the lines: it is no work item's line, it
// selects nothing, and J and K do not reach it. A draft's press opens the
// draft's page on GitHub, where the person can edit and publish it, and a
// failed tag's press opens its run's page, each through the window's
// `openLink`. After a draft's button stands "Publish…", which opens the
// dialog that publishes the draft (./publish-draft); a failed tag's row has
// none.
import { openPublishDraft } from "./publish-draft";
import { part } from "./shared";
import { DRAFT_OPENS, type DraftGroup, type DraftRow, FAILED_TAG_OPENS, type FailedTagRow } from "./view/drafts";
import { PUBLISH_OPENS } from "./view/publish-draft";

/** A row's button, which holds the row's first and second lines, says `opens` to a pointer and opens `url` at a press. */
function rowButton(className: string, opens: string, url: string, first: HTMLElement[], second: HTMLElement[]): HTMLButtonElement {
  const button = document.createElement("button");
  button.className = className;
  button.title = opens;
  const top = part("first", "");
  top.append(...first);
  const under = part("second", "");
  under.append(...second);
  button.append(top, under);
  button.addEventListener("click", () => void window.owlery.openLink(url));
  return button;
}

function listItem(button: HTMLButtonElement): HTMLElement {
  const item = document.createElement("li");
  item.append(button);
  return item;
}

/** A draft's item: the row's button, and after it "Publish…", a button and not the main one, whose press opens the dialog that publishes the draft and selects nothing. */
function draftElement(draft: DraftRow): HTMLElement {
  const button = rowButton("draft", DRAFT_OPENS, draft.url, [part("title", draft.title), part("age", draft.age)], [part("tag", draft.tag), part("repo", draft.repository)]);
  button.dataset.draft = draft.url;
  button.dataset.keyboard = `draft ${draft.url}`;
  const item = listItem(button);
  item.className = "draft-item";
  const publish = Object.assign(document.createElement("button"), { type: "button", className: "quiet publish", textContent: PUBLISH_OPENS });
  const { repositoryId, repository, tag, title } = draft;
  publish.dataset.keyboard = `publish ${draft.url}`;
  publish.addEventListener("click", () => openPublishDraft({ repositoryId, repository, tag, title }));
  item.append(publish);
  return item;
}

function failedTagElement(failed: FailedTagRow): HTMLElement {
  const button = rowButton("failed-tag", FAILED_TAG_OPENS, failed.url, [part("title", failed.says), part("age", failed.age)], [part("tag", failed.tag), part("repo", failed.repository)]);
  button.dataset.run = failed.url;
  button.dataset.keyboard = `run ${failed.url}`;
  return listItem(button);
}

/** The group's elements in the order they stand: its head, which counts every row, its list of rows, the failed tags' first, and its sentences. */
export function draftsPart(group: DraftGroup): HTMLElement[] {
  const heading = document.createElement("h2");
  heading.className = "caption";
  heading.append(part("word", group.heading), part("count", String(group.failed.length + group.rows.length)));
  const list = document.createElement("ul");
  list.append(...group.failed.map(failedTagElement), ...group.rows.map(draftElement));
  const notes = group.notes.map((note) => {
    const sentence = document.createElement("p");
    sentence.className = "draft-note";
    sentence.textContent = note;
    return sentence;
  });
  return [heading, list, ...notes];
}
