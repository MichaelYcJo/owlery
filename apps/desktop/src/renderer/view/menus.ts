// The menus, apart from the page that draws them: the key that opens a menu
// and what it opens one for, a menu's entries and what their presses do,
// where a submenu stands, and a work item's menu and a repository's. Like
// every module of this folder, it draws nothing.
import type { InstalledApp } from "../../shared/ipc";
import type { Group, Repository } from "../../shared/protocol-repository";
import type { TabColour } from "../../shared/protocol-sessions";
import type { WorkItem } from "../../shared/protocol-work-item";
import { recordsOf } from "./repository";
import { issueMark } from "./work-item";

/**
 * Whether a key opens a menu: M alone, read by its place on the keyboard, or
 * F10 with the Shift key. On macOS no key raises the event a press of the
 * right button raises, so the window reads the key itself. `modified` says
 * that the Command, the Control or the Option key is held. The key is not
 * read in a field, a terminal's among them, while a dialog is open or while
 * a menu is open.
 */
export function menuKey(key: { code: string; shift: boolean; modified: boolean }, where: { dialogOpen: boolean; menuOpen: boolean; inField: boolean }): boolean {
  if (where.dialogOpen || where.menuOpen || where.inField || key.modified) return false;
  return key.shift ? key.code === "F10" : key.code === "KeyM";
}

/**
 * What the menu's key opens a menu for: the work item of the line the
 * keyboard is on, or the repository of the row it is on, and where it is on
 * neither, the work item of the `selected` line of the list in front.
 * Nothing where no list is in front or the list has no line.
 */
export function menuTarget(on: { workItem?: number; repository?: number }, selected: number | undefined): { workItem: number } | { repository: number } | null {
  if (on.workItem !== undefined) return { workItem: on.workItem };
  if (on.repository !== undefined) return { repository: on.repository };
  return selected === undefined ? null : { workItem: selected };
}

/**
 * What the press of a menu's item does. On a work item's menu: opens the
 * rename dialog, sets the work item's pin, its mute or the group it stands
 * in, where `groupId` null is none, archives it, opens
 * the dialog of its delete, opens the issue it was picked from on GitHub
 * (`link`), or, on an archived one's, restores it. On a
 * repository's: opens its settings, its
 * icon's dialog or its removal's, opens the dialog "Open a release"
 * (`release`), opens the dialog of its settle (`settle`), hides it, opens the screen of its archived
 * work items, puts its ledger on the clipboard as one Markdown document
 * (`ledger`), or, for `group`, opens the dialog of a new group. On both:
 * writes a text to the clipboard, or, from an item of the "Open in" submenu,
 * opens a folder in Finder, where `app` is null, or in an installed app.
 * On a pane's tab's menu: opens the dialog that renames the pane `id`, sets
 * its tab's colour, where `colour` null takes the colour off, or closes the
 * panes `ids` names, in the tabs' order, after one dialog where the session
 * of any of them is working. On "More tabs"' menu: puts the pane `id` in
 * front.
 */
export type MenuAction =
  | { do: "rename" | "route" | "account" | "archive" | "restore" | "delete"; id: number }
  | { do: "open"; folder: string; app: string | null }
  | { do: "link"; url: string }
  | { do: "copy"; text: string }
  | { do: "set"; id: number; pinned?: boolean; muted?: boolean; groupId?: number | null }
  | { do: "settings" | "icon" | "records" | "adoptions" | "release" | "settle" | "archived" | "ledger" | "group" | "hide" | "remove"; id: number }
  | { do: "pane"; accountId: number | null }
  | { do: "closePanes"; ids: number[] }
  | { do: "renamePane" | "frontPane"; id: number }
  | { do: "colourPane"; id: number; colour: TabColour | null };

/** One item of a menu or of a submenu, which a press acts on: its words, the sentence a pointer over it is told, what its press does, and whether a rule stands above it, where another part of the menu begins. */
export interface MenuItem {
  label: string;
  /** What a press does, in other words than the label's. */
  description: string;
  action: MenuAction;
  divides: boolean;
}

/** An entry of a menu that opens a submenu beside it and does nothing else: its words, the sentence a pointer over it is told, the items of its submenu, and whether a rule stands above it. An item of a submenu opens no submenu, so a menu has one level under it. */
export interface Submenu {
  label: string;
  /** What the submenu lists, in other words than the label's. */
  description: string;
  opens: readonly MenuItem[];
  divides: boolean;
}

/** One item of a row of a menu, which a press acts on: its words, which a screen reader is told in place of a label it draws, the sentence a pointer over it is told, what its press does, the colour of the mark it draws, or null for the mark of no colour, and whether it is the one of the row that holds. */
export interface MenuRowItem {
  label: string;
  /** What a press does, opening with the item's words, since the item draws a mark and no words. */
  description: string;
  action: MenuAction;
  colour: TabColour | null;
  checked: boolean;
}

/** An entry of a menu that stands as a row of items, one of which holds, in place of one item: the row's words, which a screen reader is told, the sentence a pointer over the row is told, its items, and whether a rule stands above it. The arrow keys reach its items as they reach every other item of the menu. */
export interface MenuRow {
  label: string;
  /** What the row's items choose, in other words than the label's. */
  description: string;
  row: readonly MenuRowItem[];
  divides: boolean;
}

/** One entry of a menu: an item a press acts on, one that opens a submenu, or a row of items. */
export type MenuEntry = MenuItem | Submenu | MenuRow;

/**
 * Where a submenu stands, as the left and top of its box: its left edge at
 * the right edge of the `menu` that opens it, and its top edge at `top`, the
 * top edge of the item it opens from. Where its right edge would pass the
 * window's, `within`, its right edge stands at the menu's left edge. Where
 * neither side has room for its `size`, it is moved inside the window and
 * covers part of the menu. Where its bottom edge would pass the window's, it
 * is moved up, and never above the window's top or left of its left edge.
 */
export function submenuPlace(menu: { left: number; right: number }, top: number, size: { width: number; height: number }, within: { width: number; height: number }): { left: number; top: number } {
  const beside = menu.right + size.width <= within.width ? menu.right : menu.left - size.width >= 0 ? menu.left - size.width : Math.min(menu.right, within.width - size.width);
  return { left: Math.max(0, beside), top: Math.max(0, Math.min(top, within.height - size.height)) };
}

/** The "Open in" entry of a menu, with `whose` naming the folder in its descriptions. Its submenu lists Finder, then each of `apps` in the order they arrive, which is the editors before the terminals. Where no app is installed, or the main process has not answered yet, the submenu holds Finder alone. */
function openEntries(folder: string, whose: string, apps: readonly InstalledApp[]): Submenu {
  return {
    label: "Open in",
    description: `Choose where ${whose} folder opens: Finder, or an editor or a terminal installed on this Mac.`,
    opens: [
      { label: "Finder", description: `Show ${whose} folder in a Finder window.`, action: { do: "open", folder, app: null }, divides: false },
      ...apps.map(({ name, kind }) => ({ label: name, description: `Start ${name}, ${kind === "editor" ? "an editor" : "a terminal"}, on ${whose} folder.`, action: { do: "open" as const, folder, app: name }, divides: false })),
    ],
    divides: true,
  };
}

/**
 * A work item's menu, in its order: Rename; "Route…", which opens the
 * dialog that changes the work item's route and where its run ends; "Open in", whose submenu lists
 * Finder and each installed editor and terminal; "Open issue #<number> on
 * GitHub", where the work item was picked from an issue; Copy path, and Copy
 * branch name where the work item has a branch; "Account…", after "Route…", where `accounts` says the window offers a
 * choice of account (`offersAccounts`); Pin or Unpin, and Mute notifications or Unmute notifications; "Move
 * to" for each of `groups`, the groups of its repository, but the one it
 * stands in, and "Move out of" that one; Archive and Delete. The menu of an
 * archived work item holds Restore, "Open in", the issue's item, the two copies and Delete,
 * and leaves out "Open in" and Copy path where an archive removed its folder (`WorkItem.folderRemoved`).
 * The folder that is opened and copied is the work item's worktree.
 */
export function workItemMenu(workItem: WorkItem, apps: readonly InstalledApp[], groups: readonly Group[], accounts = false): MenuEntry[] {
  const { id, worktree: folder } = workItem;
  const mark = issueMark(workItem);
  const removed = workItem.archivedAt !== null && (workItem.folderRemoved ?? null) !== null;
  const open: MenuEntry[] = [...(removed ? [] : [openEntries(folder, "the work item's", apps)]), ...(mark === null ? [] : [{ label: mark.says, description: `Open ${mark.url} in the browser.`, action: { do: "link" as const, url: mark.url }, divides: removed }])];
  const { branch } = workItem;
  const copies: MenuItem[] = [
    ...(removed ? [] : [{ label: "Copy path", description: "Put the worktree folder's whole path on the clipboard.", action: { do: "copy" as const, text: folder }, divides: true }]),
    ...(branch === null ? [] : [{ label: "Copy branch name", description: `Put ${branch} on the clipboard.`, action: { do: "copy" as const, text: branch }, divides: removed }]),
  ];
  // A delete removes the branch only where Owlery made it, which a daemon of an earlier build, sending no `ownsBranch`, did for every work item. A work item with no branch has none Owlery made.
  const removes = workItem.ownsBranch !== false ? "Remove the work item's worktree and its local branch from disk" : "Remove the work item's worktree from disk";
  const remove = (divides: boolean): MenuItem => ({ label: "Delete", description: `${removes}, after a dialog names what would be lost. Nothing on a remote is removed.`, action: { do: "delete", id }, divides });
  // A rename makes the branch of a work item with no branch yet, and renames only a branch Owlery made (../../shared/protocol, `renameWorkItem`).
  const renames = branch === null ? "Give the work item another name, and make its branch from that name." : workItem.ownsBranch === false ? "Give the work item another name. Its branch keeps its name, since Owlery did not make it." : "Give the work item another name, and its branch too where the branch was never pushed.";
  const own = groups.find((group) => group.id === workItem.groupId);
  const moves: MenuItem[] = [
    ...groups.filter((group) => group !== own).map((group) => ({ label: `Move to ${group.name}`, description: `List the work item under the heading ${group.name} of its repository in the sidebar.`, action: { do: "set" as const, id, groupId: group.id }, divides: false })),
    ...(own ? [{ label: `Move out of ${own.name}`, description: "List the work item among its repository's ungrouped work items again.", action: { do: "set" as const, id, groupId: null }, divides: false }] : []),
  ].map((entry, at) => ({ ...entry, divides: at === 0 }));
  // A restore of a work item whose folder an archive removed opens the restore dialog (../restore).
  const restores = removed ? "Put the work item's folder back as it was, run its setup again, and put the work item back among the repository's work items, after a dialog names what comes back." : "Put the work item back among the repository's work items, with the panes it had.";
  if (workItem.archivedAt !== null) return [{ label: "Restore", description: restores, action: { do: "restore", id }, divides: false }, ...open, ...copies, remove(true)];
  return [
    { label: "Rename", description: renames, action: { do: "rename", id }, divides: false },
    { label: "Route…", description: "Change the stages that run for this work item and where its run ends, with why.", action: { do: "route", id }, divides: false },
    ...(accounts ? [{ label: "Account…", description: "Choose the account the work item's new sessions run under.", action: { do: "account" as const, id }, divides: false }] : []),
    ...open,
    ...copies,
    workItem.pinned
      ? { label: "Unpin", description: "Let the work item stand among the others of its list again.", action: { do: "set", id, pinned: false }, divides: true }
      : { label: "Pin", description: "Keep the work item at the top of its list.", action: { do: "set", id, pinned: true }, divides: true },
    workItem.muted
      ? { label: "Unmute notifications", description: "Let this work item's sessions notify you again.", action: { do: "set", id, muted: false }, divides: false }
      : { label: "Mute notifications", description: "Raise no notification for this work item's sessions. Its line still shows its state.", action: { do: "set", id, muted: true }, divides: false },
    ...moves,
    { label: "Archive", description: "Take the work item off the lists and end its sessions. Its dialog can remove its folder to free the disk, with its work kept for a restore, or keep the folder. Its branch stays on disk.", action: { do: "archive", id }, divides: true },
    remove(false),
  ];
}

/**
 * A repository's menu, in its order: Settings, Change icon and "Records and
 * check…", which a repository of a daemon of an earlier build, one that
 * sends no `records`, does not have; "Shared workflows…", which opens the
 * dialog that adopts and updates a shared workflow or inspector module, and
 * "Open a release…", which opens the dialog that opens a release from a
 * milestone's issues (#919), and "Settle the records…", which opens the
 * dialog of the commit that removes the settled work records (#139), where
 * the repository holds a records root, which the work items a release hands
 * over and the settle need; Show archived work items and New group;
 * "Open in", whose submenu lists Finder and each installed editor and
 * terminal; Copy path, and "Copy ledger as Markdown", which puts the
 * repository's ledger on the clipboard as one document (#76); Hide from
 * sidebar and Remove. The folder that is opened and copied is the
 * repository's.
 */
export function repositoryMenu(repository: Repository, apps: readonly InstalledApp[]): MenuEntry[] {
  const { id, folder } = repository;
  const records: MenuItem[] = recordsOf(repository) === null ? [] : [{ label: "Records and check…", description: "See the place for work records and the pull request check of this repository, and set them up where it lacks one.", action: { do: "records", id }, divides: false }];
  return [
    { label: "Settings", description: "Change the name the sidebar shows and the branch new work items start from.", action: { do: "settings", id }, divides: false },
    { label: "Change icon", description: "Choose one character to show before the repository's name.", action: { do: "icon", id }, divides: false },
    ...records,
    ...(recordsOf(repository)?.root == null
      ? []
      : [
          { label: "Shared workflows…", description: "Adopt a workflow or an inspector module another repository shares, update a copy, and see the address this repository's own are adopted by.", action: { do: "adoptions" as const, id }, divides: false },
          { label: "Open a release…", description: "Cut a release branch, take or make its milestone on GitHub, and hand over issues of a milestone as the release's work items.", action: { do: "release" as const, id }, divides: false },
          { label: "Settle the records…", description: "See which work items' records a settle removes and which it keeps with why, and remove them in one commit you read first.", action: { do: "settle" as const, id }, divides: false },
        ]),
    { label: "Show archived work items", description: "List the work items of this repository that were archived.", action: { do: "archived", id }, divides: true },
    { label: "New group", description: "Make a heading to gather some of this repository's work items under.", action: { do: "group", id }, divides: false },
    openEntries(folder, "the repository's", apps),
    { label: "Copy path", description: "Put the repository folder's whole path on the clipboard.", action: { do: "copy", text: folder }, divides: true },
    { label: "Copy ledger as Markdown", description: "Put the cost of each stage and the findings of each round of this repository's work items on the clipboard, as one Markdown document. Nothing is sent anywhere else.", action: { do: "ledger", id }, divides: false },
    { label: "Hide from sidebar", description: "Take the repository out of the sidebar. Its work items stay in the inbox.", action: { do: "hide", id }, divides: true },
    { label: "Remove", description: "Take the repository and its work items off Owlery's lists. Nothing on disk is removed unless you choose it in the dialog.", action: { do: "remove", id }, divides: false },
  ];
}
