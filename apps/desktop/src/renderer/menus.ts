// The menus of a work item and of a repository: their opening on a line or
// a row, and what the press of each item does. The root reads the menu's key and opens them through this module,
// and puts in front the screen of a repository's archived work items that
// an item asks for. How a menu is drawn is ./menu, and what each menu holds
// is ./view/menus.
import { openMenu } from "./menu";
import { held, request, send } from "./shared";
import { tell } from "./sidebar";
import { offersAccounts } from "./view/accounts";
import { repositoryMenu, workItemMenu, type MenuAction } from "./view/menus";
import { repositoryOf } from "./dialog";
import { openRename, openRoute, openAccount } from "./work-item-dialogs";
import { openSettings, openIcon, openGroup } from "./repository-dialogs";
import { openRecords } from "./records";
import { openAdoptions } from "./adoptions";
import { openRelease } from "./release-dialog";
import { openSettle } from "./settle";
import { openRemove, archive, openDelete } from "./removal";
import { restore } from "./restore";
import { copyLedger } from "./ledger-export";

/** Puts the screen of a repository's archived work items in front, as the root does it (`initMenus`). */
let openArchived: (repositoryId: number) => void;

/** A button of a repository's row in the sidebar, as it is drawn now: the one that folds it, its "+" or its "…". */
export function rowButton(repositoryId: number, selector: ".fold" | ".repository-add" | ".repository-menu"): HTMLElement | null {
  return document.querySelector<HTMLElement>(`#repositories section[data-repository="${repositoryId}"] ${selector}`);
}

/** The repository's row an element is inside, where it is inside one: the repository's id, and which of the row's buttons the element is. */
export function rowOf(element: Element | null): { repositoryId: number; button: ".fold" | ".repository-add" | ".repository-menu" } | null {
  const row = element?.closest<HTMLElement>(".repository-row");
  const id = row?.parentElement?.dataset.repository;
  if (!row || id === undefined) return null;
  const button = element?.closest(".repository-add") ? ".repository-add" : element?.closest(".repository-menu") ? ".repository-menu" : ".fold";
  return { repositoryId: Number(id), button };
}

/** The line of a work item under an element, where one is drawn there: in the sidebar's repositories, or in a list. */
function lineIn(within: Element, workItemId: number): HTMLElement | null {
  return within.querySelector<HTMLElement>(`button[data-work-item="${workItemId}"]`);
}

/** The line of the sidebar or of a list that an element is, or is inside. A line of the summary screen is none: it has no menu. */
export function lineOf(element: Element | null): { line: HTMLElement; within: Element; workItemId: number } | null {
  const line = element?.closest<HTMLElement>("button[data-work-item]") ?? null;
  const within = line?.closest("#repositories, .lines") ?? null;
  return line && within ? { line, within, workItemId: Number(line.dataset.workItem) } : null;
}

/** Does what the press of a menu's item says. An opening that fails is said in the status line. */
function pressMenu(action: MenuAction): void {
  switch (action.do) {
    case "rename":
      openRename(action.id);
      return;
    case "route":
      openRoute(action.id);
      return;
    case "account":
      openAccount(action.id);
      return;
    case "open":
      void window.owlery.openFolder(action.folder, action.app).then((failure) => {
        if (failure !== null) tell(failure);
      });
      return;
    case "copy":
      void window.owlery.copyText(action.text);
      return;
    case "link":
      // The main process opens an `http` or `https` address alone, and none in an app started in the background.
      void window.owlery.openLink(action.url);
      return;
    case "set":
      send({ type: "setWorkItem", requestId: request(), id: action.id, pinned: action.pinned, muted: action.muted, groupId: action.groupId });
      return;
    case "settings":
      openSettings(action.id);
      return;
    case "icon":
      openIcon(action.id);
      return;
    case "records":
      openRecords(action.id);
      return;
    case "adoptions":
      openAdoptions(action.id);
      return;
    case "release":
      openRelease(action.id);
      return;
    case "settle":
      openSettle(action.id);
      return;
    case "hide":
      send({ type: "setRepository", requestId: request(), id: action.id, hidden: true });
      return;
    case "remove":
      openRemove(action.id);
      return;
    case "archive":
      archive(action.id);
      return;
    case "delete":
      openDelete(action.id);
      return;
    case "restore":
      restore(action.id);
      return;
    case "archived":
      openArchived(action.id);
      return;
    case "ledger": {
      const repository = repositoryOf(action.id);
      if (repository) copyLedger(repository.id, repository.name);
      return;
    }
    case "group":
      openGroup(action.id);
      return;
  }
}

/** Opens a repository's menu with its corner at `at`. The keyboard returns to the button of the repository's row it was on, as `back` finds it once the sidebar drew the row anew. */
export function openRepositoryMenu(repositoryId: number, at: { x: number; y: number }, back: () => HTMLElement | null): void {
  const repository = repositoryOf(repositoryId);
  if (!repository) return;
  openMenu(`Menu of ${repository.name}`, repositoryMenu(repository, held.apps), at, pressMenu, back);
}

/** Opens a work item's menu with its corner at `at`: the menu of an archived work item for a line of the archived screen. The keyboard returns to the work item's line under `within`, though the line was drawn anew meanwhile. */
export function openWorkItemMenu(workItemId: number, at: { x: number; y: number }, within: Element): void {
  const workItem = [...held.workItems, ...held.archived].find((known) => known.id === workItemId);
  if (!workItem) return;
  openMenu(`Menu of ${workItem.title}`, workItemMenu(workItem, held.apps, repositoryOf(workItem.repoId)?.groups ?? [], offersAccounts(held.accounts)), at, pressMenu, () => lineIn(within, workItemId));
}

/** Opens the menu of a work item's line, or of a repository's row, at a press of the right button on it, and at a press with the Control key, which raises the same event. */
function onContextMenu(event: MouseEvent): void {
  const target = event.target instanceof Element ? event.target : null;
  const at = { x: event.clientX, y: event.clientY };
  const on = lineOf(target);
  if (on) {
    event.preventDefault();
    openWorkItemMenu(on.workItemId, at, on.within);
    return;
  }
  const row = rowOf(target);
  if (!row) return;
  event.preventDefault();
  openRepositoryMenu(row.repositoryId, at, () => rowButton(row.repositoryId, row.button));
}

/** Wires the opening of a menu at a press of the right button, and takes the root's opening of a repository's archived work items, which the menu's item `archived` asks for. */
export function initMenus(opens: (repositoryId: number) => void): void {
  openArchived = opens;
  document.addEventListener("contextmenu", onContextMenu);
}
