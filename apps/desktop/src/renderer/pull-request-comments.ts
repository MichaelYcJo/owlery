// What logins other than the person's own wrote on a work item's pull
// request, in the view's pull request section under the checks' rows
// (`frame/design.md` C6 to C8 of #71), and the picks of the checks that
// failed at its head (`frame/design.md` W1 of #72): the part asks the daemon
// for the texts with a `readPullRequestComments` where the lists bring events
// it has not read the texts of, and again where the daemon says a text of the
// work item's events changed (`pullRequestCommentsChanged`), draws a row for
// each event with a box that picks it, gives ./column the box that picks a
// failed check on that check's row (`checkPickBox`), a press of a comment's
// place opens that place in the Changes tab (./diff-view, `openCommentPlace`),
// "Hand to the crafter" sends the picked comments' and checks'
// `handPullRequestComments` and says what the hand did as the Changes tab's
// send says it (./view/line-comments, `sentSays`), and "Set aside" sends the
// picked comments' `setAsidePullRequestComments`, and stands only where a
// comment stands, since a failed check is not set aside; a press's answer
// speaks only in the view of the work item it was pressed in. What each row
// says is ./view/pull-request-comments. ./column draws the section and passes
// the draw this module calls once an answer is held.
import type { ServerMessage } from "../shared/protocol";
import type { CommentEvent, FailedCheckRef } from "../shared/protocol-github";
import type { WorkItem } from "../shared/protocol-work-item";
import { pullRequestOf } from "../shared/work-item-reads";
import { openCommentPlace } from "./diff-view";
import { keepKeyboard } from "./keyboard";
import { byId, held, part, request, send } from "./shared";
import { sentSays } from "./view/line-comments";
import { actsOf, type CheckPick, type CommentRow, type CommentTextsRead, commentsFacts, FROM_BOTS, HAND, pickedEvents, SET_ASIDE } from "./view/pull-request-comments";

// The read of the texts the part waits on: its request, the work item and the key of the events it was asked at.
let asked: { requestId: number; workItemId: number; key: string } | undefined;
// What the window last read of the texts, or the daemon's refusal of the read, with the key of the events it was asked at.
let read: (CommentTextsRead & { key: string }) | null = null;
// The events and failed checks the person picked, by their key, and the work item they were picked on: a pick does not pass to another work item's view.
const picked = new Set<string>();
let pickedOn: number | undefined;
// The press the part waits on, of "Set aside" or of "Hand to the crafter", one at a time, with the work item it was pressed on; what the last hand did, as the Changes tab's send says it; and the daemon's refusal of the last press. Each is nothing where none stands. A press's answer clears the picks and speaks only where the view still shows the work item it was pressed on, since a view of another work item has its own picks and says nothing of that press.
let settingAside: { requestId: number; workItemId: number } | undefined;
let handing: { requestId: number; workItemId: number } | undefined;
let handed = "";
let refused = "";
// The key of the rows as they are drawn: they are drawn again only where it differs, so a selection in a text stays through every `inbox` that changes none of them.
let drawn: string | undefined;
// Draws the view's pull request section again, which ./column passes in.
let redraw: () => void = () => {};

const element = byId("pull-request-comments");

/** The key of a pull request's events as the lists carry them: a read of the texts is asked again where it differs, as where an event came or went. */
function eventsKey(workItemId: number, events: readonly CommentEvent[]): string {
  return JSON.stringify([workItemId, events.map(({ kind, id, words }) => [kind, id, words])]);
}

/** Takes the draw of the view's pull request section, which an answer calls once it is held. */
export function initPullRequestComments(draw: () => void): void {
  redraw = draw;
}

/** The picks of the work item in view: where the view shows another work item than the one the picks were made on, they are let go, with what the last hand did and the last refusal. */
function picksOn(workItemId: number): Set<string> {
  if (pickedOn !== workItemId) {
    picked.clear();
    pickedOn = workItemId;
    handed = "";
    refused = "";
  }
  return picked;
}

/** A box that picks or lets go one key, and sets the buttons under the rows pressable as the picks then stand. */
function pickBox(workItemId: number, key: string, label: string, pickable: boolean): HTMLInputElement {
  const box = Object.assign(document.createElement("input"), { type: "checkbox", checked: picksOn(workItemId).has(key), disabled: !pickable });
  box.setAttribute("aria-label", label);
  box.addEventListener("change", () => {
    if (box.checked) picked.add(key);
    else picked.delete(key);
    showActs(workItemId);
  });
  return box;
}

/** Lets every pick go, and unticks the failed checks' boxes, which ./column draws again only where their rows change, so a press's answer leaves no box ticked that names no pick. */
function letPicksGo(): void {
  picked.clear();
  for (const box of document.querySelectorAll<HTMLInputElement>("#pull-request-list input.check-pick")) box.checked = false;
}

/** The box that picks a check that failed at the pull request's head, which ./column puts at the start of that check's row (`frame/design.md` W1 of #72): a press of "Hand to the crafter" hands it with the picked comments. */
export function checkPickBox(workItemId: number, pick: CheckPick): HTMLInputElement {
  const box = pickBox(workItemId, pick.key, `Pick the failed check ${pick.name}`, pick.pickable);
  box.className = "check-pick";
  return box;
}

/** A row of the list: the box that picks the event, its author, what it is, its place as a button that opens it in the Changes tab, its age, its text whole, what the person did with it, and the link that opens it on GitHub. */
function rowItem(workItemId: number, row: CommentRow): HTMLLIElement {
  const item = document.createElement("li");
  item.className = "comment";
  item.dataset.event = row.key;
  const named = `${String(workItemId)} ${row.key}`;
  const box = pickBox(workItemId, row.key, `Pick the writing of ${row.author}`, row.pickable);
  box.dataset.keyboard = `pick ${named}`;
  const head = document.createElement("div");
  head.className = "comment-head";
  // A login, a path and a text are plain text, never markup.
  head.append(box, part("author", row.author), part("what", row.what));
  if (row.place !== null) {
    const place = document.createElement("button");
    place.type = "button";
    place.className = "comment-place";
    place.textContent = row.place.label;
    place.title = row.place.title;
    place.dataset.keyboard = `place ${named}`;
    const opens = row.place.opens;
    place.addEventListener("click", () => openCommentPlace(workItemId, opens));
    head.append(place);
  }
  head.append(part("age", row.age));
  item.append(head);
  if (row.text !== "") item.append(part("comment-text", row.text));
  const foot = document.createElement("div");
  foot.className = "comment-foot";
  if (row.state !== "") foot.append(part("comment-state", row.state));
  const link = document.createElement("button");
  link.type = "button";
  link.className = "comment-link";
  link.textContent = "Open on GitHub";
  link.title = `Open this on GitHub: ${row.url}`;
  link.dataset.keyboard = `open-link ${named}`;
  link.addEventListener("click", () => void window.owlery.openLink(row.url));
  foot.append(link);
  item.append(foot);
  return item;
}

/** Sets "Hand to the crafter" pressable while a pick names an event or a failed check the person can pick, and "Set aside" while one names a comment, each while no press waits, and says under them what the last hand did and the last press's refusal. */
function showActs(workItemId: number): void {
  const waits = settingAside !== undefined || handing !== undefined;
  const picks = pickable(workItemId);
  for (const button of element.querySelectorAll<HTMLButtonElement>("button.hand")) button.disabled = waits || picks.length === 0;
  for (const button of element.querySelectorAll<HTMLButtonElement>("button.set-aside")) button.disabled = waits || !picks.some(isComment);
  const did = element.querySelector(".comments-handed");
  if (did !== null) did.textContent = handed;
  const says = element.querySelector(".comments-refused");
  if (says !== null) says.textContent = refused;
}

/** The picked comments and failed checks of the work item, as the window's lists hold it, that the person can still pick (./view/pull-request-comments, `pickedEvents`). */
function pickable(workItemId: number): (Pick<CommentEvent, "kind" | "id"> | FailedCheckRef)[] {
  const workItem = held.workItems.find((item) => item.id === workItemId);
  const facts = workItem === undefined ? null : commentsFacts(workItem, null, Date.now());
  return facts === null ? [] : pickedEvents(facts, picked);
}

/** Whether a pick names a comment event, which a set aside takes, and not a failed check. */
const isComment = (pick: Pick<CommentEvent, "kind" | "id"> | FailedCheckRef): pick is Pick<CommentEvent, "kind" | "id"> => pick.kind !== "check";

/** Sets aside the picked comments of the work item, as a press of "Set aside" does: one press waits at a time. */
function setAside(workItemId: number): void {
  const events = pickable(workItemId).filter(isComment);
  if (settingAside !== undefined || handing !== undefined || events.length === 0) return;
  settingAside = { requestId: request(), workItemId };
  handed = "";
  refused = "";
  showActs(workItemId);
  send({ type: "setAsidePullRequestComments", requestId: settingAside.requestId, workItemId, events });
}

/** Hands the picked comments and failed checks of the work item to the crafter as one batch, as a press of "Hand to the crafter" does: one press waits at a time. */
function hand(workItemId: number): void {
  const events = pickable(workItemId);
  if (settingAside !== undefined || handing !== undefined || events.length === 0) return;
  handing = { requestId: request(), workItemId };
  handed = "";
  refused = "";
  showActs(workItemId);
  send({ type: "handPullRequestComments", requestId: handing.requestId, workItemId, events });
}

/** A button under the rows that acts on the picked events of the work item. */
function actButton(workItemId: number, className: string, words: string, title: string, act: () => void): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `quiet ${className}`;
  button.textContent = words;
  button.title = title;
  button.dataset.keyboard = `${className} ${String(workItemId)}`;
  button.addEventListener("click", act);
  return button;
}

/**
 * Draws the events of the work item's pull request under the checks' rows,
 * or hides the part where it holds neither an event nor a check that failed
 * at its head: the people's rows, then under "From bots" the bots' rows, the
 * sentence of the read of the texts, and "Hand to the crafter", with "Set
 * aside" where an event stands, and what the last hand did and the refusal of
 * the last press (./view/pull-request-comments, `actsOf`). Where failed
 * checks stand alone, the part holds that button alone with those two
 * sentences, and the checks' boxes stand on their rows (`checkPickBox`). It
 * asks the daemon for the texts where an event stands, the window holds no
 * read of the events as the lists carry them, and no read of them waits. A
 * control of the part that has the keyboard has it again in the new drawing,
 * where it still stands and can be pressed (./keyboard).
 */
export function showPullRequestComments(workItem: WorkItem): void {
  const events = pullRequestOf(workItem)?.comments ?? [];
  picksOn(workItem.id);
  const key = eventsKey(workItem.id, events);
  // A pull request with no event has no text to read, and the daemon refuses the ask.
  if (events.length > 0 && read?.key !== key && asked?.key !== key) {
    asked = { requestId: request(), workItemId: workItem.id, key };
    send({ type: "readPullRequestComments", requestId: asked.requestId, workItemId: workItem.id });
  }
  const facts = commentsFacts(workItem, read?.key === key ? read : null, Date.now());
  if (facts === null) {
    element.hidden = true;
    element.replaceChildren();
    drawn = undefined;
    return;
  }
  element.hidden = false;
  keepKeyboard(element, () => drawPart(workItem, facts));
}

/** Draws the rows and the buttons of `facts` where they changed, and sets the buttons as the picks and the press under way have them. */
function drawPart(workItem: WorkItem, facts: NonNullable<ReturnType<typeof commentsFacts>>): void {
  const shown = JSON.stringify(facts);
  if (shown !== drawn) {
    drawn = shown;
    const list = (rows: readonly CommentRow[], className: string): HTMLUListElement => {
      const made = document.createElement("ul");
      made.className = className;
      made.append(...rows.map((row) => rowItem(workItem.id, row)));
      return made;
    };
    const acts = document.createElement("div");
    acts.className = "comments-acts";
    acts.append(...actsOf(facts).map((act) => (act === "hand" ? actButton(workItem.id, "hand", HAND, "Hand the picked writing and failed checks to the crafter as one batch, which the crafter's pass answers", () => hand(workItem.id)) : actButton(workItem.id, "set-aside", SET_ASIDE, "Set the picked writing aside, so it holds the line no more", () => setAside(workItem.id)))));
    element.replaceChildren(
      ...(facts.people.length > 0 ? [list(facts.people, "comments-people")] : []),
      ...(facts.bots.length > 0 ? [part("comments-bots-head", FROM_BOTS), list(facts.bots, "comments-bots")] : []),
      ...(facts.says === "" ? [] : [part("comments-says", facts.says)]),
      acts,
      part("comments-handed", handed),
      part("comments-refused", refused),
    );
  }
  showActs(workItem.id);
}

/** Takes the daemon's `pullRequestComments`, and answers whether it answered the read the part waits on: the texts are held for the events it was asked at, and the section is drawn again. */
export function takePullRequestComments(message: Extract<ServerMessage, { type: "pullRequestComments" }>): boolean {
  if (message.requestId !== asked?.requestId) return false;
  read = { workItemId: message.workItemId, texts: message.texts, key: asked.key };
  asked = undefined;
  redraw();
  return true;
}

/** Takes the daemon's word that a text of a work item's events changed: where the part holds its read of that work item's texts, it lets the read go and draws again, which asks for the texts. */
export function takePullRequestCommentsChanged(message: Extract<ServerMessage, { type: "pullRequestCommentsChanged" }>): void {
  if (read?.workItemId !== message.workItemId) return;
  read = null;
  redraw();
}

/** Takes the daemon's `done`, and answers whether it answered the press of "Set aside" the part waits on: the picks are let go where the view still shows the work item it was pressed on, and the lists that follow carry each event set aside. */
export function takePullRequestCommentsDone(requestId: number): boolean {
  if (requestId !== settingAside?.requestId) return false;
  if (pickedOn === settingAside.workItemId) letPicksGo();
  settingAside = undefined;
  drawn = undefined;
  redraw();
  return true;
}

/** Takes the daemon's `lineCommentsSent`, and answers whether it answered the press of "Hand to the crafter" the part waits on: where the view still shows the work item it was pressed on, the picks are let go and the part says what the hand did; the lists that follow carry each event handed. */
export function takePullRequestCommentsHanded(message: Extract<ServerMessage, { type: "lineCommentsSent" }>): boolean {
  if (message.requestId !== handing?.requestId) return false;
  handing = undefined;
  if (pickedOn === message.workItemId) {
    letPicksGo();
    handed = sentSays(message);
  }
  drawn = undefined;
  redraw();
  return true;
}

/** Takes the daemon's refusal `said` of the request `requestId`, and answers whether it refused a request of the part: the read of the texts, whose refusal stands under the rows in place of the texts, or a press of "Hand to the crafter" or "Set aside", whose refusal stands under the buttons with the picks kept where the view still shows the work item it was pressed on. */
export function takePullRequestCommentsRefusal(requestId: number, said: string): boolean {
  if (requestId === asked?.requestId) {
    read = { workItemId: asked.workItemId, refusal: said, key: asked.key };
    asked = undefined;
    redraw();
    return true;
  }
  const pressed = [settingAside, handing].find((press) => press?.requestId === requestId);
  if (pressed === undefined) return false;
  settingAside = undefined;
  handing = undefined;
  if (pickedOn === pressed.workItemId) refused = said;
  drawn = undefined;
  redraw();
  return true;
}
