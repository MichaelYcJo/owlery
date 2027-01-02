// The dialogs that name what an act ends or loses before the person sends
// it: a repository's removal, with its two choices to delete from disk and
// the move of its folder to the Trash once the daemon removed it, a work
// item's archive with the dialog that offers to remove its folder, names
// what that removal keeps and leaves out, and names the sessions and the
// chain the archive ends, its delete with the dialog that names what would
// be lost, and the dialog that asks before the daemon ends, for a restart or
// for a complete quit, at a choice of the application menu, whose press
// hands each unsaved edit to the daemon before the end, and which offers the
// daemon's end by force once the daemon did not hear it. What each says is
// ./view/removal's.
import type { DaemonEnd } from "../shared/ipc";
import type { ArchivePlan, WorkItemLoss } from "../shared/protocol-work-item";
import { handedOverBeforeEnd } from "./file-edit";
import { byId, connected, held, request, send } from "./shared";
import { tell } from "./sidebar";
import { archivalOf, archiveAsks, archiveDialog, archiveRequest, daemonEnding, daemonSilent, daemonWaits, deleteChoice, deleteSays, deletionOf, keptFolderPlan, removalChoice, removalOf, runningSessions, silentBehindDialog, type Removal } from "./view/removal";
import { type Asking, repositoryOf, waiting, opened, ask, workItemName } from "./dialog";
import { WAITING_ACTS, dialogWait } from "./dialog-wait";
import { draws, frontDraws } from "./draws";
import { drawWhereChanged, namedRows, drawSessions, lossParts } from "./dialog-lists";

export const removeDialog = byId<HTMLDialogElement>("remove-dialog");
export const sessionsDialog = byId<HTMLDialogElement>("sessions-dialog");
export const deleteDialog = byId<HTMLDialogElement>("delete-dialog");
export const daemonDialog = byId<HTMLDialogElement>("daemon-dialog");
const deleteForce = byId<HTMLInputElement>("delete-force");
const removeDelete = byId<HTMLInputElement>("remove-delete");
const removeForce = byId<HTMLInputElement>("remove-force");
const removeTrash = byId<HTMLInputElement>("remove-trash");
const REMOVE: Asking = { dialog: removeDialog, error: byId("remove-error"), button: byId<HTMLButtonElement>("remove-submit"), waits: dialogWait(byId("remove-waits"), WAITING_ACTS.remove) };
const SESSIONS: Asking = { dialog: sessionsDialog, error: byId("sessions-error"), button: byId<HTMLButtonElement>("sessions-submit"), waits: dialogWait(byId("sessions-waits"), WAITING_ACTS.archive) };
const DELETE: Asking = { dialog: deleteDialog, error: byId("delete-error"), button: byId<HTMLButtonElement>("delete-submit"), waits: dialogWait(byId("delete-waits"), WAITING_ACTS.delete) };
// The dialog that asks before the daemon ends waits on the main process's answer, not on the daemon's: the main process is the one that stops the daemon.
const DAEMON: Asking = { dialog: daemonDialog, error: byId("daemon-error"), button: byId<HTMLButtonElement>("daemon-submit") };
// The repository the removal's dialog is open on.
let removing: number | undefined;
// What the removal's dialog names, which is what its request tells the daemon the person was told of.
let removal: Removal | undefined;
// The work item the dialog before an archive is open on, and the running sessions the dialog names, which is what its request tells the daemon the person was told of.
let archiving: number | undefined;
let archival: ReturnType<typeof archivalOf> | undefined;
// The read of an archive's plan that the menu's press or the dialog waits on, with its work item; the plan the dialog draws, or null while it is read; and the ignored folders whose "Keep" the person checked.
let archivePlanAsked: { requestId: number; id: number; byDialog: boolean } | undefined;
let archivePlan: ArchivePlan | null = null;
const archiveKept = new Set<string>();
const archiveRemove = byId<HTMLInputElement>("archive-remove");
const archiveKeep = byId<HTMLInputElement>("archive-keep");
// The losses the removal's dialog read, of the repository's work items, by each one's id, while its choice to delete them is taken, and the reads the daemon has not answered, each with its work item.
const removeLosses = new Map<number, WorkItemLoss>();
const removeLossAsked = new Map<number, number>();
// The removal whose answer moves the repository's folder to the Trash: its request, and the folder the dialog was open on.
let trashing: { requestId: number; folder: string } | undefined;
// The work item the delete dialog is open on, the loss the daemon answered with, or null until it answers, the read it waits on, and the running sessions the dialog names.
let deleting: number | undefined;
let deleteLoss: WorkItemLoss | null = null;
let deleteLossRequest: number | undefined;
let deletion: ReturnType<typeof archivalOf> | undefined;
// What the dialog that asks before the daemon ends is open for: a restart, or a complete quit.
let ending: DaemonEnd | undefined;
// The process of a daemon that did not hear the end the dialog asked for, which the dialog then offers to end by force.
let silent: number | undefined;
// How often the dialog was opened, so an answer to a press of an earlier opening changes nothing in a later one.
let openings = 0;

/**
 * Draws what the removal's dialog names, from the daemon's lists as they are
 * now: the repository, each work item it holds, each session that runs and
 * apart from them each that waits for the machine, and its two choices as
 * ./view/removal's `removalChoice` has them. Where the
 * choice to delete the work items is taken, it asks the daemon for the loss
 * of each work item it holds none of, and names each loss under its work
 * item; where it is not, it asks for the loss of each work item whose
 * folder an archive removed, whose store `removalChoice` names. It closes
 * the dialog where the daemon no longer keeps the repository.
 */
export function showRemove(): void {
  const repository = repositoryOf(removing);
  if (!repository) {
    if (removeDialog.open) removeDialog.close();
    return;
  }
  removal = removalOf(repository, held.workItems, held.archived, held.sessions, held.headless, held.paneKinds);
  byId("remove-head").textContent = `Remove ${repository.name} from Owlery`;
  const workItems = byId("remove-work-items");
  workItems.hidden = removal.workItems.length === 0;
  const listed = removal.workItems.map(({ title, archived }) => (archived ? `${title} (archived)` : title));
  const list = workItems.querySelector("ul");
  if (list) drawWhereChanged(list, listed, () => namedRows(listed));
  drawSessions("remove-sessions", removal.sessions);
  const deletes = removeDelete.checked && removal.workItems.length > 0;
  // Where the work items are not deleted, the loss of each whose folder an archive removed names the store that stays on disk.
  const folderRemoved = (id: number): boolean => (held.archived.find((workItem) => workItem.id === id)?.folderRemoved ?? null) !== null;
  for (const { id } of deletes ? removal.workItems : removal.workItems.filter((workItem) => folderRemoved(workItem.id))) {
    if (removeLosses.has(id) || [...removeLossAsked.values()].includes(id)) continue;
    const requestId = request();
    removeLossAsked.set(requestId, id);
    send({ type: "readLoss", requestId, id });
  }
  const losses = removal.workItems.map(({ id }) => removeLosses.get(id));
  // A choice that cannot be taken is not taken.
  if (!removalChoice(removal.workItems.length, deletes, false, losses, false).trashEnabled) removeTrash.checked = false;
  const choice = removalChoice(removal.workItems.length, deletes, removeTrash.checked, losses, removeForce.checked);
  byId("remove-says").textContent = choice.says;
  byId("remove-delete-label").hidden = !choice.deleteShown;
  byId("remove-force-label").hidden = !choice.forceShown;
  removeTrash.disabled = !choice.trashEnabled;
  REMOVE.button.disabled = !choice.enabled || waiting(REMOVE);
  const named = byId("remove-losses");
  named.hidden = !deletes;
  // Drawn from the choice to delete, which names no work item where it is not taken, and from each work item's id, title, loss and branch, with whether Owlery made the branch, so a check of "Force delete" or an `inbox` that changes none of them leaves the lists as they are.
  const drawn = (deletes ? removal.workItems : []).map(({ id, title }) => {
    const known = [...held.workItems, ...held.archived].find((workItem) => workItem.id === id);
    return { id, title, loss: removeLosses.get(id) ?? null, branch: known?.branch, ownsBranch: known?.ownsBranch, known };
  });
  drawWhereChanged(
    named,
    drawn.flatMap(({ id, title, loss, branch, ownsBranch }) => [id, title, loss, branch, ownsBranch]),
    () =>
      drawn.flatMap(({ title, loss, known }) => {
        const head = document.createElement("h3");
        head.className = "work-item";
        head.textContent = title;
        const says = document.createElement("p");
        says.className = "says";
        says.textContent = deleteSays(loss, known);
        return [head, says, ...(loss === null ? [] : lossParts(loss))];
      }),
  );
}

/** Forgets the losses the removal's dialog read, and its choice to force, so each is read and chosen anew. */
export function forgetRemoveLosses(): void {
  removeLosses.clear();
  removeLossAsked.clear();
  removeForce.checked = false;
}

/** Takes the daemon's answer to a read the removal's dialog asked for: a loss, which the dialog then names, or a refusal, which it shows. A read of a work item the dialog no longer names, such as one a removal deleted before it was refused, is dropped: its answer is "no work item", which would take the place of the removal's own refusal. The answer is taken once no press is held (./draws), since it moves the dialog's buttons, and the read stands as asked until then, so a removal pressed meanwhile carries the losses the person read. It answers whether the read was the dialog's. */
export function takeRemoveLoss(requestId: number, answered: { loss: WorkItemLoss } | { error: string }): boolean {
  if (!removeLossAsked.has(requestId)) return false;
  draws.draw(() => {
    const id = removeLossAsked.get(requestId);
    // A read the choice to delete asked for, which was taken back since, left the reads asked when it was (`forgetRemoveLosses`), so the answer of every read still asked is one the dialog shows.
    if (id === undefined) return;
    removeLossAsked.delete(requestId);
    if (!removeDialog.open || !removal?.workItems.some((workItem) => workItem.id === id)) return;
    if ("error" in answered) {
      REMOVE.error.textContent = answered.error;
      return;
    }
    removeLosses.set(id, answered.loss);
    showRemove();
  });
  return true;
}

/** Opens the dialog of a repository's removal, with the keyboard on the button that removes nothing. */
export function openRemove(repositoryId: number): void {
  if (!repositoryOf(repositoryId) || !opened(REMOVE)) return;
  removing = repositoryId;
  // Both choices are open at each opening, and no loss is held from the one before.
  removeDelete.checked = false;
  removeTrash.checked = false;
  forgetRemoveLosses();
  showRemove();
  byId("remove-cancel").focus();
}

/**
 * Sends the removal the dialog holds, with the work items and the running
 * sessions it named, so the daemon removes and ends what the person read
 * and nothing else. Where the choice to delete the work items is taken, it
 * carries the stamp of each loss the dialog named and whether the deletes
 * are forced. Where the Trash's choice is taken, the repository's folder is
 * moved there once the daemon answers that the repository is removed, and
 * not before.
 */
function remove(): void {
  const told = removal;
  const id = removing;
  const repository = repositoryOf(id);
  if (told === undefined || id === undefined || repository === undefined) return;
  const { folder, name } = repository;
  const workItems = told.workItems.map((workItem) => workItem.id);
  const chosen = removeDelete.checked && workItems.length > 0 ? { delete: deletionOf(workItems, removeLosses, removeForce.checked) } : {};
  const trash = removeTrash.checked && !removeTrash.disabled;
  ask(REMOVE, (requestId) => {
    trashing = trash ? { requestId, folder } : undefined;
    return { type: "removeRepository", requestId, id, workItems, running: told.running, ...chosen };
  }, name);
}

/** Takes the daemon's `done` of a request: where it answers the removal whose folder goes to the Trash, the folder goes there now. */
export function takeTrashed(message: { requestId: number; said?: string }): void {
  if (trashing?.requestId === message.requestId) {
    // The daemon no longer keeps the repository, so its folder goes to the Trash now, as the person chose. A failure is said in the status line, after what the daemon said git left.
    const { folder } = trashing;
    trashing = undefined;
    void window.owlery.trashFolder(folder).then((failure) => {
      if (failure !== null) tell(message.said === undefined ? failure : `${message.said} ${failure}`);
    });
  }
}

/** Takes the daemon's refusal of a request: where it refuses the removal whose folder would go to the Trash, no folder goes there. */
export function takeTrashRefused(message: { requestId: number }): void {
  if (trashing?.requestId === message.requestId) trashing = undefined;
}

/**
 * Draws the delete dialog, from the daemon's lists as they are now and from
 * the loss the daemon answered with: the work item, what ./view/removal's
 * `deleteSays` says of the loss, each thing the loss names, each session
 * that runs and apart from them each that waits for the machine, and the
 * two controls as `deleteChoice` has them. It closes the
 * dialog where the window's lists no longer hold the work item.
 */
export function showDelete(): void {
  const workItem = [...held.workItems, ...held.archived].find((known) => known.id === deleting);
  if (!workItem) {
    if (deleteDialog.open) deleteDialog.close();
    return;
  }
  deletion = archivalOf(workItem, held.sessions, held.headless, held.paneKinds);
  byId("delete-head").textContent = `Delete ${workItem.title}`;
  byId("delete-says").textContent = deleteSays(deleteLoss, workItem);
  // The loss is a new object at each read, so the lists are drawn anew at a read and are left as they are at an `inbox` or a check of "Force delete".
  const loss = deleteLoss;
  drawWhereChanged(byId("delete-loss"), [loss], () => (loss === null ? [] : lossParts(loss)));
  drawSessions("delete-sessions", deletion.sessions);
  const choice = deleteChoice(deleteLoss, deleteForce.checked);
  byId("delete-force-label").hidden = !choice.forceShown;
  DELETE.button.disabled = !choice.enabled || waiting(DELETE);
}

/** Asks the daemon what a delete of the dialog's work item would lose. Until it answers the dialog names no loss, its choice to force is not taken, and its button is off. */
export function readDeleteLoss(): void {
  const id = deleting;
  if (id === undefined) return;
  deleteLoss = null;
  deleteForce.checked = false;
  deleteLossRequest = request();
  send({ type: "readLoss", requestId: deleteLossRequest, id });
  showDelete();
}

/** Takes the daemon's answer to the read the delete dialog waits on: a loss, which the dialog then names, or a refusal, which it shows. The answer is taken once no press is held (./draws), since it moves the dialog's buttons, and only where the dialog waits on that read still. It answers whether the read was the dialog's. */
export function takeDeleteLoss(requestId: number, answered: { loss: WorkItemLoss } | { error: string }): boolean {
  if (requestId !== deleteLossRequest) return false;
  draws.draw(() => {
    if (requestId !== deleteLossRequest) return;
    deleteLossRequest = undefined;
    if (!deleteDialog.open) return;
    if ("error" in answered) {
      DELETE.error.textContent = answered.error;
      return;
    }
    deleteLoss = answered.loss;
    showDelete();
  });
  return true;
}

/** Opens the delete dialog of a work item, archived or not, with the keyboard on the button that deletes nothing, and asks the daemon what the delete would lose. */
export function openDelete(workItemId: number): void {
  if (![...held.workItems, ...held.archived].some((known) => known.id === workItemId) || !opened(DELETE)) return;
  deleting = workItemId;
  readDeleteLoss();
  byId("delete-cancel").focus();
}

/** Sends the delete the dialog holds, with the stamp of the loss it names, whether "Force delete" is checked, and the running sessions it named, so the daemon deletes what the person read and nothing else. */
function deleteNamed(): void {
  const told = deletion;
  const id = deleting;
  const loss = deleteLoss;
  if (told === undefined || id === undefined || loss === null) return;
  const force = deleteChoice(loss, deleteForce.checked).forceShown && deleteForce.checked;
  ask(DELETE, (requestId) => ({ type: "deleteWorkItem", requestId, id, stamp: loss.stamp, force, running: told.running }), workItemName(id));
}

/** A row of the ignored folders the archive dialog leaves out: the folder's path, its size, and its box "Keep", whose change keeps the folder or leaves it out again. */
function leftOutRow(path: string, size: string): HTMLLIElement {
  const item = document.createElement("li");
  item.title = path;
  const name = document.createElement("span");
  name.className = "path";
  name.textContent = path;
  const measured = document.createElement("span");
  measured.className = "size";
  measured.textContent = size;
  const label = document.createElement("label");
  label.className = "check";
  const box = document.createElement("input");
  box.type = "checkbox";
  box.dataset.path = path;
  box.addEventListener("change", () => {
    if (box.checked) archiveKept.add(path);
    else archiveKept.delete(path);
    showArchive();
  });
  label.append(box, "Keep");
  item.append(name, measured, label);
  return item;
}

/**
 * Draws the archive dialog, from the daemon's lists as they are now and from
 * the plan the daemon answered with: the work item, what the archive does
 * for the choice that holds, "Remove the folder" with what it keeps, the
 * ignored folders it leaves out and what it frees, or in its place why the
 * folder cannot be removed, "Keep the folder", and each of its sessions that
 * run, its running chain, and apart from them each session that waits for
 * the machine. It closes the dialog where the window's list no longer holds
 * the work item, and says a refusal the dialog showed in the status line,
 * as for an archive git cut after it removed part of the folder, which
 * archives the work item and refuses at once.
 */
export function showArchive(): void {
  const workItem = held.workItems.find((known) => known.id === archiving);
  if (!workItem) {
    if (sessionsDialog.open) {
      if (SESSIONS.error.textContent !== "") tell(SESSIONS.error.textContent ?? "");
      sessionsDialog.close();
    }
    return;
  }
  archival = archivalOf(workItem, held.sessions, held.headless, held.paneKinds);
  const words = archiveDialog(archivePlan, archiveRemove.checked, archiveKept, archival.sessions);
  // A folder that cannot be removed leaves "Keep the folder" chosen.
  if (archivePlan !== null && !words.removable) archiveKeep.checked = true;
  byId("sessions-head").textContent = `Archive ${workItem.title}`;
  byId("sessions-says").textContent = words.lead;
  byId("archive-choices").hidden = archivePlan === null;
  byId("archive-remove-label").hidden = !words.removable;
  byId("archive-removal").hidden = !words.removable;
  const why = byId("archive-unremovable");
  why.hidden = words.unremovable === null;
  why.textContent = words.unremovable ?? "";
  byId("archive-keeps").textContent = words.keeps;
  // The rows are drawn anew only where a folder or a size changed, so a check of "Keep" leaves the keyboard on its box.
  const list = byId("archive-left-out");
  drawWhereChanged(
    list,
    words.leftOut.flatMap(({ path, size }) => [path, size]),
    () => words.leftOut.map(({ path, size }) => leftOutRow(path, size)),
  );
  for (const box of list.querySelectorAll<HTMLInputElement>("input[type=checkbox]")) box.checked = archiveKept.has(box.dataset.path ?? "");
  const more = byId("archive-more");
  more.hidden = words.more === "";
  more.textContent = words.more;
  const frees = byId("archive-frees");
  frees.hidden = words.frees === "";
  frees.textContent = words.frees;
  drawSessions("sessions-list", words.sessions);
  SESSIONS.button.disabled = !words.enabled || waiting(SESSIONS);
}

/** Asks the daemon for the plan of an archive of the dialog's work item that removes its folder, which the dialog then draws. Until it answers the dialog names no choice and its button is off. A work item the window's list no longer holds, as one an archive cut after it removed part of the folder archived, is read for no plan: its dialog closes on the refusal it shows (`showArchive`). */
export function readArchivePlan(): void {
  const id = archiving;
  if (id === undefined || !held.workItems.some((known) => known.id === id)) {
    showArchive();
    return;
  }
  archivePlan = null;
  const requestId = request();
  archivePlanAsked = { requestId, id, byDialog: true };
  send({ type: "planArchive", requestId, id });
  showArchive();
}

/**
 * Archives a work item, at the press of its menu's item. The window asks the
 * daemon for the archive's plan first, which says whether git lists the
 * folder as a linked worktree. Where the plan's `archiveAsks` holds, the
 * archive dialog opens on it, with "Remove the folder" chosen and the
 * keyboard on the button that ends nothing. Otherwise the archive is sent at
 * once, with the folder kept: a restore undoes it.
 */
export function archive(workItemId: number): void {
  const workItem = held.workItems.find((known) => known.id === workItemId);
  if (!workItem) return;
  const requestId = request();
  archivePlanAsked = { requestId, id: workItemId, byDialog: false };
  tell(`Reading what an archive of ${workItem.title} keeps.`);
  send({ type: "planArchive", requestId, id: workItemId });
}

/** Takes the daemon's answer to a read of an archive's plan: a read the dialog asked for is drawn by it, and dropped where the person closed it meanwhile, and one the menu's press asked for opens the dialog on it or archives at once (`archive`). Either answer is taken once no press is held (./draws), where no later read of a plan was asked by then, and the menu's is judged against the lists as they are then. It answers whether the read was one of these. */
export function takeArchivePlan(requestId: number, plan: ArchivePlan): boolean {
  if (archivePlanAsked?.requestId !== requestId) return false;
  const { id, byDialog } = archivePlanAsked;
  if (!byDialog) {
    frontDraws.draw(() => {
      if (archivePlanAsked?.requestId !== requestId) return;
      archivePlanAsked = undefined;
      openArchive(id, plan);
    });
    return true;
  }
  draws.draw(() => {
    if (archivePlanAsked?.requestId !== requestId) return;
    archivePlanAsked = undefined;
    if (!sessionsDialog.open || archiving !== id) return;
    archivePlan = plan;
    showArchive();
  });
  return true;
}

/** Opens the archive dialog of a work item on its archive's plan, or sends the archive where nothing is to be asked. */
function openArchive(id: number, plan: ArchivePlan): void {
  tell("");
  const workItem = held.workItems.find((known) => known.id === id);
  if (!workItem) return;
  const told = archivalOf(workItem, held.sessions, held.headless, held.paneKinds);
  if (!archiveAsks(plan, told.sessions)) {
    send({ type: "archiveWorkItem", requestId: request(), id, ...archiveRequest(plan, false, archiveKept, told.running) });
    return;
  }
  if (!opened(SESSIONS)) return;
  archiving = id;
  archivePlan = plan;
  archiveKept.clear();
  archiveRemove.checked = true;
  showArchive();
  byId("sessions-cancel").focus();
}

/** Takes the daemon's refusal of a read of an archive's plan: a read the dialog asked for is shown in it, and dropped where the person closed it meanwhile, and one the menu's press asked for is said in the status line. Where the daemon, of an earlier build, does not know the read (`unknown`), the refusal is taken as a plan that keeps the folder (`view/removal.ts#keptFolderPlan`), so the archive runs as that daemon archives. The refusal is taken once no press is held (./draws), as the plan is. It answers whether the read was one of these. */
export function takeArchivePlanRefused(requestId: number, refusal: string, unknown: boolean): boolean {
  if (archivePlanAsked?.requestId !== requestId) return false;
  if (unknown) return takeArchivePlan(requestId, keptFolderPlan(refusal));
  draws.draw(() => {
    if (archivePlanAsked?.requestId !== requestId) return;
    const { byDialog } = archivePlanAsked;
    archivePlanAsked = undefined;
    if (!byDialog) tell(refusal);
    else if (sessionsDialog.open) SESSIONS.error.textContent = refusal;
  });
  return true;
}

/** Sends the archive the dialog holds: the sessions it named, those that run and those that wait for the machine, so the daemon ends the sessions the person read and no other; the removal of the folder, with the stamp of the plan the person read and the ignored folders they chose to keep, where "Remove the folder" is chosen; and that the person was told of the running chain, where the dialog named one. */
function archiveNamed(): void {
  const told = archival;
  const id = archiving;
  const plan = archivePlan;
  if (told === undefined || id === undefined || plan === null) return;
  ask(SESSIONS, (requestId) => ({ type: "archiveWorkItem", requestId, id, ...archiveRequest(plan, archiveRemove.checked, archiveKept, told.running) }), workItemName(id));
}

/** Draws the dialog that asks before the daemon ends, from the daemon's lists as they are now: its words for a restart or for a complete quit, or for a daemon that did not hear either, every session the window holds that runs, and apart from them every one that waits for the machine. The lists are hidden where none runs or waits. */
export function showDaemonEnding(): void {
  if (ending === undefined) return;
  const words = silent === undefined ? { ...daemonEnding(ending), loses: "" } : daemonSilent(ending, silent, connected());
  byId("daemon-head").textContent = words.head;
  byId("daemon-says").textContent = words.says;
  byId("daemon-loses").textContent = words.loses;
  byId("daemon-loses").hidden = words.loses === "";
  DAEMON.button.textContent = words.button;
  drawSessions("daemon-sessions", runningSessions(held.workItems, held.archived, held.sessions, held.headless, held.paneKinds));
}

/**
 * Opens the dialog that asks before the daemon ends, at a person's choice
 * of "Restart Daemon…" or "Quit Owlery Completely…" in the application
 * menu, with the keyboard on the button that ends nothing. It opens over no
 * other dialog and over no menu.
 */
function openDaemonEnding(chosen: DaemonEnd): void {
  if (!opened(DAEMON)) return;
  ending = chosen;
  silent = undefined;
  openings += 1;
  byId("daemon-waits").textContent = "";
  showDaemonEnding();
  byId("daemon-cancel").focus();
}

/**
 * Asks the main process to end the daemon, at the press of the dialog's
 * button, which stays off until the answer while the dialog says that Owlery
 * waits, once the daemon answered the
 * hand-over of each unsaved edit the page holds, or the wait for it passed
 * (./file-edit, `handedOverBeforeEnd`). A refusal is shown in the
 * dialog. After a restart the window reloads at once: the load finds no
 * daemon and starts the one of the running build. After a complete quit the
 * app quits, and the window with it.
 *
 * Where the daemon did not hear the end, the dialog says so and offers the end
 * by force, with the keyboard back on the button that ends nothing, and the
 * next press asks for that. It hands no edit over again: the daemon was sent
 * each at the first press. Where the person closed the dialog meanwhile, or
 * opened it again since, the status line says what came of the press, and
 * nothing is offered.
 */
function endDaemon(): void {
  const [then, by, opening] = [ending, silent, openings];
  if (then === undefined) return;
  DAEMON.error.textContent = "";
  DAEMON.button.disabled = true;
  byId("daemon-waits").textContent = daemonWaits(by !== undefined);
  void (by === undefined ? handedOverBeforeEnd() : Promise.resolve()).then(async () => {
    const answer = await window.owlery.endDaemon(then, by);
    if (answer === null) {
      if (then === "restart") window.location.reload();
      return;
    }
    if (opening !== openings || !daemonDialog.open) {
      tell(typeof answer === "string" ? answer : silentBehindDialog(then, answer.held));
      return;
    }
    byId("daemon-waits").textContent = "";
    if (typeof answer === "string") DAEMON.error.textContent = answer;
    else {
      silent = answer.held;
      showDaemonEnding();
      byId("daemon-cancel").focus();
    }
    DAEMON.button.disabled = false;
  });
}

/** Wires the buttons and the choices of the removal's dialog, the delete dialog and the dialog before an archive, and the dialog that asks before the daemon ends, which the application menu opens. */
export function initRemoval(): void {
  byId("remove-cancel").addEventListener("click", () => removeDialog.close());
  byId<HTMLFormElement>("remove-form").addEventListener("submit", (event) => {
    event.preventDefault();
    remove();
  });
  removeDelete.addEventListener("change", () => {
    // The losses are read when the choice is taken, and not kept once it is taken back.
    forgetRemoveLosses();
    showRemove();
  });
  removeForce.addEventListener("change", showRemove);
  removeTrash.addEventListener("change", showRemove);
  byId("delete-cancel").addEventListener("click", () => deleteDialog.close());
  deleteForce.addEventListener("change", showDelete);
  byId<HTMLFormElement>("delete-form").addEventListener("submit", (event) => {
    event.preventDefault();
    deleteNamed();
  });
  byId("sessions-cancel").addEventListener("click", () => sessionsDialog.close());
  archiveRemove.addEventListener("change", showArchive);
  archiveKeep.addEventListener("change", showArchive);
  byId<HTMLFormElement>("sessions-form").addEventListener("submit", (event) => {
    event.preventDefault();
    archiveNamed();
  });
  byId("daemon-cancel").addEventListener("click", () => daemonDialog.close());
  byId<HTMLFormElement>("daemon-form").addEventListener("submit", (event) => {
    event.preventDefault();
    endDaemon();
  });
  window.owlery.onDaemonMenu(openDaemonEnding);
}
