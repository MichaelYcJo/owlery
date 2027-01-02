// The restore of an archived work item, at the press of its menu's item or of
// the archived screen's main button: a work item whose folder stands comes
// back at the press, and one whose folder an archive removed opens the
// restore dialog first, which names the folder the worktree comes back to,
// what it puts back, a branch that moved or is gone, the hooks git runs, and
// the setup it runs.
// What the dialog says is ./view/restore's.
import type { RestorePlan } from "../shared/protocol-work-item";
import { draws } from "./draws";
import { byId, held, request, send } from "./shared";
import { type Asking, ask, opened, waiting } from "./dialog";
import { startSize } from "./stage";
import { restoreDialog, restoreRequest } from "./view/restore";

export const restoreDialogElement = byId<HTMLDialogElement>("restore-dialog");
const RESTORE: Asking = { dialog: restoreDialogElement, error: byId("restore-error"), button: byId<HTMLButtonElement>("restore-submit") };
// The work item the restore dialog is open on, the plan it draws, or null while it is read, and the read the dialog waits on.
let restoring: number | undefined;
let plan: RestorePlan | null = null;
let planAsked: number | undefined;

/** Restores an archived work item: one whose folder stands at once, a refusal said in the status line, and one whose folder an archive removed through the restore dialog, with the keyboard on the button that changes nothing. */
export function restore(workItemId: number): void {
  const workItem = held.archived.find((known) => known.id === workItemId);
  if ((workItem?.folderRemoved ?? null) === null) {
    send({ type: "restoreWorkItem", requestId: request(), id: workItemId });
    return;
  }
  if (!opened(RESTORE)) return;
  restoring = workItemId;
  readRestorePlan();
  byId("restore-cancel").focus();
}

/** Asks the daemon for the plan of the restore of the dialog's work item, which the dialog then draws. Until it answers, the dialog says it is read and its button is off. */
export function readRestorePlan(): void {
  const id = restoring;
  if (id === undefined) return;
  plan = null;
  planAsked = request();
  send({ type: "planRestore", requestId: planAsked, id });
  showRestore();
}

/**
 * Draws the restore dialog, from the plan the daemon answered with: the
 * work item, the folder the worktree comes back to, or in the lead's place
 * why the restore cannot run, what it puts back, a branch that moved or is
 * gone, the hooks git runs as it makes the folder, and the setup with its command last. It closes the dialog where the
 * window's archived list no longer holds the work item.
 */
export function showRestore(): void {
  const workItem = held.archived.find((known) => known.id === restoring);
  if (!workItem) {
    if (restoreDialogElement.open) restoreDialogElement.close();
    return;
  }
  const words = restoreDialog(plan);
  byId("restore-head").textContent = `Restore ${workItem.title}`;
  byId("restore-lead").textContent = words.lead;
  const folder = byId("restore-folder");
  folder.hidden = words.folder === null;
  folder.textContent = words.folder ?? "";
  const puts = byId("restore-puts");
  puts.hidden = words.puts === "";
  puts.textContent = words.puts;
  const moved = byId("restore-moved");
  moved.hidden = words.moved === null;
  moved.textContent = words.moved ?? "";
  const hooksSay = byId("restore-hooks-say");
  hooksSay.hidden = words.hooksSay === null;
  hooksSay.textContent = words.hooksSay ?? "";
  const hooks = byId("restore-hooks");
  hooks.hidden = words.hooks === null;
  hooks.textContent = words.hooks ?? "";
  const setupSays = byId("restore-setup-says");
  setupSays.hidden = words.setupSays === null;
  setupSays.textContent = words.setupSays ?? "";
  const setup = byId("restore-setup");
  setup.hidden = words.setupCommand === null;
  setup.textContent = words.setupCommand ?? "";
  RESTORE.button.disabled = !words.enabled || waiting(RESTORE);
}

/** Takes the daemon's answer to the dialog's read of a restore's plan, and draws it once no press is held (./draws), since it moves the dialog's buttons, and only where the dialog waits on that read still. It answers whether the read was the dialog's. */
export function takeRestorePlan(requestId: number, answer: RestorePlan): boolean {
  if (requestId !== planAsked) return false;
  draws.draw(() => {
    if (requestId !== planAsked) return;
    planAsked = undefined;
    plan = answer;
    if (restoreDialogElement.open) showRestore();
  });
  return true;
}

/** Takes the daemon's refusal of the dialog's read of a restore's plan: the dialog shows it, with its button off, once no press is held, as it draws the plan. It answers whether the read was the dialog's. */
export function takeRestorePlanRefused(requestId: number, refusal: string): boolean {
  if (requestId !== planAsked) return false;
  draws.draw(() => {
    if (requestId !== planAsked) return;
    planAsked = undefined;
    RESTORE.error.textContent = refusal;
  });
  return true;
}

/** Sends the restore the dialog holds: the stamp of the plan the person read, the setup's command it showed, and the size of the setup's pane. The daemon's `started` or `done` closes the dialog, and its refusal is shown in it. */
function restoreNamed(): void {
  const id = restoring;
  const read = plan;
  if (id === undefined || read === null) return;
  ask(RESTORE, (requestId) => ({ type: "restoreWorkItem", requestId, id, ...restoreRequest(read, startSize()) }));
}

/** Wires the restore dialog's buttons. */
export function initRestore(): void {
  byId("restore-cancel").addEventListener("click", () => restoreDialogElement.close());
  byId<HTMLFormElement>("restore-form").addEventListener("submit", (event) => {
    event.preventDefault();
    restoreNamed();
  });
}
