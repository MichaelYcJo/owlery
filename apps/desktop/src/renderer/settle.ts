// The dialog of a repository's settle (issue #139): the plan of the commit
// that removes each work item's directory Owlery's settle reader does not
// keep, which it asks the daemon for at each opening, and the commit it
// sends with the stamp of the plan it shows. The dialog stays open after the
// commit's answer and reads the plan again. A row that a person can carry
// holds the press "Carry to an issue…", which opens the dialog of the
// carry (./carry) in this one's place, and this one opens again once that one
// closes. A step's row holds "Mark taken", which has the daemon mark the step in
// one commit of its record on the branch the dialog names (issue #2023). It
// removes nothing: the plan is read again after its answer, and the directory
// goes at a press of "Settle". The row of a question, of a stage's question or
// of the closing memo holds "Answer…", which opens the dialog that takes the
// person's answer (./answer-row) in this one's place, as the carry's does. What
// the dialog says is ./view/settle's `settleDialog`.
//
// A press sends what the plan on screen names. An answer that comes while the
// mouse's button is down is taken after the click (./answers), so the press
// sends the plan the person saw, and the daemon refuses it where the checkout
// moved since. A mark whose dialog closed before its answer is said in the
// status line, or in the dialog where it stands open on the repository again.
//
// Every draw a daemon's answer asks for goes through the window's hold
// (./press), and a draw replaces the parts only where they changed, so a
// press of a row keeps its click. The keyboard goes back to a row's press
// through ./keyboard, and to "Close" where that press went or is off.
import type { CarryOf } from "../shared/protocol-carry";
import type { Repository } from "../shared/protocol-repository";
import type { CarriedRow } from "../shared/protocol-settle";
import { answersWait, openAnswerRow } from "./answer-row";
import { openCarry } from "./carry";
import { keepKeyboard } from "./keyboard";
import type { DrawHold } from "./press";
import { byId, request, send } from "./shared";
import { tell } from "./sidebar";
import { ANSWER_OPENS, type AnswerableRow, askedIn, type AnswerTarget, rowName } from "./view/answer-row";
import { carryName, type CarryTarget } from "./view/carry";
import { CARRY_OPENS, MARKS_TAKEN, notTakenSays, offersSettle, settleDialog, type SettlePlanned, type SettleRowWords, takenSays } from "./view/settle";
import { type Asking, opened, repositoryOf } from "./dialog";

export const settleDialogElement = byId<HTMLDialogElement>("settle-dialog");
const SETTLE: Asking = { dialog: settleDialogElement, error: byId("settle-error"), button: byId<HTMLButtonElement>("settle-submit") };
// The repository the dialog is open on, the plan it shows, or null until the daemon answers, and the requests it waits on: a plan's and the commit's.
let settleRepository: number | undefined;
let settlePlan: SettlePlanned | null = null;
let planRequest: number | undefined;
let settleRequest: number | undefined;
// The marks that wait for their answers, by their requests, each with its repository, its row and the branch the plan named. One outlives a close of the dialog, as the daemon's commit does.
const marking = new Map<number, { repositoryId: number; directory: string; step: number; branch: string }>();
// The sentence of the carry, the mark or the answer made since the dialog opened, and the refusal of its last commit or mark or of a carry or an answer whose own dialog closed before its end, each empty where there is none.
let made = "";
let refused = "";
// The parts as they were last drawn, so a draw that changes none of them leaves the page's own.
let drawnParts = "";
// The row's press the keyboard goes back to once it is on, after the dialog it opened closed (`giveBack`).
let returns: string | null = null;
let hold: DrawHold;

/** Whether a mark or an answer to a row of the dialog's repository waits for its end. */
const marks = (): boolean => [...marking.values()].some(({ repositoryId }) => repositoryId === settleRepository) || answersWait(settleRepository);

/** A row by its kind and its block's number, as a press names it in the page. */
const rowKey = (row: CarriedRow): string => ("id" in row ? `${row.is} ${String(row.id)}` : row.is);

/** What a draw knows each press that opens another dialog by, which this one gives the keyboard back to once that dialog closed. */
const carryKey = ({ directory, decision, row }: { directory: string } & CarryOf): string => `carry ${directory} ${row === undefined ? String(decision) : rowKey(row)}`;
const answerKey = ({ directory, row }: Pick<AnswerTarget, "directory" | "row">): string => `answer ${directory} ${rowKey(row)}`;

/** A quiet press at a row's end, whose keyboard address and name to a screen reader say which row it acts on, since each row's press reads the same. */
function rowPress(directory: string, label: string, named: string, key: string, click: () => void): HTMLButtonElement {
  const press = Object.assign(document.createElement("button"), { type: "button", className: "quiet", textContent: label });
  press.dataset.directory = directory;
  press.dataset.keyboard = key;
  press.setAttribute("aria-label", `${label} ${named} of ${directory}`);
  press.addEventListener("click", click);
  return press;
}

/** The press that marks a step taken. */
function takePress(directory: string, step: number): HTMLButtonElement {
  const press = rowPress(directory, MARKS_TAKEN, `step ${String(step)}`, `take ${directory} ${String(step)}`, () => mark(directory, step));
  press.dataset.step = String(step);
  return press;
}

/** The press that opens the dialog of a row's answer in this one's place. */
function answerPress(directory: string, row: AnswerableRow): HTMLButtonElement {
  const press = rowPress(directory, ANSWER_OPENS, rowName(row), answerKey({ directory, row }), () => {
    const repositoryId = settleRepository;
    const plan = settlePlan;
    if (repositoryId === undefined || plan === null || "refusal" in plan) return;
    const target = { repositoryId, directory, row };
    if (askedIn(plan, target) === null) return;
    settleDialogElement.close();
    openAnswerRow(target, plan);
  });
  press.dataset.answers = rowKey(row);
  return press;
}

/** The press that opens the dialog of the carry of a decision or a row in this one's place. */
function carryPress(directory: string, carried: CarryOf): HTMLButtonElement {
  const press = rowPress(directory, CARRY_OPENS, carryName(carried), carryKey({ directory, ...carried }), () => {
    const repositoryId = settleRepository;
    if (repositoryId === undefined) return;
    settleDialogElement.close();
    openCarry({ repositoryId, directory, ...carried });
  });
  if (carried.row === undefined) press.dataset.decision = String(carried.decision);
  else press.dataset.carries = rowKey(carried.row);
  return press;
}

/** A row that keeps the directory: what it says, and at its end each press that ends it, the mark of a step, the answer and then the carry. */
function rowElement(directory: string, { says, carries, takes, answers }: SettleRowWords): HTMLElement {
  const why = Object.assign(document.createElement("span"), { className: "why", textContent: says });
  const presses = [...(takes === null ? [] : [takePress(directory, takes)]), ...(answers === null ? [] : [answerPress(directory, answers)]), ...(carries === null ? [] : [carryPress(directory, carries)])];
  if (presses.length === 0) return why;
  const [row, ends] = [document.createElement("div"), document.createElement("div")];
  row.className = "pressed";
  ends.className = "presses";
  ends.append(...presses);
  row.append(why, ends);
  return row;
}

/** A directory's path, and under it each row that keeps it, as one entry of a part. */
function entry(directory: string, rows: readonly SettleRowWords[]): HTMLLIElement {
  const item = document.createElement("li");
  item.append(Object.assign(document.createElement("span"), { className: "path", textContent: directory }), ...rows.map((row) => rowElement(directory, row)));
  return item;
}

/** Draws the parts of a plan, where they are not the ones the page holds. */
function showParts(parts: ReturnType<typeof settleDialog>["parts"]): void {
  const now = JSON.stringify(parts);
  if (now === drawnParts) return;
  drawnParts = now;
  const place = byId("settle-parts");
  place.hidden = parts === null;
  place.replaceChildren(
    ...(parts ?? []).map((part) => {
      const section = document.createElement("section");
      const caption = Object.assign(document.createElement("h3"), { className: "caption", textContent: part.caption });
      const list = document.createElement("ul");
      list.append(...part.directories.map(({ directory, rows }) => entry(directory, rows)));
      section.append(caption, ...(part.none === "" ? [list] : [Object.assign(document.createElement("p"), { className: "says", textContent: part.none })]));
      return section;
    }),
  );
}

/**
 * Draws the dialog of the settle from the plan the daemon answered with, in
 * the words of ./view/settle's `settleDialog`: the scope, the commit and its
 * branch, why the plan is blocked, the directories the commit removes and
 * keeps, the button, the carry, the mark or the answer made since the dialog
 * opened, and a refusal. No row's press is on while the end of a commit, of a
 * mark or of an answer to a row is awaited, and each but the carry of a
 * decision, whose own dialog says why it is blocked, is off while the
 * plan is blocked or read again too. A row's press that had the
 * keyboard has it again, and "Close" takes it where that press went or is off.
 * It closes the dialog where the window's lists no longer hold the repository,
 * or hold it with no records root.
 */
export function showSettle(): void {
  const repository = repositoryOf(settleRepository);
  if (!offersSettle(repository)) {
    if (settleDialogElement.open) settleDialogElement.close();
    return;
  }
  const words = settleDialog(repository, settlePlan, awaiting());
  const say = (id: string, text: string): void => {
    byId(id).textContent = text;
    byId(id).hidden = text === "";
  };
  byId("settle-head").textContent = words.head;
  byId("settle-scope").textContent = words.scope;
  say("settle-reading", words.reading);
  say("settle-commit", words.commit);
  say("settle-branch", words.branch);
  say("settle-blocked", words.blocked);
  say("settle-made", made);
  keepKeyboard(
    byId("settle-parts"),
    () => {
      showParts(words.parts);
      for (const press of document.querySelectorAll<HTMLButtonElement>("#settle-parts button")) press.disabled = press.dataset.decision === undefined ? !words.marks : settleRequest !== undefined || marks();
    },
    () => byId("settle-close"),
  );
  // Written only where it changes, so a draw does not have a screen reader read the refusal again.
  if (SETTLE.error.textContent !== refused) SETTLE.error.textContent = refused;
  SETTLE.button.textContent = words.submit.label;
  SETTLE.button.disabled = !words.submit.enabled;
  byId("settle-close").textContent = words.close;
  giveBack();
}

/** Asks the daemon the plan of the dialog's repository's settle. Until it answers, the button is off. */
function askSettlePlan(): void {
  const id = settleRepository;
  if (id === undefined) return;
  planRequest = request();
  send({ type: "planSettle", requestId: planRequest, id });
}

/** Takes the daemon's answer to the plan the dialog waits on, a plan or its refusal, which the dialog then shows. It answers whether the plan was the dialog's. */
export function takeSettlePlan(requestId: number, planned: SettlePlanned): boolean {
  if (requestId !== planRequest) return false;
  planRequest = undefined;
  if (!settleDialogElement.open) return true;
  settlePlan = planned;
  hold.draw(showSettle);
  return true;
}

/** Takes the daemon's answer to the commit the dialog sent: `done`, with `refusal` null, or the refusal, which stands above the dialog's foot. Either way the dialog stays open and reads the plan again. A closed dialog takes no refusal, also before the event of its close came, so the status line says it. It answers whether the dialog took the answer. */
export function takeSettled(requestId: number, refusal: string | null): boolean {
  if (requestId !== settleRequest) return false;
  settleRequest = undefined;
  if (!settleDialogElement.open) return refusal === null;
  refused = refusal ?? "";
  askSettlePlan();
  hold.draw(showSettle);
  return true;
}

/** Takes the daemon's answer to a mark this window sent: `done`, with `refusal` null, or the refusal. The dialog, where it is open on the mark's repository, says it and reads the plan again, and the status line says it otherwise. It answers whether the mark was this window's. */
export function takeMarked(requestId: number, refusal: string | null): boolean {
  const mark = marking.get(requestId);
  if (mark === undefined) return false;
  marking.delete(requestId);
  const { repositoryId, directory, step, branch } = mark;
  const here = settleDialogElement.open && settleRepository === repositoryId;
  const says = refusal === null ? takenSays(directory, step, branch) : here ? refusal : notTakenSays(directory, step, refusal);
  tellEnded(repositoryId, says, refusal === null);
  return true;
}

/** Opens the dialog of the settle on a repository that holds a records root, with the keyboard on the button that writes nothing, and asks the daemon for the plan. */
export function openSettle(repositoryId: number): void {
  if (!offersSettle(repositoryOf(repositoryId)) || !opened(SETTLE)) return;
  show(repositoryId, null, "");
}

/** Whether the dialog waits on the daemon: for a plan, or for the end of the commit, of a mark or of an answer to a row. */
const awaiting = (): boolean => planRequest !== undefined || settleRequest !== undefined || marks();

/** Shows the dialog, which was just opened on the repository, with a plan until the daemon answers a new one, and what a carry or an answer left to say. */
function show(repositoryId: number, plan: SettlePlanned | null, says: string): void {
  settleRepository = repositoryId;
  settlePlan = plan;
  settleRequest = undefined;
  returns = null;
  made = says;
  refused = "";
  askSettlePlan();
  showSettle();
  byId("settle-close").focus();
}

/** Opens the dialog again once the dialog of a carry or of an answer closed: after one that was made, with its sentence and the plan read anew, and otherwise on the plan the person left, with the keyboard on the row's press, while the plan is read again. Where the dialog cannot open, the status line says what was made. */
export function backToSettle(from: { carry: CarryTarget } | { answer: AnswerTarget }, ended: string | null): void {
  const plan = settlePlan;
  const { repositoryId } = "carry" in from ? from.carry : from.answer;
  if (!offersSettle(repositoryOf(repositoryId)) || !opened(SETTLE)) {
    if (ended !== null) tell(ended);
    return;
  }
  show(repositoryId, ended === null ? plan : null, ended ?? "");
  if (ended !== null) return;
  // A row's press can be off until the plan is read, so it takes the keyboard then, where nothing else did meanwhile.
  returns = "carry" in from ? carryKey(from.carry) : answerKey(from.answer);
  giveBack();
}

/** Gives the keyboard to the press of the row whose dialog closed, once that press is on and the keyboard still stands where the opening put it. */
function giveBack(): void {
  if (returns === null) return;
  const press = [...document.querySelectorAll<HTMLButtonElement>("#settle-parts button")].find(({ dataset }) => dataset.keyboard === returns);
  if (document.activeElement !== byId("settle-close")) returns = null;
  else if (press !== undefined && !press.disabled) {
    returns = null;
    press.focus();
  }
}

/** Says how a carry, a mark or an answer to a row of a repository ended, made or refused: here, where the dialog is open on that repository, with the plan read again, and in the status line otherwise. */
export function tellEnded(repositoryId: number, says: string, done: boolean): void {
  if (!settleDialogElement.open || settleRepository !== repositoryId) {
    tell(says);
    return;
  }
  if (done) made = says;
  else refused = says;
  askSettlePlan();
  hold.draw(showSettle);
}

/** Has the daemon mark a step of a kept directory taken, on the branch and at the commit of the plan the dialog shows, where the dialog offers it. */
function mark(directory: string, step: number): void {
  const repository = repositoryOf(settleRepository);
  const plan = settlePlan;
  if (!offersSettle(repository) || plan === null || "refusal" in plan || plan.branch === null || !settleDialog(repository, plan, awaiting()).marks) return;
  const requestId = request();
  marking.set(requestId, { repositoryId: repository.id, directory, step, branch: plan.branch });
  made = "";
  refused = "";
  send({ type: "endSettleRow", requestId, id: repository.id, directory, branch: plan.branch, commit: plan.commit, row: { is: "step", id: step } });
  showSettle();
}

/** Sends the commit of the plan the dialog shows, with its stamp, so the daemon removes what the person read and nothing else. */
function settle(): void {
  const repository = repositoryOf(settleRepository);
  const plan = settlePlan;
  if (!offersSettle(repository) || plan === null || "refusal" in plan || !settleDialog(repository, plan, awaiting()).submit.enabled) return;
  settleRequest = request();
  refused = "";
  send({ type: "settleRecords", requestId: settleRequest, id: repository.id, stamp: plan.stamp });
  showSettle();
}

/** Wires the buttons of the dialog of the settle, with the window's hold. */
export function initSettle(draws: DrawHold): void {
  hold = draws;
  byId("settle-close").addEventListener("click", () => settleDialogElement.close());
  settleDialogElement.addEventListener("close", () => {
    if (settleDialogElement.open) return;
    settleRepository = undefined;
    planRequest = undefined;
    settleRequest = undefined;
  });
  byId<HTMLFormElement>("settle-form").addEventListener("submit", (event) => {
    event.preventDefault();
    settle();
  });
}
