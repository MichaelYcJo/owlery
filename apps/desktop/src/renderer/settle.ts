// The dialog of a repository's settle (issue #139): the plan of the commit
// that removes each work item's directory Owlery's settle reader does not
// keep, which it asks the daemon for at each opening, and the commit it
// sends with the stamp of the plan it shows. The dialog stays open after the
// commit's answer and reads the plan again. A row that a reversed decision
// gives holds the press "Carry to an issue…", which opens the dialog of the
// carry (./carry) in this one's place, and this one opens again once that one
// closes. What it says is ./view/settle's `settleDialog`.
//
// Every draw a daemon's answer asks for goes through the window's hold
// (./press), and a draw replaces the parts only where they changed, so a
// press of a row keeps its click. The keyboard goes back to a row's press
// through ./keyboard, and to "Close" where that press went or is off.
import type { Repository } from "../shared/protocol-repository";
import { openCarry } from "./carry";
import { keepKeyboard } from "./keyboard";
import type { DrawHold } from "./press";
import { byId, request, send } from "./shared";
import { tell } from "./sidebar";
import type { CarryTarget } from "./view/carry";
import { CARRY_OPENS, settleDialog, type SettlePlanned, type SettleRowWords } from "./view/settle";
import { recordsOf } from "./view/repository";
import { type Asking, opened, repositoryOf } from "./dialog";

export const settleDialogElement = byId<HTMLDialogElement>("settle-dialog");
const SETTLE: Asking = { dialog: settleDialogElement, error: byId("settle-error"), button: byId<HTMLButtonElement>("settle-submit") };
// The repository the dialog is open on, the plan it shows, or null until the daemon answers, and the requests it waits on: a plan's and the commit's.
let settleRepository: number | undefined;
let settlePlan: SettlePlanned | null = null;
let planRequest: number | undefined;
let settleRequest: number | undefined;
// The sentence of the carry made since the dialog opened, and the refusal of its last commit or of a carry whose own dialog closed before its answer, each empty where there is none.
let carried = "";
let refused = "";
// The parts as they were last drawn, so a draw that changes none of them leaves the page's own.
let drawnParts = "";
let hold: DrawHold;

/** Whether the dialog may offer the settle of a repository: one whose daemon sends a records root. */
function settles(repository: Repository | undefined): repository is Repository {
  return repository !== undefined && recordsOf(repository)?.root != null;
}

/** The press of a row, by its directory and its decision, as the page holds it. */
function carryPress(directory: string, decision: number): HTMLButtonElement | undefined {
  return [...document.querySelectorAll<HTMLButtonElement>("#settle-parts button")].find((button) => button.dataset.directory === directory && button.dataset.decision === String(decision));
}

/** A row that keeps the directory: what it says, and at its end the press that opens the dialog of the carry in this one's place, where the row holds one. */
function rowElement(directory: string, { says, carries }: SettleRowWords): HTMLElement {
  const why = Object.assign(document.createElement("span"), { className: "why", textContent: says });
  if (carries === null) return why;
  const press = Object.assign(document.createElement("button"), { type: "button", className: "quiet", textContent: CARRY_OPENS });
  press.dataset.directory = directory;
  press.dataset.decision = String(carries);
  press.dataset.keyboard = `carry ${directory} ${String(carries)}`;
  // Each row's press reads the same, so a screen reader hears which decision it carries.
  press.setAttribute("aria-label", `${CARRY_OPENS} decision ${String(carries)} of ${directory}`);
  press.addEventListener("click", () => {
    const repositoryId = settleRepository;
    if (repositoryId === undefined) return;
    settleDialogElement.close();
    openCarry({ repositoryId, directory, decision: carries });
  });
  const row = Object.assign(document.createElement("div"), { className: "carries" });
  row.append(why, press);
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
 * keeps, the button, the carry made since the dialog opened, and a refusal.
 * No row's press is on while the commit's answer is awaited, which the dialog
 * has to stay open for. A row's press that had the keyboard has it again,
 * and "Close" takes it where that press went or is off. It closes the dialog
 * where the window's lists no longer hold the repository, or hold it with no
 * records root.
 */
export function showSettle(): void {
  const repository = repositoryOf(settleRepository);
  if (!settles(repository)) {
    if (settleDialogElement.open) settleDialogElement.close();
    return;
  }
  const words = settleDialog(repository, settlePlan, planRequest !== undefined || settleRequest !== undefined);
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
  say("settle-carried", carried);
  keepKeyboard(
    byId("settle-parts"),
    () => {
      showParts(words.parts);
      for (const press of document.querySelectorAll<HTMLButtonElement>("#settle-parts button")) press.disabled = settleRequest !== undefined;
    },
    () => byId("settle-close"),
  );
  // Written only where it changes, so a draw does not have a screen reader read the refusal again.
  if (SETTLE.error.textContent !== refused) SETTLE.error.textContent = refused;
  SETTLE.button.textContent = words.submit.label;
  SETTLE.button.disabled = !words.submit.enabled;
  byId("settle-close").textContent = words.close;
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

/** Takes the daemon's answer to the commit the dialog sent: `done`, with `refusal` null, or the refusal, which stands above the dialog's foot. Either way the dialog stays open and reads the plan again. It answers whether the commit was the dialog's. */
export function takeSettled(requestId: number, refusal: string | null): boolean {
  if (requestId !== settleRequest) return false;
  settleRequest = undefined;
  if (!settleDialogElement.open) return true;
  refused = refusal ?? "";
  askSettlePlan();
  hold.draw(showSettle);
  return true;
}

/** Opens the dialog of the settle on a repository that holds a records root, with the keyboard on the button that writes nothing, and asks the daemon for the plan. */
export function openSettle(repositoryId: number): void {
  if (!settles(repositoryOf(repositoryId)) || !opened(SETTLE)) return;
  show(repositoryId, null, "");
}

/** Shows the dialog, which was just opened on the repository, with a plan until the daemon answers a new one, and what a carry left to say. */
function show(repositoryId: number, plan: SettlePlanned | null, says: string): void {
  settleRepository = repositoryId;
  settlePlan = plan;
  settleRequest = undefined;
  carried = says;
  refused = "";
  askSettlePlan();
  showSettle();
  byId("settle-close").focus();
}

/** Opens the dialog again once the dialog of a carry closed: after a carry that was made, with its sentence and the plan read anew, and otherwise on the plan the person left, with the keyboard on the row's press, while the plan is read again. Where the dialog cannot open, the status line says the carry. */
export function backToSettle(target: CarryTarget, made: string | null): void {
  const plan = settlePlan;
  if (!settles(repositoryOf(target.repositoryId)) || !opened(SETTLE)) {
    if (made !== null) tell(made);
    return;
  }
  show(target.repositoryId, made === null ? plan : null, made ?? "");
  if (made === null) carryPress(target.directory, target.decision)?.focus();
}

/** Says how a carry ended whose own dialog closed before its answer: here, where the dialog is open on its repository, with the plan read again, and in the status line otherwise. */
export function tellCarry(target: CarryTarget, says: string, made: boolean): void {
  if (!settleDialogElement.open || settleRepository !== target.repositoryId) {
    tell(says);
    return;
  }
  if (made) carried = says;
  else refused = says;
  askSettlePlan();
  hold.draw(showSettle);
}

/** Sends the commit of the plan the dialog shows, with its stamp, so the daemon removes what the person read and nothing else. */
function settle(): void {
  const repository = repositoryOf(settleRepository);
  const plan = settlePlan;
  if (!settles(repository) || plan === null || "refusal" in plan || !settleDialog(repository, plan, planRequest !== undefined || settleRequest !== undefined).submit.enabled) return;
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
