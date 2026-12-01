// What the built-app files of the menus share: the app their cases start,
// once for each file, in the background, on a temporary clone with two
// work items, with the repositories those cases register, and the acts and
// the reads those cases take in the window through Electron's debugging
// port. A file calls `startApp` in the body of its group and imports what
// its cases read.
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, expect } from "vitest";
import { slugFor } from "../src/daemon/worktrees";
import { BuiltApp, STOP_MS, atRestAfterFailure, formPlanOf } from "./built-app";
import { RECEIVER } from "./korean-pane";
import { temporaryClone, temporaryRepository } from "./repositories";

export let app: BuiltApp;
export let clone: ReturnType<typeof temporaryClone>;
/** A second repository, which the form registers with no work item. */
export let second: ReturnType<typeof temporaryRepository>;
/** A third repository, whose removal deletes its one work item from disk. */
export let third: ReturnType<typeof temporaryRepository>;
/** A fourth repository, whose removal deletes one of its two work items and is refused at the other. */
export let fourth: ReturnType<typeof temporaryRepository>;
/** A fifth repository, whose work item has no branch yet. */
export let fifth: ReturnType<typeof temporaryRepository>;
/** A repository on the Owl Chain, whose work item's route the person changes from its menu. */
export let routed: ReturnType<typeof temporaryRepository>;
/** Two repositories the last case of ./menu-dialogs.test.ts registers, each with one work item: its search leaves the work item of `lone`, and no other. */
export let kept: ReturnType<typeof temporaryRepository>;
export let lone: ReturnType<typeof temporaryRepository>;
/** A third repository the last case of ./menu-dialogs.test.ts registers and hides, so the hidden repositories' button stands under the sidebar's sentence. */
export let aside: ReturnType<typeof temporaryRepository>;

export const SIDEBAR = "#repositories";
export const INBOX = "#inbox-lines";
export const line = (within: string, id: number): string => `${within} button[data-work-item="${id}"]`;
/** Any menu the window draws, the open submenu among them: a case that reads a menu's items through it reads them while no submenu is open. */
export const MENU = `[role="menu"]`;
/** The open "Open in" submenu, which stands in the page only while it is open. */
export const SUBMENU = `[role="menu"][aria-label="Open in"]`;
/** The item of a menu that opens the submenu. */
export const OPENER = `[role="menuitem"][aria-haspopup="menu"]`;
/** The items a work item's menu holds. */
export const items = (pin = "Pin", mute = "Mute notifications", moves: string[] = []): string[] => ["Rename", "Route…", "Open in", "Copy path", "Copy branch name", pin, mute, ...moves, "Archive", "Delete"];
/** A repository's part of the sidebar, by the repository's id. */
export const repository = (id: number): string => `${SIDEBAR} section[data-repository="${id}"]`;

export const value = <T>(expression: string): Promise<T> => app.evaluate<T>(expression);
export const menuItems = (): Promise<string[]> => value(`[...document.querySelectorAll('${MENU} [role="menuitem"]')].map((item) => item.textContent)`);
export const menuLabel = (): Promise<string | null> => value(`document.querySelector('${MENU}')?.getAttribute("aria-label") ?? null`);
export const menuShown = (): Promise<void> => app.until(`document.querySelector('${MENU}')`, "a menu");
export const menuGone = (): Promise<void> => app.until(`!document.querySelector('${MENU}')`, "the menu closed");
export const submenuStands = (): Promise<boolean> => value(`document.querySelector('${SUBMENU}') !== null`);
/** What the item that opens the submenu says of itself: whether it opens a menu, whether that menu is open, and whether it has a description that is not its label. */
export const opener = (): Promise<(string | boolean | null)[]> => value(`(() => { const item = document.querySelector('${OPENER}'); return [item.textContent, item.getAttribute("aria-haspopup"), item.getAttribute("aria-expanded"), item.title.trim() !== "" && item.title !== item.textContent]; })()`);
/** The work items of the lines under an element, in the order they are drawn. */
export const order = (within: string): Promise<number[]> => value(`[...document.querySelectorAll('${within} button[data-work-item]')].map((button) => Number(button.dataset.workItem))`);
/** The words of the marks a work item's line carries after its title. */
export const marks = (within: string, id: number): Promise<string[]> => value(`[...document.querySelectorAll('${line(within, id)} .line-mark')].map((mark) => mark.getAttribute("aria-label"))`);
export const title = (within: string, id: number): Promise<string> => value(`document.querySelector('${line(within, id)} .title').textContent`);

/** Waits until an element says a text, and says what it says instead where it never does. */
export async function says(id: string, text: string): Promise<void> {
  try {
    await app.until(`document.getElementById(${JSON.stringify(id)}).textContent === ${JSON.stringify(text)}`, `"${text}" in ${id}`);
  } catch (error) {
    throw new Error(`${(error as Error).message}; it says: ${JSON.stringify(await value<string>(`document.getElementById(${JSON.stringify(id)}).textContent`))}, the name is ${JSON.stringify(await value<string>(`document.getElementById("rename-title").value`))}, and the status line says ${JSON.stringify(await value<string>(`document.getElementById("status").textContent`))}`);
  }
}

export async function middleOf(expression: string): Promise<{ x: number; y: number }> {
  return value(`(() => { const box = (${expression}).getBoundingClientRect(); return { x: box.x + box.width / 2, y: box.y + box.height / 2 }; })()`);
}

/** A press of the right button in the middle of the element a selector finds, as a person's press arrives. */
export async function rightPress(selector: string): Promise<void> {
  const at = await middleOf(`document.querySelector(${JSON.stringify(selector)})`);
  await app.cdp("Input.dispatchMouseEvent", { type: "mousePressed", ...at, button: "right", clickCount: 1 });
  await app.cdp("Input.dispatchMouseEvent", { type: "mouseReleased", ...at, button: "right", clickCount: 1 });
}

/** A click on the item of the open menu that says `label`, which nothing of the window stands over: a press in its middle is the item's. */
export async function pressItem(label: string): Promise<void> {
  const item = `[...document.querySelectorAll('${MENU} [role="menuitem"]')].find((item) => item.textContent === ${JSON.stringify(label)})`;
  const at = await middleOf(item);
  expect(await value<string>(`(() => { const top = document.elementFromPoint(${at.x}, ${at.y}); return top === (${item}) ? "the item" : (top?.className || top?.id || top?.tagName || "nothing"); })()`), `what stands at the middle of the item ${label}`).toBe("the item");
  await app.cdp("Input.dispatchMouseEvent", { type: "mousePressed", ...at, button: "left", clickCount: 1 });
  await app.cdp("Input.dispatchMouseEvent", { type: "mouseReleased", ...at, button: "left", clickCount: 1 });
}

/** A key pressed and let go, with the Shift key held where `shift` says so. It types nothing. */
export async function press(code: string, virtualKey: number, shift = false): Promise<void> {
  const key = { code, key: code.startsWith("Key") ? code.slice(3).toLowerCase() : code === "Space" ? " " : code, windowsVirtualKeyCode: virtualKey, modifiers: shift ? 8 : 0 };
  await app.cdp("Input.dispatchKeyEvent", { type: "rawKeyDown", ...key });
  await app.cdp("Input.dispatchKeyEvent", { type: "keyUp", ...key });
}
export const escape = (): Promise<void> => press("Escape", 27);

/** Types a text over what a field holds, as a person who selected it all does. */
export async function typeOver(id: string, text: string): Promise<void> {
  await app.click(`#${id}`);
  await app.evaluate(`document.getElementById(${JSON.stringify(id)}).select()`);
  await app.cdp("Input.insertText", { text });
}

/** Waits until a dialog is open, and says what the window shows instead where it never is. */
export async function dialogOpen(id: string): Promise<void> {
  try {
    await app.until(`document.getElementById(${JSON.stringify(id)}).open`, `the dialog ${id}`);
  } catch (error) {
    throw new Error(`${(error as Error).message}; the open dialogs are ${await value<string>(`JSON.stringify([...document.querySelectorAll("dialog[open]")].map((dialog) => dialog.id))`)}, a menu is ${(await value<boolean>(`document.querySelector('${MENU}') !== null`)) ? "open" : "not open"}, and the status line says ${JSON.stringify(await value<string>(`document.getElementById("status").textContent`))}`);
  }
}
export const dialogClosed = (id: string): Promise<void> => app.until(`!document.getElementById(${JSON.stringify(id)}).open`, `the dialog ${id} closed`);

/**
 * Creates a work item through the form, with a pane of the shell kind,
 * waits for its view, and, unless `unbranched`, gives it its branch
 * `owlery/<slug of the name>` by a rename to its own name, which for a work
 * item with no branch yet makes its branch with the dialog's choice taken
 * and not to be taken back. The cases read the branch of each work item,
 * its menu's "Copy branch name" among it. It gives the work item's id.
 */
export async function create(name: string, repo?: string, unbranched = false): Promise<number> {
  await app.click("#new-work-item");
  await app.until(`document.getElementById("work-item-dialog").open`, 'the "New work item" form');
  if (repo !== undefined) {
    // Typed over the folder the form last held.
    await app.click("#work-item-repo");
    await app.evaluate(`document.getElementById("work-item-repo").select()`);
    await app.cdp("Input.insertText", { text: repo });
  }
  await app.click("#work-item-title");
  await app.cdp("Input.insertText", { text: name });
  await app.evaluate(`document.getElementById("work-item-kind").value = "shell"`);
  // Create creates nothing before the form shows the plan of its folder. The press waits for the plan of the name typed (`built-app.ts#formPlanOf`).
  await app.until(formPlanOf(name), `the plan of the folder for ${name}`);
  await app.click("#work-item-create");
  await app.until(`!document.getElementById("work-item-view").hidden && document.getElementById("view-title").textContent === ${JSON.stringify(name)}`, `the view of ${name}`);
  const id = await value<number>(`Number([...document.querySelectorAll('${SIDEBAR} button[data-work-item]')].find((each) => each.querySelector(".title")?.textContent === ${JSON.stringify(name)})?.dataset.workItem)`);
  if (unbranched) return id;
  const branch = `owlery/${slugFor(name)}`;
  await renameTo(id, name);
  await says("rename-plan", `The rename makes the branch ${branch}.`);
  expect(await value<boolean[]>(`[document.getElementById("rename-branch").checked, document.getElementById("rename-branch").disabled]`)).toEqual([true, true]);
  await app.click("#rename-submit");
  await app.until(`!document.getElementById("rename-dialog").open`, "the rename dialog closed");
  await app.until(`document.getElementById("view-branch").textContent === ${JSON.stringify(branch)}`, `the branch ${branch} in the view`);
  return id;
}

/** Opens the rename dialog of a work item from its menu in the sidebar, and types a name over the one it holds. */
export async function renameTo(id: number, name: string): Promise<void> {
  await rightPress(line(SIDEBAR, id));
  await menuShown();
  await pressItem("Rename");
  await app.until(`document.getElementById("rename-dialog").open`, "the rename dialog");
  await app.evaluate(`document.getElementById("rename-title").select()`);
  if (name === "") {
    // The name is emptied with a key, as a person empties it.
    await app.cdp("Input.dispatchKeyEvent", { type: "keyDown", windowsVirtualKeyCode: 8, code: "Backspace", key: "Backspace" });
    await app.cdp("Input.dispatchKeyEvent", { type: "keyUp", windowsVirtualKeyCode: 8, code: "Backspace", key: "Backspace" });
    return;
  }
  await app.cdp("Input.insertText", { text: name });
}

/**
 * Starts the app for the cases of the group whose body calls this, once,
 * on the temporary clone with its two work items, "First item" and "Second
 * item", whose view is in front, and stops it after them, removing every
 * temporary repository. After a case that failed, it closes the dialog or
 * the menu that case left open (./built-app.ts, `atRestAfterFailure`).
 */
export function startApp(): void {
  beforeAll(async () => {
    clone = temporaryClone();
    second = temporaryRepository("second");
    third = temporaryRepository("third");
    fourth = temporaryRepository("fourth");
    fifth = temporaryRepository("fifth");
    routed = temporaryRepository("routed");
    kept = temporaryRepository("kept");
    lone = temporaryRepository("lone");
    aside = temporaryRepository("aside");
    // The pane's process is the receiver, so no shell of the person's and no agent starts.
    app = await BuiltApp.start({ SHELL: RECEIVER, OWLERY_WORKTREES: clone.root, OWLERY_RECEIVER_FILE: join(clone.base, "received") });
    // The app starts in the background, and the page of a window without the system's focus reports none.
    await app.cdp("Emulation.setFocusEmulationEnabled", { enabled: true });
    await app.until(`["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`, "a screen in front");
    await create("First item", clone.repo);
    await create("Second item");
    await app.until(`document.querySelectorAll('${SIDEBAR} button[data-work-item]').length === 2`, "both work items in the sidebar");
  }, 120_000);

  afterAll(async () => {
    await app?.stop();
    clone?.remove();
    second?.remove();
    third?.remove();
    fourth?.remove();
    fifth?.remove();
    routed?.remove();
    kept?.remove();
    lone?.remove();
    aside?.remove();
  }, STOP_MS);

  // The cases share one app, so a dialog or a menu a failed case leaves open would keep every later case from opening one.
  afterEach(atRestAfterFailure(() => app));
}
