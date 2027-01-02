// The commit bar of a work item's Changes tab, at the end of the tab's bar:
// the message field, "Commit" and "Push", what the daemon answered of the
// last of them, and the place of the way back (`data-way-back`), which holds
// a sentence while the work item's inspection is lapsed and, where the work
// item offers a start of its chain, a control of ./new-inspection of the bar's own.
// ⌘↩ in the field commits. The daemon decides each act in
// the worktree's turn, so neither button is greyed from the window's lists:
// a button waits only while its own act is on its way, with `aria-disabled`,
// so a button pressed by the keyboard keeps it.
// The bar of each work item is one element the window keeps, so a new bar of
// the tab, which it draws as it opens a source, keeps what was typed, where
// the caret stood and what the daemon last said. The words are ./view/hand-git.
import type { WorkItem } from "../shared/protocol-work-item";
import { tabDraws } from "./draws";
import { newInspectionIn } from "./new-inspection";
import { held, request, send, withCode } from "./shared";
import { withSigns } from "./unseen-signs";
import { COMMIT_BAR, committedSays, pushedSays, wayBackSays } from "./view/hand-git";
import { wayBackStands } from "./view/new-inspection";

/** What the window keeps of one work item's bar. */
interface Kept {
  element: HTMLElement;
  field: HTMLTextAreaElement;
  buttons: Record<HandAct, HTMLButtonElement>;
  wayBack: { element: HTMLElement; says: HTMLElement; control: ReturnType<typeof newInspectionIn> };
  said: HTMLElement;
}

type HandAct = "commit" | "push";

/** Each work item's bar, by its id. */
const kept = new Map<number, Kept>();

/** What reads each work item's tab again, as the last drawing of its bar gave it. */
const barReads = new Map<number, () => void>();

/** The acts sent and not answered yet, by their request's id: the work item, the act, and what reads the tab's source again once the answer comes. */
const pending = new Map<number, { workItemId: number; act: HandAct; readAgain: () => void }>();

/** Says `text` under the bar's controls, as an answer in `--ink-muted` or as a refusal in the failed state's colour. The bar's own words and the daemon's sentences, which open with what was not done, draw their backticks as code; git's and its hooks' output stands as git printed it, its backticks among it. */
function say(bar: Kept, text: string, refused: boolean): void {
  const className = refused ? "hand-said hand-refused" : "hand-said";
  let said: HTMLElement;
  if (refused && !/^Nothing was (?:committed|pushed): /u.test(text)) {
    said = document.createElement("p");
    said.className = className;
    said.textContent = text;
  } else said = withSigns(withCode(className, text, "p"));
  bar.said.replaceWith(said);
  bar.said = said;
}

/** Makes the bar of a work item, once. */
function made(workItemId: number): Kept {
  const element = document.createElement("div");
  element.className = "commit-bar";
  const field = document.createElement("textarea");
  field.dataset.commitMessage = "";
  field.rows = 2;
  field.placeholder = COMMIT_BAR.field.asks;
  field.setAttribute("aria-label", COMMIT_BAR.field.name);
  const button = (act: HandAct): HTMLButtonElement => {
    const each = document.createElement("button");
    each.type = "button";
    each.className = "quiet";
    each.dataset.handAct = act;
    each.textContent = COMMIT_BAR[act].label;
    each.title = COMMIT_BAR[act].name;
    each.setAttribute("aria-label", COMMIT_BAR[act].name);
    each.addEventListener("click", () => {
      if (each.getAttribute("aria-disabled") !== "true") pressed(workItemId, act);
    });
    return each;
  };
  const buttons = { commit: button("commit"), push: button("push") };
  field.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || !(event.metaKey || event.ctrlKey)) return;
    event.preventDefault();
    if (buttons.commit.getAttribute("aria-disabled") !== "true") pressed(workItemId, "commit");
  });
  const wayBack = { element: document.createElement("div"), says: document.createElement("p"), control: newInspectionIn() };
  wayBack.element.className = "way-back";
  wayBack.element.dataset.wayBack = "";
  wayBack.says.className = "way-back-says";
  wayBack.element.append(wayBack.says, wayBack.control.element);
  const said = document.createElement("p");
  said.className = "hand-said";
  said.hidden = true;
  element.append(field, buttons.commit, buttons.push, wayBack.element, said);
  const bar = { element, field, buttons, wayBack, said };
  kept.set(workItemId, bar);
  return bar;
}

/**
 * The commit bar of the work item, for the end of the tab's bar: the one
 * the window keeps for it, with the place of the way back saying what the
 * work item's inspection now holds and holding the control where the work
 * item offers a start of its chain, and standing only where it holds the sentence
 * or the control. `readAgain` reads the tab's source again, as its
 * "Refresh" does, once an act is answered. Where the field or
 * a button of the bar held the keyboard, it holds it again once the bar
 * stands in a new bar of the tab, the field with the caret where it stood.
 */
export function commitBar(workItem: WorkItem, readAgain: () => void): HTMLElement {
  const bar = kept.get(workItem.id) ?? made(workItem.id);
  barReads.set(workItem.id, readAgain);
  const wayBack = wayBackSays(workItem.inspection);
  bar.wayBack.says.hidden = wayBack === null;
  bar.wayBack.says.textContent = wayBack ?? "";
  bar.wayBack.control.draw(workItem);
  bar.wayBack.element.hidden = !wayBackStands(workItem);
  // Where the tab opens a source, the bar moves into the tab's new bar after this call, which takes the keyboard from it; the field keeps its caret, so a focus gives the keyboard back where it was.
  const holding = document.activeElement instanceof HTMLElement && bar.element.contains(document.activeElement) ? document.activeElement : null;
  if (holding !== null) queueMicrotask(() => holding.focus());
  return bar.element;
}

/** Gives the keyboard to the work item's message field, where its bar is drawn. */
export function takeKeyboard(workItemId: number): void {
  kept.get(workItemId)?.field.focus({ preventScroll: true });
}

/** Sends the act of a pressed button, its button waiting until it is answered. */
function pressed(workItemId: number, act: HandAct): void {
  const bar = kept.get(workItemId);
  if (bar === undefined) return;
  const requestId = request();
  pending.set(requestId, { workItemId, act, readAgain: barReads.get(workItemId) ?? (() => undefined) });
  bar.buttons[act].setAttribute("aria-disabled", "true");
  if (act === "commit") send({ type: "commitStaged", requestId, workItemId, message: bar.field.value });
  else send({ type: "pushWorkItem", requestId, workItemId });
}

/** Has `take` take the answer to an act of the bar once no press is held and no menu of the tab stands open (./draws), with the act taken off the acts on their way and its button let go, and answers at once whether the request was the bar's. */
function answered(requestId: number, take: (sent: { bar: Kept; act: HandAct; readAgain: () => void }) => void): boolean {
  if (!pending.has(requestId)) return false;
  tabDraws.draw(() => {
    const sent = pending.get(requestId);
    const bar = sent === undefined ? undefined : kept.get(sent.workItemId);
    if (sent === undefined || bar === undefined) return;
    pending.delete(requestId);
    bar.buttons[sent.act].removeAttribute("aria-disabled");
    take({ bar, act: sent.act, readAgain: sent.readAgain });
  });
  return true;
}

/** Takes the daemon's `committed`, and answers whether it answered the bar: the field is emptied, the bar says the commit, and the tab's source is read again. */
export function takeCommitted(message: { requestId: number; commit: string }): boolean {
  return answered(message.requestId, ({ bar, readAgain }) => {
    bar.field.value = "";
    say(bar, committedSays(message.commit), false);
    readAgain();
  });
}

/** Takes the daemon's `pushed`, and answers whether it answered the bar, which then says what was pushed, read against the work item as the window's lists hold it. */
export function takePushed(message: { requestId: number; workItemId: number; remote: string; branch: string; commit: string; upToDate: boolean }): boolean {
  return answered(message.requestId, ({ bar }) => {
    const workItem = held.workItems.find((item) => item.id === message.workItemId);
    say(bar, pushedSays(message, { inspection: workItem?.inspection ?? null, pullRequest: workItem?.pullRequest ?? null }), false);
  });
}

/** Takes the daemon's refusal of a commit or a push, which the bar then says, and answers whether the request was the bar's: after a refused commit the tab's source is read again, so the index shows as git holds it. */
export function takeHandRefusal(requestId: number, said: string): boolean {
  return answered(requestId, ({ bar, act, readAgain }) => {
    say(bar, said, true);
    if (act === "commit") readAgain();
  });
}
