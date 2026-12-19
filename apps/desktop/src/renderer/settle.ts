// The dialog of a repository's settle (issue #139): the plan of the commit
// that removes each work item's directory Owlery's settle reader does not
// keep, which it asks the daemon for at each opening, and the commit it
// sends with the stamp of the plan it shows. The dialog stays open after the
// commit's answer and reads the plan again. What it says is
// ./view/settle's `settleDialog`.
import type { Repository } from "../shared/protocol-repository";
import { byId, request, send } from "./shared";
import { settleDialog, type SettlePlanned } from "./view/settle";
import { recordsOf } from "./view/repository";
import { type Asking, opened, repositoryOf } from "./dialog";

export const settleDialogElement = byId<HTMLDialogElement>("settle-dialog");
const SETTLE: Asking = { dialog: settleDialogElement, error: byId("settle-error"), button: byId<HTMLButtonElement>("settle-submit") };
// The repository the dialog is open on, the plan it shows, or null until the daemon answers, and the requests it waits on: a plan's and the commit's.
let settleRepository: number | undefined;
let settlePlan: SettlePlanned | null = null;
let planRequest: number | undefined;
let settleRequest: number | undefined;

/** Whether the dialog may offer the settle of a repository: one whose daemon sends a records root. */
function settles(repository: Repository | undefined): repository is Repository {
  return repository !== undefined && recordsOf(repository)?.root != null;
}

/** A directory's path, and under it each row that keeps it, as one entry of a part. */
function entry(directory: string, rows: readonly string[]): HTMLLIElement {
  const item = document.createElement("li");
  item.append(Object.assign(document.createElement("span"), { className: "path", textContent: directory }), ...rows.map((row) => Object.assign(document.createElement("span"), { className: "why", textContent: row })));
  return item;
}

/**
 * Draws the dialog of the settle from the plan the daemon answered with, in
 * the words of ./view/settle's `settleDialog`: the scope, the commit and its
 * branch, why the plan is blocked, the directories the commit removes and
 * keeps, and the button. It closes the dialog where the window's lists no
 * longer hold the repository, or hold it with no records root.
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
  byId("settle-parts").hidden = words.parts === null;
  byId("settle-parts").replaceChildren(
    ...(words.parts ?? []).map((part) => {
      const section = document.createElement("section");
      const caption = Object.assign(document.createElement("h3"), { className: "caption", textContent: part.caption });
      const list = document.createElement("ul");
      list.append(...part.directories.map(({ directory, rows }) => entry(directory, rows)));
      section.append(caption, ...(part.none === "" ? [list] : [Object.assign(document.createElement("p"), { className: "says", textContent: part.none })]));
      return section;
    }),
  );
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
  showSettle();
  return true;
}

/** Takes the daemon's answer to the commit the dialog sent: `done`, with `refusal` null, or the refusal, which stands above the dialog's foot. Either way the dialog stays open and reads the plan again. It answers whether the commit was the dialog's. */
export function takeSettled(requestId: number, refusal: string | null): boolean {
  if (requestId !== settleRequest) return false;
  settleRequest = undefined;
  if (!settleDialogElement.open) return true;
  SETTLE.error.textContent = refusal ?? "";
  askSettlePlan();
  showSettle();
  return true;
}

/** Opens the dialog of the settle on a repository that holds a records root, with the keyboard on the button that writes nothing, and asks the daemon for the plan. */
export function openSettle(repositoryId: number): void {
  if (!settles(repositoryOf(repositoryId)) || !opened(SETTLE)) return;
  settleRepository = repositoryId;
  settlePlan = null;
  settleRequest = undefined;
  askSettlePlan();
  showSettle();
  byId("settle-close").focus();
}

/** Sends the commit of the plan the dialog shows, with its stamp, so the daemon removes what the person read and nothing else. */
function settle(): void {
  const repository = repositoryOf(settleRepository);
  const plan = settlePlan;
  if (!settles(repository) || plan === null || "refusal" in plan || !settleDialog(repository, plan, planRequest !== undefined || settleRequest !== undefined).submit.enabled) return;
  settleRequest = request();
  SETTLE.error.textContent = "";
  send({ type: "settleRecords", requestId: settleRequest, id: repository.id, stamp: plan.stamp });
  showSettle();
}

/** Wires the buttons of the dialog of the settle. */
export function initSettle(): void {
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
