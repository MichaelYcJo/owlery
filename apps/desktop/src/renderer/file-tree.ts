// The tree of the Files tab: the folders of a work item's worktree it holds,
// the top always and each folder the person opened, each read from the
// daemon when it is opened and let go when it is closed, so the window holds
// only the folders open; and the rows it draws of them, each entry with its
// mark, walked by the keyboard and pressed by the pointer. What the rows are
// and where a key or a press takes them is ./view/files; the tab around it
// is ./files-view.
import type { ServerMessage } from "../shared/protocol";
import { handHeldNow, request, send } from "./shared";
import { changeMark, type FolderShown, type TreeAct, type TreeKey, treeKey, treePress, type TreeRow, treeRows } from "./view/files";

/** A folder the tree holds, with the request of its read that waits, or null, what held the work item as its last read was asked, and whether that has changed since. */
interface FolderHeld extends FolderShown {
  request: number | null;
  handHeld: string | null | undefined;
  moved: boolean;
}

/** The tree of one work item: its folders by path, "" for the worktree's top, the commit the top's answer marks against, undefined until the top answers, the path of the row that holds the keyboard's one stop, and a count that moves with each change the rows show. */
let tree:
  | {
      workItemId: number;
      folders: Map<string, FolderHeld>;
      from: string | null | undefined;
      keyboard: string | null;
      version: number;
    }
  | undefined;
// The requests the tree let go while they waited: a folder closed or read again, and every request of a tree let go. Their answers and their refusals are let go, and said nowhere.
const letGoAsks = new Set<number>();

/** Asks the daemon for a folder's entries, keeping what an earlier read gave it until the answer comes. */
function askFolder(path: string): void {
  if (tree === undefined) return;
  const held = tree.folders.get(path);
  if (held === undefined) return;
  if (held.request !== null) letGoAsks.add(held.request);
  held.request = request();
  held.handHeld = handHeldNow(tree.workItemId);
  held.moved = false;
  send({ type: "readFolder", requestId: held.request, workItemId: tree.workItemId, path });
}

/** Starts the tree of a work item: it holds the top alone, and asks for it. */
export function askTree(workItemId: number): void {
  dropTree();
  tree = { workItemId, folders: new Map([["", { open: true, entries: null, refusal: null, request: null, handHeld: null, moved: false }]]), from: undefined, keyboard: null, version: 0 };
  askFolder("");
}

/** Reads each folder the tree holds again, keeping each open, as the tab does where the work item's key moves and at its "Refresh" (S7). */
export function readTreeAgain(): void {
  for (const path of tree?.folders.keys() ?? []) askFolder(path);
}

/** Reads again each folder whose last read was refused, where what holds the work item has changed since that read was asked, as where the worktree's folder came back. A change seen while the read is on its way is noted, so a refusal that arrives once the reason is back where it was is asked for again too. An ask clears the note, so at most one ask follows each refusal here, and a folder that stays refused is asked for again here only at a later change. A folder that was read is left as it stands. */
export function readRefusedFoldersAgain(): void {
  if (tree === undefined) return;
  const now = handHeldNow(tree.workItemId);
  for (const [path, held] of tree.folders) {
    if (held.handHeld !== now) held.moved = true;
    if (held.refusal !== null && held.request === null && held.moved) askFolder(path);
  }
}

/** Lets the tree's folders and their waiting requests go. */
export function dropTree(): void {
  for (const held of tree?.folders.values() ?? []) if (held.request !== null) letGoAsks.add(held.request);
  tree = undefined;
}

/** The commit the top's answer marks against, null where none could be read, and undefined until the top answers or where no tree is held. */
export function treeFrom(): string | null | undefined {
  return tree?.from;
}

/** A count that moves with each change of what the tree shows, so the tab draws the rows again only where it moved. */
export function treeVersion(): number {
  return tree?.version ?? -1;
}

/** The folder of the tree whose request is `requestId`, where it still waits. */
function folderAsked(requestId: number): [string, FolderHeld] | undefined {
  for (const each of tree?.folders ?? []) if (each[1].request === requestId) return each;
  return undefined;
}

/** Takes the daemon's `folder`, and answers whether it answered a folder of the tree. */
export function takeFolder(message: Extract<ServerMessage, { type: "folder" }>): boolean {
  if (letGoAsks.delete(message.requestId)) return true;
  const asked = folderAsked(message.requestId);
  if (tree === undefined || asked === undefined) return false;
  const [path, held] = asked;
  held.request = null;
  held.entries = message.entries;
  held.refusal = null;
  if (path === "") tree.from = message.from;
  tree.version += 1;
  return true;
}

/** Takes the daemon's refusal of a folder's read, which the tree says in the folder's place, and answers whether the request was the tree's. */
export function takeFolderRefusal(requestId: number, said: string): boolean {
  if (letGoAsks.delete(requestId)) return true;
  const asked = folderAsked(requestId);
  if (tree === undefined || asked === undefined) return false;
  const [path, held] = asked;
  held.request = null;
  held.entries = null;
  held.refusal = said;
  if (path === "") tree.from = undefined;
  tree.version += 1;
  return true;
}

/** Opens a folder and asks for its entries, or closes it and lets it go with every folder under it. */
function setOpen(path: string, open: boolean): void {
  if (tree === undefined) return;
  if (open) {
    tree.folders.set(path, { open: true, entries: null, refusal: null, request: null, handHeld: null, moved: false });
    askFolder(path);
  } else {
    for (const [each, held] of tree.folders) {
      if (each !== path && !each.startsWith(`${path}/`)) continue;
      if (held.request !== null) letGoAsks.add(held.request);
      tree.folders.delete(each);
    }
  }
  tree.version += 1;
}

/** The words a screen reader says for an entry's row: its name and its mark. */
function rowLabel(row: Extract<TreeRow, { kind: "entry" }>): string {
  const { entry } = row;
  const mark = changeMark(entry.change);
  const says = [entry.name, ...(mark === null ? [] : [mark.word]), ...(entry.change === "holds" ? ["holds changes"] : []), ...(entry.ignored ? ["ignored"] : []), ...(entry.kind === "repository" ? ["a repository"] : []), ...(entry.kind === "link" ? ["a link"] : [])];
  return says.join(", ");
}

/** An entry's row: a button at its depth, with the mark of a folder that opens, its name, and its change's letter; its press and its keys act through `act`. */
function rowElement(row: Extract<TreeRow, { kind: "entry" }>, selected: boolean, stop: boolean, act: (acted: TreeAct | null) => void, rows: () => TreeRow[]): HTMLElement {
  const { entry } = row;
  const button = document.createElement("button");
  button.type = "button";
  button.className = `tree-row${selected ? " selected" : ""}${entry.change === "holds" ? " holds" : ""}${entry.ignored ? " ignored" : ""}`;
  button.dataset.path = row.path;
  button.dataset.kind = entry.kind;
  button.setAttribute("role", "treeitem");
  button.setAttribute("aria-level", String(row.depth + 1));
  button.setAttribute("aria-label", rowLabel(row));
  if (row.open !== null) button.setAttribute("aria-expanded", String(row.open));
  if (selected) button.setAttribute("aria-selected", "true");
  button.tabIndex = stop ? 0 : -1;
  button.style.setProperty("--depth", String(row.depth));
  const twisty = document.createElement("span");
  twisty.className = "twisty";
  twisty.setAttribute("aria-hidden", "true");
  twisty.textContent = row.open === null ? "" : row.open ? "▾" : "▸";
  const name = document.createElement("span");
  name.className = "name";
  name.textContent = entry.name;
  button.append(twisty, name);
  const mark = changeMark(entry.change);
  if (mark !== null) {
    const letter = document.createElement("span");
    letter.className = `mark ${entry.change ?? ""}`;
    letter.setAttribute("aria-hidden", "true");
    letter.title = mark.word;
    letter.textContent = mark.letter;
    button.append(letter);
  }
  button.addEventListener("click", () => act(treePress(row)));
  button.addEventListener("keydown", (event) => {
    if (event.altKey || event.metaKey || event.ctrlKey || event.shiftKey) return;
    if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter"].includes(event.key)) return;
    // Return acts as the tree says and not as a button's press, so a folder opens and does not close.
    event.preventDefault();
    act(treeKey(rows(), row.path, event.key as TreeKey));
  });
  return button;
}

/**
 * Draws the tree's rows in `place`, the row of the file at `selected` set
 * apart, and the row that holds the keyboard's one stop able to take it. A
 * press or a key acts on the tree and draws it again through `redraw`, and a
 * file pressed or opened by Return goes to `file`. The keyboard stays on the
 * row it stood on across a drawing.
 */
export function drawTree(place: HTMLElement, selected: string | null, file: (path: string) => void, redraw: () => void): void {
  if (tree === undefined) return;
  const current = tree;
  const rows = treeRows(current.folders);
  const entries = rows.filter((row): row is Extract<TreeRow, { kind: "entry" }> => row.kind === "entry");
  // The stop stays on its row while the row stands, and otherwise goes to the open file's row or to the first.
  if (current.keyboard === null || !entries.some((row) => row.path === current.keyboard)) current.keyboard = entries.find((row) => row.path === selected)?.path ?? entries[0]?.path ?? null;
  const hadKeyboard = place.contains(document.activeElement);
  const rowAt = (path: string | null): HTMLElement | null => (path === null ? null : place.querySelector<HTMLElement>(`.tree-row[data-path="${CSS.escape(path)}"]`));
  const act = (acted: TreeAct | null): void => {
    if (acted === null || tree !== current) return;
    current.keyboard = acted.path;
    if (acted.do === "focus") {
      // A move of the keyboard changes no row but the two stops, so nothing is drawn again.
      for (const row of place.querySelectorAll<HTMLElement>('.tree-row[tabindex="0"]')) row.tabIndex = -1;
      const to = rowAt(acted.path);
      if (to !== null) {
        to.tabIndex = 0;
        to.focus();
      }
      return;
    }
    if (acted.do === "file") file(acted.path);
    else {
      setOpen(acted.path, acted.do === "open");
      redraw();
    }
  };
  place.replaceChildren(
    ...rows.map((row) => {
      if (row.kind === "entry") return rowElement(row, row.path === selected, row.path === current.keyboard, act, () => treeRows(current.folders));
      const said = document.createElement("p");
      said.className = row.kind === "reading" ? "tree-reading" : "tree-refused";
      said.style.setProperty("--depth", String(row.depth));
      said.textContent = row.says;
      return said;
    }),
  );
  if (hadKeyboard) rowAt(current.keyboard)?.focus({ preventScroll: true });
}
