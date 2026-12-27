// The wait of a work item's chain, at its view's foot above the list of the
// daemon's chain: the chain's sentence and "Stop" while the chain rests on
// its request's hold or on the work its build is built after, and with that
// work each issue the build waits for and "Start without…". A press of
// "Stop" sends the daemon a `stopWaiting`, and its refusal stands in the
// place. "Start without…" opens the dialog that lists the same issues, each
// with a box, and takes the person's grounds; its "Start" sends a
// `startBuildWithout` of the rows it draws. The dialog's wait on the daemon's
// answer is `WITHOUT` (./dialog): `done` closes it, and a refusal stands in it
// in the daemon's words, beside the grounds typed. What each says is a
// function of ./view/wait.
import { ask, type Asking, opened, waiting } from "./dialog";
import { drawWhereChanged, namedRows } from "./dialog-lists";
import { keepKeyboard } from "./keyboard";
import { byId, held, request, send } from "./shared";
import { chainOf } from "../shared/work-item-reads";
import { START, START_WITHOUT, START_WITHOUT_TITLE, STOP, STOP_TITLE, type StopPress, waitShown, WITHOUT_HEAD, withoutIssues, withoutReady, withoutSays, type WithoutState, withoutState } from "./view/wait";

const place = byId("view-wait");
const wait = byId("wait-stands");
const says = byId("wait-says");
const list = byId<HTMLUListElement>("wait-issues");
const without = byId<HTMLButtonElement>("wait-without");
const stop = byId<HTMLButtonElement>("wait-stop");
const refusal = byId("wait-refusal");
const column = byId("view-facts");
const dialog = byId<HTMLDialogElement>("without-dialog");
const rows = byId<HTMLUListElement>("without-issues");
const changed = byId("without-changed");
const why = byId<HTMLInputElement>("without-why");
const WITHOUT: Asking = { dialog, error: byId("without-error"), button: byId<HTMLButtonElement>("without-submit") };

// The work item the place was last drawn for, and its last press of "Stop", which goes with the view.
let drawnFor: number | null = null;
let press: StopPress | null = null;
// The work item the dialog opened for, and what it stands on.
let dialogFor: number | null = null;
let state: WithoutState | null = null;

const workItemOf = (id: number | null) => held.workItems.find((listed) => listed.id === id);

/** The column, able to take the keyboard until it loses it: at every other time a press on it gives it none, so the keys that scroll its parts go to the part pressed. */
function keyboardColumn(): HTMLElement {
  column.tabIndex = -1;
  column.addEventListener("blur", () => column.removeAttribute("tabindex"), { once: true });
  return column;
}

/** Draws the place for the view's work item (./view/wait, `waitShown`), and the open dialog's list with it. Where the place goes with the keyboard on one of its buttons, the keyboard goes to the column it stood in, and not to a control a second press of the same key would press. */
export function drawWait(workItemId: number): void {
  if (drawnFor !== workItemId) press = null;
  drawnFor = workItemId;
  const workItem = workItemOf(workItemId);
  const shown = workItem === undefined ? null : waitShown(workItem, press);
  keepKeyboard(
    place,
    () => {
      place.hidden = shown === null;
      wait.hidden = (shown?.place ?? null) === null;
      // The daemon's sentences are plain text, never markup.
      says.textContent = shown?.place?.says ?? "";
      const issues = shown?.place?.issues ?? [];
      list.hidden = without.hidden = issues.length === 0;
      drawWhereChanged(list, issues.map((issue) => issue.says), () => namedRows(issues.map((issue) => issue.says)));
      stop.disabled = shown?.stopping ?? false;
      refusal.textContent = shown?.refusal ?? "";
    },
    keyboardColumn,
  );
  drawDialog();
}

/** Draws the open dialog again on the lists the window holds now: the rows whose issues the build still waits for, what changed since it opened, and whether "Start" is on. While its request is with the daemon it stays as it was sent, since the lists can carry what the request itself did before its answer comes. */
export function drawDialog(): void {
  if (!dialog.open || state === null || waiting(WITHOUT)) return;
  state = withoutState(workItemOf(dialogFor), state);
  if (state === null) return;
  const { over } = state;
  const drawn = state.rows;
  keepKeyboard(
    rows,
    () =>
      drawWhereChanged(rows, [over, ...drawn.flatMap((row) => [row.issue, row.says])], () =>
        drawn.map((row) => {
          const box = document.createElement("input");
          box.type = "checkbox";
          box.checked = row.checked;
          box.disabled = over;
          box.dataset.issue = String(row.issue);
          box.dataset.keyboard = `issue/${String(row.issue)}`;
          box.addEventListener("change", () => {
            const own = state?.rows.find((each) => each.issue === row.issue);
            if (own !== undefined) own.checked = box.checked;
            ready();
          });
          const label = document.createElement("label");
          label.className = "check";
          // The daemon's words are plain text, never markup.
          const words = document.createElement("span");
          words.textContent = row.says;
          label.append(box, words);
          const item = document.createElement("li");
          item.append(label);
          return item;
        }),
      ),
    () => why,
  );
  changed.textContent = withoutSays(state);
  ready();
}

/** Has "Start" on where a press would be taken (./view/wait, `withoutReady`), and off while its request is with the daemon. */
function ready(): void {
  WITHOUT.button.disabled = state === null || waiting(WITHOUT) || !withoutReady(state, why.value);
}

/** Opens the dialog for the work item the place was drawn for, where its build still waits for other work: each issue checked, no grounds, and the keyboard in "Why". Nothing opens over another dialog. */
function openDialog(): void {
  const first = withoutState(workItemOf(drawnFor), null);
  if (first === null || !opened(WITHOUT)) return;
  dialogFor = drawnFor;
  state = first;
  why.value = "";
  // Boxes the last opening left hold that opening's checks, so the rows are drawn anew.
  drawWhereChanged(rows, [], () => []);
  drawDialog();
  why.focus();
}

/** Sends a press of "Stop" for the work item the place was drawn for, once until the daemon answers. */
function pressStop(): void {
  const workItem = workItemOf(drawnFor);
  const chain = workItem === undefined ? null : chainOf(workItem);
  if (drawnFor === null || !chain || (press !== null && press.requestId !== null)) return;
  const requestId = request();
  press = { requestId, refusal: "", since: chain.since };
  send({ type: "stopWaiting", requestId, workItemId: drawnFor });
  drawWait(drawnFor);
}

/** Takes the daemon's answer to a press of "Stop", null for a `done`, whose `inbox` carries the chain stopped, or the refusal, which the place then says. It answers whether the request was a press's. A press whose view the person left is known no more, and its refusal is the status line's. */
export function takeStopAnswer(requestId: number, said: string | null): boolean {
  if (press === null || press.requestId !== requestId || drawnFor === null) return false;
  press = said === null ? null : { ...press, requestId: null, refusal: said };
  // The button went off at the press, which gave the keyboard to the column, and it goes back where the person has moved it nowhere since.
  const lost = document.activeElement === column || document.activeElement === document.body;
  drawWait(drawnFor);
  if (said !== null && lost && stop.checkVisibility()) stop.focus();
  return true;
}

/** Wires the place's two buttons and the dialog. A dialog that closes over a place that went meanwhile gives the keyboard to the column, since the button that opened it is gone. */
export function initWait(): void {
  without.textContent = START_WITHOUT;
  without.title = START_WITHOUT_TITLE;
  stop.textContent = STOP;
  stop.title = STOP_TITLE;
  byId("without-head").textContent = WITHOUT_HEAD;
  WITHOUT.button.textContent = START;
  without.addEventListener("click", openDialog);
  stop.addEventListener("click", pressStop);
  why.addEventListener("input", ready);
  byId("without-cancel").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    state = null;
    // Right after the close Chromium can still name the dialog's own button, which no longer shows.
    const on = document.activeElement;
    if (on === null || on === document.body || !on.checkVisibility()) keyboardColumn().focus({ preventScroll: true });
  });
  byId<HTMLFormElement>("without-form").addEventListener("submit", (event) => {
    event.preventDefault();
    if (dialogFor === null || state === null || WITHOUT.button.disabled) return;
    const [workItemId, issues, grounds] = [dialogFor, withoutIssues(state), why.value];
    ask(WITHOUT, (requestId) => ({ type: "startBuildWithout", requestId, workItemId, issues, grounds }));
  });
}
