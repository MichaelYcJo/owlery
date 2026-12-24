// layer: app
// The menus in the built app. It drives the window through Electron's
// debugging port: a work item's menu from the right button and from the
// keyboard, its pin and its mute, and the rename dialog; then a
// repository's menu, and what the window's buttons and the menus' items
// say on hover; then the change of a work item's route from its menu's
// "Route…", which the daemon stores, cannot commit while a hook of the
// repository refuses it, and commits once a commit on the branch moves its
// head; and last the menu of a work item with no branch yet, which offers
// no branch to copy. Among the first cases stand the ones of the "Open in"
// submenu: its keys, the pointer, its place at the window's edge, and a
// press of its Finder item on a folder the case moved aside. The dialogs
// and the screen the menus open stand in ./menu-dialogs.test.ts. No case
// here or there presses an item of that submenu on a folder that stands,
// or a "Copy" item, and none checks the choice that moves a repository's
// folder to the Trash: each acts on the desktop, the clipboard and the
// Trash of whoever runs the suite.
// One start of the app serves every case (./menus-app.ts, `startApp`), on
// a temporary clone with two work items, so the cases run in the order
// they stand in.
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { MARKER } from "../src/shared/protocol-repository";
import { ROUTE_OPTIONS } from "../src/shared/protocol-route";
import { installedApps } from "../src/main/openers";
import { SUBMENU_LEAVE_MS } from "../src/renderer/menu";
import { NEW_WORK_ITEM_SAYS, rowButtons } from "../src/renderer/view/form";
import {
  app,
  clone,
  create,
  dialogClosed,
  dialogOpen,
  escape,
  fifth,
  INBOX,
  items,
  line,
  MENU,
  menuGone,
  menuItems,
  menuLabel,
  menuShown,
  middleOf,
  opener,
  OPENER,
  order,
  marks,
  press,
  pressItem,
  renameTo,
  repository,
  rightPress,
  routed,
  says,
  SIDEBAR,
  startApp,
  SUBMENU,
  submenuStands,
  title,
  typeOver,
  value,
} from "./menus-app";
import { commitFile, git } from "./repositories";

/**
 * A wait that measures time on purpose, on the page's own clock: it ends past
 * `SUBMENU_LEAVE_MS` from now and a frame after, so the submenu's pause that
 * the pointer's last move armed has run out first, and a read after it sees
 * whether the pause closed the submenu. A sleep of the suite's own clock
 * could end before the page's timers on a page that runs slow (issue #970).
 */
const PAST_THE_PAUSE = `new Promise((done) => setTimeout(() => requestAnimationFrame(() => done(true)), ${String(SUBMENU_LEAVE_MS + 200)}))`;

describe("the menus in the built app", () => {
  startApp();

  /** The items a repository's menu holds. */
  const repositoryItems = (): string[] => ["Settings", "Change icon", "Records and check…", "Show archived work items", "New group", "Open in", "Copy path", "Copy ledger as Markdown", "Hide from sidebar", "Remove"];
  /** The items the "Open in" submenu holds on this Mac: the apps are the ones the main process finds installed. */
  const openInItems = (): string[] => ["Finder", ...installedApps(existsSync, homedir()).map(({ name }) => name)];

  const submenuItems = (): Promise<string[]> => value(`[...document.querySelectorAll('${SUBMENU} [role="menuitem"]')].map((item) => item.textContent)`);
  const submenuShown = (): Promise<void> => app.until(`document.querySelector('${SUBMENU}')`, "the Open in submenu");
  const submenuGone = (): Promise<void> => app.until(`!document.querySelector('${SUBMENU}')`, "the Open in submenu closed");
  /** The pointer brought to a place with no press. */
  const pointerTo = (at: { x: number; y: number }): Promise<unknown> => app.rawInput("Input.dispatchMouseEvent", { type: "mouseMoved", ...at });
  /** The middle of the item that says `label`, of any menu that is open. */
  const itemAt = (label: string): Promise<{ x: number; y: number }> => middleOf(`[...document.querySelectorAll('${MENU} [role="menuitem"]')].find((item) => item.textContent === ${JSON.stringify(label)})`);
  /**
   * Has the pointer come from the submenu's Finder item onto the menu's
   * "Copy path" and back onto Finder, in one task of the page, and answers
   * whether the submenu stood on "Copy path" and whether it stands back on
   * Finder. Each arrival is the `pointerenter` a person's pointer raises on
   * what it comes onto. No turn of the pause's timer falls between the two
   * arrivals, however long the page takes to answer: two moves through the
   * debugging port wait on an answer each, and on GitHub's runner the second
   * has come after the pause ran out (#117). Two moves sent at once reach
   * the page as one, which crosses nothing.
   */
  const crossToCopyPathAndBack = (): Promise<{ onCopyPath: boolean; back: boolean }> =>
    value(`(() => {
      const item = (label) => [...document.querySelectorAll('${MENU} [role="menuitem"]')].find((item) => item.textContent === label);
      const arrive = (element) => element.dispatchEvent(new PointerEvent("pointerenter", { pointerType: "mouse" }));
      arrive(item("Copy path"));
      const onCopyPath = document.querySelector('${SUBMENU}') !== null;
      if (!onCopyPath) return { onCopyPath, back: false };
      arrive(document.querySelector('${SUBMENU}'));
      arrive(item("Finder"));
      return { onCopyPath, back: document.querySelector('${SUBMENU}') !== null };
    })()`);
  /** Notes, by the page's clock, when the pointer next comes onto "Copy path" and when the submenu next closes, in `window.__close`. The pointer's arrival is read before the item reads it. */
  const timeTheClose = (): Promise<unknown> =>
    value(`void (() => {
      const times = (window.__close = {});
      const came = (event) => {
        if (event.target.getAttribute?.("role") !== "menuitem" || event.target.textContent !== "Copy path") return;
        times.came = performance.now();
        document.removeEventListener("pointerenter", came, true);
      };
      document.addEventListener("pointerenter", came, true);
      const closed = new MutationObserver((changes) => {
        if (!changes.some((change) => [...change.removedNodes].some((node) => node.getAttribute?.("aria-label") === "Open in"))) return;
        times.closed = performance.now();
        closed.disconnect();
      });
      closed.observe(document.body, { childList: true });
    })()`);
  /** The words of the item of the open menu the keyboard is on. */
  const itemInFocus = (): Promise<string | null> => value(`document.activeElement?.closest('${MENU}') ? document.activeElement.textContent : null`);

  it("opens a work item's menu at a press of the right button on its line in the sidebar, with its items in order and the keyboard on the first, moves through them with the arrows, and closes at Escape", async () => {
    expect(await order(SIDEBAR)).toEqual([1, 2]);
    await rightPress(line(SIDEBAR, 1));
    await menuShown();
    expect(await menuLabel()).toBe("Menu of First item");
    expect(await menuItems()).toEqual(items());
    // One item opens the folder's submenu, which is not in the page until it is opened.
    expect(await opener()).toEqual(["Open in", "menu", "false", true]);
    expect(await submenuStands()).toBe(false);
    expect(await itemInFocus()).toBe("Rename");
    await press(MENU, "ArrowDown", 40);
    expect(await itemInFocus()).toBe("Route…");
    await press(MENU, "ArrowDown", 40);
    expect(await itemInFocus()).toBe("Open in");
    await press(MENU, "ArrowUp", 38);
    await press(MENU, "ArrowUp", 38);
    await press(MENU, "ArrowUp", 38);
    expect(await itemInFocus()).toBe("Rename");
    await escape();
    await menuGone();
    // The view of the second work item is still in front: the press opened no view.
    expect(await value<string>(`document.getElementById("view-title").textContent`)).toBe("Second item");
  });

  it("keeps the keyboard in the menu after a press inside it on no item, its rule, so the arrows still move from there and Escape still closes it", async () => {
    await rightPress(line(SIDEBAR, 1));
    await menuShown();
    await app.click(`${MENU} [role="separator"]`);
    expect(await value<boolean>(`document.activeElement?.closest('${MENU}') != null`)).toBe(true);
    await press(MENU, "ArrowDown", 40);
    expect(await itemInFocus()).toBe("Rename");
    await escape();
    await menuGone();
  });

  it("opens the menu at the same press on a line of the inbox, and at a press outside it closes", async () => {
    await app.click("#nav-inbox");
    await app.until(`!document.getElementById("inbox-screen").hidden`, "the inbox");
    await rightPress(line(INBOX, 2));
    await menuShown();
    expect(await menuLabel()).toBe("Menu of Second item");
    expect(await menuItems()).toEqual(items());
    await app.click("#inbox-word");
    await menuGone();
    expect(await value<boolean>(`document.getElementById("inbox-screen").hidden`)).toBe(false);
  });

  it("opens the menu of the selected line at the key M where the keyboard is on no line, reads no other key of the window while it is open, and names the key under the preview", async () => {
    expect(await value<string>(`document.getElementById("inbox-preview-keys").textContent`)).toContain("M opens the menu");
    await app.evaluate(`document.activeElement?.blur()`);
    const selected = (): Promise<number> => value(`Number(document.querySelector('${INBOX} button.selected').dataset.workItem)`);
    // The inbox opened on the line of the view it was opened from, the second, and K selects the line before it.
    await press("body", "KeyK", 75);
    expect(await selected()).toBe(1);
    await press("body", "KeyM", 77);
    await menuShown();
    expect(await menuLabel()).toBe("Menu of First item");
    // J moves the selection while no menu is open, and not now.
    await press(MENU, "KeyJ", 74);
    expect(await selected()).toBe(1);
    // A second M opens no second menu.
    await press(MENU, "KeyM", 77);
    expect(await value<number>(`document.querySelectorAll('${MENU}').length`)).toBe(1);
    await escape();
    await menuGone();
    await press("body", "KeyJ", 74);
    expect(await selected()).toBe(2);
  });

  it("opens the menu of the line the keyboard is on at F10 with Shift, whatever line is selected, returns the keyboard to that line at Escape, and reads the key in no field", async () => {
    await app.evaluate(`document.querySelector('${line(SIDEBAR, 1)}').focus()`);
    await press(line(SIDEBAR, 1), "F10", 121, true);
    await menuShown();
    expect(await menuLabel()).toBe("Menu of First item");
    await escape();
    await menuGone();
    expect(await value<boolean>(`document.activeElement === document.querySelector('${line(SIDEBAR, 1)}')`)).toBe(true);
    // The sidebar draws its lines anew while the menu is open, as it does at each of the daemon's lists, and the keyboard returns to the line drawn in the old one's place.
    await press(line(SIDEBAR, 1), "F10", 121, true);
    await menuShown();
    await app.evaluate(`(() => { const field = document.getElementById("search-field"); field.value = "item"; field.dispatchEvent(new Event("input")); })()`);
    await app.until(`document.querySelector('${line(SIDEBAR, 1)} mark')`, "the sidebar drawn anew, with the search's marks");
    await escape();
    await menuGone();
    expect(await value<boolean>(`document.activeElement === document.querySelector('${line(SIDEBAR, 1)}')`)).toBe(true);
    await app.evaluate(`(() => { const field = document.getElementById("search-field"); field.value = ""; field.dispatchEvent(new Event("input")); })()`);
    await app.click("#search-field");
    await press("#search-field", "KeyM", 77);
    await press("#search-field", "F10", 121, true);
    expect(await value<number>(`document.querySelectorAll('${MENU}').length`)).toBe(0);
    await app.evaluate(`document.activeElement?.blur()`);
  });

  it("opens the Open in submenu at ArrowRight, at Enter and at Space with the keyboard on its item, lists Finder and then each installed app there with the keyboard on Finder, stops the arrows at each end, and at ArrowLeft and at Escape closes the submenu alone and returns the keyboard to its item", async () => {
    await app.evaluate(`document.querySelector('${line(SIDEBAR, 1)}').focus()`);
    await press(line(SIDEBAR, 1), "F10", 121, true);
    await menuShown();
    await press(MENU, "ArrowDown", 40);
    await press(MENU, "ArrowDown", 40);
    expect(await itemInFocus()).toBe("Open in");
    await press(MENU, "ArrowRight", 39);
    await submenuShown();
    expect(await submenuItems()).toEqual(openInItems());
    expect(await itemInFocus()).toBe("Finder");
    expect(await opener()).toEqual(["Open in", "menu", "true", true]);
    // The submenu is a second menu of the page, drawn after the first, and every item of it says on hover what its press does.
    expect(await value<(string | null)[]>(`[...document.querySelectorAll('${MENU}')].map((menu) => menu.getAttribute("aria-label"))`)).toEqual(["Menu of First item", "Open in"]);
    expect(await value<boolean>(`[...document.querySelectorAll('${SUBMENU} [role="menuitem"]')].every((item) => item.title.trim() !== "" && item.title !== item.textContent)`)).toBe(true);
    await press(SUBMENU, "ArrowUp", 38);
    expect(await itemInFocus()).toBe("Finder");
    const last = openInItems().at(-1);
    for (let at = 0; at < openInItems().length; at++) await press(SUBMENU, "ArrowDown", 40);
    expect(await itemInFocus()).toBe(last);
    await press(SUBMENU, "ArrowLeft", 37);
    await submenuGone();
    expect(await menuLabel()).toBe("Menu of First item");
    expect(await itemInFocus()).toBe("Open in");
    expect(await opener()).toEqual(["Open in", "menu", "false", true]);
    await press(MENU, "Enter", 13);
    await submenuShown();
    expect(await itemInFocus()).toBe("Finder");
    await escape(SUBMENU);
    await submenuGone();
    expect(await menuLabel()).toBe("Menu of First item");
    expect(await itemInFocus()).toBe("Open in");
    await press(MENU, "Space", 32);
    await submenuShown();
    expect(await itemInFocus()).toBe("Finder");
    // The Tab key leaves the keyboard where it is.
    await press(SUBMENU, "Tab", 9);
    expect(await itemInFocus()).toBe("Finder");
    await press(SUBMENU, "ArrowLeft", 37);
    await submenuGone();
    // The keyboard on another item of the menu closes a submenu that is open, at once.
    await press(MENU, "ArrowRight", 39);
    await submenuShown();
    await app.evaluate(`document.querySelector('${OPENER}').focus()`);
    expect(await submenuStands()).toBe(true);
    await press(MENU, "ArrowDown", 40);
    expect(await itemInFocus()).toBe("Copy path");
    expect(await submenuStands()).toBe(false);
    await escape();
    await menuGone();
    expect(await value<boolean>(`document.activeElement === document.querySelector('${line(SIDEBAR, 1)}')`)).toBe(true);
    await app.evaluate(`document.activeElement?.blur()`);
  });

  it("opens the submenu when the pointer comes onto Open in, keeps it while the pointer is on an item of it or reaches one within the pause, closes it after the pause where the pointer rests on another item of the menu, keeps the menu and the submenu at a press of Open in and at a press inside the submenu on no item, and closes both at a press outside them", async () => {
    await app.click(`${repository(1)} .repository-menu`);
    await menuShown();
    expect(await submenuStands()).toBe(false);
    await pointerTo(await itemAt("Open in"));
    await submenuShown();
    expect(await submenuItems()).toEqual(openInItems());
    expect(await opener()).toEqual(["Open in", "menu", "true", true]);
    // The pointer opened it, and the keyboard stays where it was.
    expect(await itemInFocus()).toBe("Settings");
    await pointerTo(await itemAt("Finder"));
    await app.evaluate(PAST_THE_PAUSE);
    expect(await submenuStands()).toBe(true);
    // On its way to a lower item of the submenu the pointer crosses the menu's next item, and the submenu waits for it.
    expect(await crossToCopyPathAndBack()).toEqual({ onCopyPath: true, back: true });
    await app.evaluate(PAST_THE_PAUSE);
    expect(await submenuStands()).toBe(true);
    // Where the pointer rests on another item of the menu, the submenu closes once the pause has run out, as the page's own clock times it, which rounds to a part of a millisecond.
    await timeTheClose();
    await pointerTo(await itemAt("Copy path"));
    await submenuGone();
    expect(await value<number>(`window.__close.closed - window.__close.came`)).toBeGreaterThanOrEqual(SUBMENU_LEAVE_MS - 1);
    // The pause's own length, so a pause shortened where it is named fails here as well as one shortened where its timer starts.
    expect(SUBMENU_LEAVE_MS).toBe(300);
    expect(await menuLabel()).toBe("Menu of project");
    expect(await opener()).toEqual(["Open in", "menu", "false", true]);
    // The keyboard on another item closes the submenu under a pointer that rests on Open in. The pointer then comes onto nothing, and a press of Open in opens the submenu and closes nothing.
    await pointerTo(await itemAt("Open in"));
    await submenuShown();
    await press(MENU, "ArrowDown", 40);
    expect(await itemInFocus()).toBe("Change icon");
    expect(await submenuStands()).toBe(false);
    await pressItem("Open in");
    await submenuShown();
    expect(await menuLabel()).toBe("Menu of project");
    // A press inside the submenu on no item, its edge, leaves both open with the keyboard on the submenu, where the arrows are still read.
    // A press at the submenu's edge, a point of it and not its middle.
    await app.click(SUBMENU, { at: { y: 1 } });
    expect(await value<boolean>(`document.activeElement === document.querySelector('${SUBMENU}')`)).toBe(true);
    expect(await value<number>(`document.querySelectorAll('${MENU}').length`)).toBe(2);
    await press(SUBMENU, "ArrowDown", 40);
    expect(await itemInFocus()).toBe("Finder");
    await app.click("#inbox-word");
    await menuGone();
  });

  it("closes the submenu and the menu at a press of the submenu's Finder item, and says in the status line that the folder is gone where the work item's folder was moved aside", async () => {
    const worktree = join(clone.root, "project", "first-item");
    const aside = `${worktree}.aside`;
    // Nothing stands at the path, so the main process answers before it reaches Finder, and nothing opens on the desktop.
    renameSync(worktree, aside);
    try {
      await rightPress(line(SIDEBAR, 1));
      await menuShown();
      await pointerTo(await itemAt("Open in"));
      await submenuShown();
      await pressItem("Finder");
      await menuGone();
      await app.until(`document.getElementById("status").textContent === ${JSON.stringify(`${worktree} is gone.`)}`, "the status line saying the folder is gone");
    } finally {
      renameSync(aside, worktree);
    }
    expect(existsSync(join(worktree, "README.md"))).toBe(true);
  });

  it("draws the submenu inside the window and to the left of the menu where the menu stands at the window's right edge", async () => {
    // A line of the inbox ends at the list's edge, far from the window's. The page is made narrower, so that a press near the line's right end is a press near the window's right edge, and the menu's own place is moved to that edge.
    const at = await value<{ x: number; y: number }>(`(() => { const box = document.querySelector('${line(INBOX, 2)}').getBoundingClientRect(); return { x: Math.round(box.right - 6), y: box.y + box.height / 2 }; })()`);
    const width = at.x + 100;
    await app.cdp("Emulation.setDeviceMetricsOverride", { width, height: 0, deviceScaleFactor: 0, mobile: false });
    try {
      await app.until(`window.innerWidth === ${width}`, "the narrower page");
      // The list keeps its width, so the line's right end stands where it stood.
      expect(await value<number>(`Math.round(document.querySelector('${line(INBOX, 2)}').getBoundingClientRect().right - 6)`)).toBe(at.x);
      // A press near the line's right end, a point of it and not its middle, after the wait for the narrower page.
      await app.click(line(INBOX, 2), { button: "right", at: { x: -6 } });
      await menuShown();
      await press(MENU, "ArrowDown", 40);
      await press(MENU, "ArrowDown", 40);
      await press(MENU, "ArrowRight", 39);
      await submenuShown();
      const boxes = await value<{ menu: { left: number; right: number }; item: { top: number }; submenu: { left: number; right: number; top: number; bottom: number }; window: { width: number; height: number } }>(
        `(() => { const box = (selector) => { const { left, right, top, bottom } = document.querySelector(selector).getBoundingClientRect(); return { left, right, top, bottom }; }; return { menu: box('${MENU}'), item: box('${OPENER}'), submenu: box('${SUBMENU}'), window: { width: window.innerWidth, height: window.innerHeight } }; })()`,
      );
      // The case's premise: the menu stands at the window's right edge, so the submenu has no room at its right.
      expect(boxes.menu.right).toBeCloseTo(boxes.window.width, 0);
      expect(boxes.submenu.right).toBeCloseTo(boxes.menu.left, 0);
      expect(boxes.submenu.top).toBeCloseTo(boxes.item.top, 0);
      expect([boxes.submenu.left >= 0, boxes.submenu.right <= boxes.window.width, boxes.submenu.top >= 0, boxes.submenu.bottom <= boxes.window.height]).toEqual([true, true, true, true]);
      await escape(SUBMENU);
      await escape();
      await menuGone();
    } finally {
      await app.cdp("Emulation.clearDeviceMetricsOverride");
    }
    await app.until(`window.innerWidth !== ${width}`, "the page at the window's width again");
  });

  it("pins a work item from its menu: its line carries the mark and stands first in the sidebar and in the inbox, and the menu then offers Unpin", async () => {
    await rightPress(line(SIDEBAR, 2));
    await menuShown();
    await pressItem("Pin");
    await menuGone();
    await app.until(`document.querySelector('${line(SIDEBAR, 2)} .line-mark')`, "the pin's mark in the sidebar");
    expect(await marks(SIDEBAR, 2)).toEqual(["Pinned"]);
    expect(await marks(INBOX, 2)).toEqual(["Pinned"]);
    expect(await marks(SIDEBAR, 1)).toEqual([]);
    expect(await order(SIDEBAR)).toEqual([2, 1]);
    expect(await order(INBOX)).toEqual([2, 1]);
    await rightPress(line(INBOX, 2));
    await menuShown();
    expect(await menuItems()).toEqual(items("Unpin"));
    await pressItem("Unpin");
    await app.until(`!document.querySelector('${line(SIDEBAR, 2)} .line-mark')`, "the pin's mark gone");
    expect(await order(SIDEBAR)).toEqual([1, 2]);
    expect(await order(INBOX)).toEqual([1, 2]);
  });

  it("mutes a work item's notifications from its menu: its line carries the mark, and the menu then offers Unmute notifications", async () => {
    await rightPress(line(SIDEBAR, 1));
    await menuShown();
    await pressItem("Mute notifications");
    await app.until(`document.querySelector('${line(SIDEBAR, 1)} .line-mark')`, "the mute's mark in the sidebar");
    expect(await marks(SIDEBAR, 1)).toEqual(["Notifications muted"]);
    expect(await marks(INBOX, 1)).toEqual(["Notifications muted"]);
    await rightPress(line(SIDEBAR, 1));
    await menuShown();
    expect(await menuItems()).toEqual(items("Pin", "Unmute notifications"));
    await escape();
    await menuGone();
  });

  it("renames a work item in the rename dialog: an empty name is refused there, and a name changes the line's title and leaves the branch", async () => {
    await renameTo(1, "");
    expect(await value<string>(`document.getElementById("rename-title").value`)).toBe("");
    await app.click("#rename-submit");
    await says("rename-error", "Give the work item a name.");
    expect(await value<boolean>(`document.getElementById("rename-dialog").open`)).toBe(true);
    await app.click("#rename-cancel");
    await app.until(`!document.getElementById("rename-dialog").open`, "the rename dialog closed");
    expect(await title(SIDEBAR, 1)).toBe("First item");

    await renameTo(1, "Renamed here");
    await says("rename-plan", "The branch becomes owlery/renamed-here.");
    expect(await value<boolean[]>(`[document.getElementById("rename-branch").disabled, document.getElementById("rename-branch").checked]`)).toEqual([false, false]);
    await app.click("#rename-submit");
    await app.until(`!document.getElementById("rename-dialog").open`, "the rename dialog closed");
    await app.until(`document.querySelector('${line(SIDEBAR, 1)} .title').textContent === "Renamed here"`, "the new title in the sidebar");
    expect(await title(INBOX, 1)).toBe("Renamed here");
    expect(git(clone.repo, "branch", "--list", "owlery/*").split("\n").map((name) => name.trim()).filter(Boolean)).toEqual(["+ owlery/first-item", "+ owlery/second-item"]);
  });

  it("renames the branch too where the dialog's choice is taken, and says why the choice cannot be taken for the name the branch already has", async () => {
    await renameTo(2, "Second item");
    await says("rename-plan", "The branch is already owlery/second-item.");
    expect(await value<boolean>(`document.getElementById("rename-branch").disabled`)).toBe(true);
    await app.evaluate(`document.getElementById("rename-title").select()`);
    await app.type("#rename-title", "Third name");
    await says("rename-plan", "The branch becomes owlery/third-name.");
    await app.click("#rename-branch");
    expect(await value<boolean>(`document.getElementById("rename-branch").checked`)).toBe(true);
    await app.click("#rename-submit");
    await app.until(`!document.getElementById("rename-dialog").open`, "the rename dialog closed");
    await app.until(`document.querySelector('${line(SIDEBAR, 2)} .title').textContent === "Third name"`, "the new title in the sidebar");
    expect(git(clone.repo, "branch", "--list", "owlery/*").split("\n").map((name) => name.trim()).filter(Boolean)).toEqual(["+ owlery/first-item", "+ owlery/third-name"]);
    expect(git(join(clone.root, "project", "second-item"), "symbolic-ref", "HEAD").trim()).toBe("refs/heads/owlery/third-name");
  });

  it("closes the rename dialog and says in the status line what git left where another process holds the lock of the repository's config, and clears the line at the next rename", async () => {
    const lock = join(clone.repo, ".git", "config.lock");
    const said = `document.getElementById("status").textContent`;
    const renamed = async (name: string): Promise<void> => {
      await renameTo(2, name);
      await says("rename-plan", `The branch becomes owlery/${name.toLowerCase()}.`);
      await app.click("#rename-branch");
      await app.click("#rename-submit");
      await app.until(`!document.getElementById("rename-dialog").open`, "the rename dialog closed");
      await app.until(`document.querySelector('${line(SIDEBAR, 2)} .title').textContent === ${JSON.stringify(name)}`, "the new title in the sidebar");
    };
    writeFileSync(lock, "");
    try {
      await renamed("Fourth");
      expect(await value<string>(said)).toContain("The branch is now owlery/fourth, but git did not say that it moved the branch's settings in the repository's config: ");
    } finally {
      rmSync(lock);
    }
    await renamed("Fifth");
    expect(await value<string>(said)).not.toContain("The branch is now");
  });

  it("says in the view that the branch's new name in routing.md was not committed where a hook of the repository refuses the commit, with no mark on the work item's line, and no more once a commit on the branch lets the daemon try again (#1873)", async () => {
    const worktree = join(clone.root, "project", "second-item");
    const directory = join(worktree, "agentory", "threads", "1-second-item");
    mkdirSync(directory, { recursive: true });
    writeFileSync(join(worktree, "agentory", "README.md"), `${MARKER}\n`);
    writeFileSync(join(directory, "routing.md"), `| Axis | Answer |\n|---|---|\n| Review | through the review chain |\n| Destination | open the pull request |\n| Branch | ${git(worktree, "symbolic-ref", "--short", "HEAD").trim()} |\n`);
    git(worktree, "add", "agentory");
    git(worktree, "commit", "--quiet", "-m", "chore: declare the routing");
    const hooks = join(clone.base, "refusing-hooks");
    mkdirSync(hooks);
    writeFileSync(join(hooks, "pre-commit"), "#!/bin/sh\necho 'commits are held for the release.' >&2\nexit 1\n", { mode: 0o755 });
    git(clone.repo, "config", "core.hooksPath", hooks);
    try {
      await renameTo(2, "Sixth");
      await says("rename-plan", "The branch becomes owlery/sixth.");
      await app.click("#rename-branch");
      await app.click("#rename-submit");
      await app.until(`!document.getElementById("rename-dialog").open`, "the rename dialog closed");
      await app.click(line(SIDEBAR, 2));
      const owed = "The branch's new name in routing.md was not committed: commits are held for the release. Owlery tries again.";
      await app.until(`document.querySelector("#view-detail .word-owed.failed")?.textContent === ${JSON.stringify(owed)}`, "the sentence of the name whose commit the hook refused");
      expect(await value<string>(`document.querySelector('${line(SIDEBAR, 2)}').textContent`)).not.toContain("not committed");
    } finally {
      git(clone.repo, "config", "--unset", "core.hooksPath");
    }
    // The person commits on the branch, and the pass tries the name again on the head that moved.
    commitFile(worktree, "notes.txt");
    await app.until(`!document.querySelector("#view-detail .word-owed")`, "the view with no name left to commit");
    expect(git(worktree, "log", "-1", "--format=%s").trim()).toBe("chore: name the renamed branch in the work item's routing");
  });

  it("holds no button that adds a repository, and says on hover what the button at the sidebar's top and a repository's two buttons do, each named apart from what it says", async () => {
    expect(await value<boolean>(`document.getElementById("add-repository") === null`)).toBe(true);
    const said = (selector: string): Promise<(string | null)[]> => value(`(() => { const button = document.querySelector(${JSON.stringify(selector)}); return [button.getAttribute("aria-label"), button.title]; })()`);
    expect(await said("#new-work-item")).toEqual(["New work item", NEW_WORK_ITEM_SAYS]);
    const row = rowButtons("project");
    expect(await said(`${repository(1)} .repository-add`)).toEqual([row.add.name, row.add.says]);
    expect(await said(`${repository(1)} .repository-menu`)).toEqual([row.menu.name, row.menu.says]);
  });

  it("opens a repository's menu at a press of the right button on its row, at its … button and at the key M with the keyboard on the row, with its items in order, and returns the keyboard at Escape", async () => {
    await rightPress(`${repository(1)} .fold`);
    await menuShown();
    expect(await menuLabel()).toBe("Menu of project");
    expect(await menuItems()).toEqual(repositoryItems());
    expect(await opener()).toEqual(["Open in", "menu", "false", true]);
    expect(await submenuStands()).toBe(false);
    expect(await itemInFocus()).toBe("Settings");
    await escape();
    await menuGone();
    // The press of the right button folded nothing.
    expect(await value<string | null>(`document.querySelector('${repository(1)} .fold').getAttribute("aria-expanded")`)).toBe("true");
    await app.click(`${repository(1)} .repository-menu`);
    await menuShown();
    expect(await menuLabel()).toBe("Menu of project");
    expect(await menuItems()).toEqual(repositoryItems());
    await escape();
    await menuGone();
    expect(await value<boolean>(`document.activeElement === document.querySelector('${repository(1)} .repository-menu')`)).toBe(true);
    await app.evaluate(`document.querySelector('${repository(1)} .fold').focus()`);
    await press(`${repository(1)} .fold`, "KeyM", 77);
    await menuShown();
    expect(await menuLabel()).toBe("Menu of project");
    await escape();
    await menuGone();
    expect(await value<boolean>(`document.activeElement === document.querySelector('${repository(1)} .fold')`)).toBe(true);
  });

  it("gives every button that shows an icon or a mark alone, and every item of a work item's menu and of a repository's, a description on hover", async () => {
    // A button that holds a drawing or a mark, and no letter, says nothing of itself but through its title.
    const bare = await value<[string, string][]>(`[...document.querySelectorAll("button")].filter((button) => (button.querySelector("svg") || button.textContent.trim() !== "") && !/\\p{L}/u.test(button.textContent)).map((button) => [button.id || button.className, button.title])`);
    expect(bare.map(([name]) => name)).toEqual(expect.arrayContaining(["bell", "refresh-lists", "new-work-item", "icon-button repository-add", "icon-button repository-menu"]));
    expect(bare.filter(([, title]) => title.trim() === "")).toEqual([]);
    const titles = (): Promise<[string, string][]> => value(`[...document.querySelectorAll('${MENU} [role="menuitem"]')].map((item) => [item.textContent, item.title])`);
    await rightPress(line(SIDEBAR, 1));
    await menuShown();
    const ofWorkItem = await titles();
    await escape();
    await menuGone();
    await app.click(`${repository(1)} .repository-menu`);
    await menuShown();
    const ofRepository = await titles();
    await escape();
    await menuGone();
    expect([ofWorkItem.length, ofRepository.length]).toEqual([items().length, repositoryItems().length]);
    for (const [label, title] of [...ofWorkItem, ...ofRepository]) {
      expect(title.trim(), label).not.toBe("");
      expect(title, label).not.toBe(label);
    }
  });

  it("changes a work item's route from Route… of its menu: the dialog says a repository is not on the Owl Chain and shows a refused plan, each with no field and Change off; on the Owl Chain it opens with the form's fields, a refusal stands in it, and Change with grounds closes it; the view says the change was not committed while a hook of the repository refuses commits, and once a commit on the branch moves its head the daemon declares the work item's directory with the new route and the grounds, and the view's route is the change (scenario 6)", async () => {
    // The base holds the records place, so the work item's directory can be declared in its worktree.
    mkdirSync(join(routed.repo, "agentory"));
    writeFileSync(join(routed.repo, "agentory", "README.md"), `${MARKER}\n`);
    git(routed.repo, "add", "agentory");
    git(routed.repo, "commit", "--quiet", "-m", "chore: the records place");
    const name = "Routed item";
    const id = await create(name, routed.repo);
    type Stored = { title: string; worktree: string; route?: unknown; routeChange: unknown };
    const stored = (): Stored | undefined => (JSON.parse(readFileSync(join(app.userData, "run", "repositories.json"), "utf8")) as { repositories: { workItems: Stored[] }[] }).repositories.flatMap((each) => each.workItems).find((item) => item.title === name);
    // The repository was on no Owl Chain at the creation, so the form offered no route and the work item stores none.
    expect(stored()?.route ?? null).toBeNull();
    const worktree = stored()?.worktree ?? "";
    /** What the view's fact "Route" says, and null where the view holds no such fact. */
    const routeFact = (): Promise<string | null> => value(`[...document.querySelectorAll("#view-fact-list dt")].find((term) => term.textContent === "Route")?.nextElementSibling?.textContent ?? null`);
    expect(await routeFact()).toBeNull();
    const options = (menu: string): Promise<string[]> => value(`[...document.getElementById(${JSON.stringify(menu)}).options].map((option) => option.value + " | " + option.label)`);
    /** Opens the route dialog from "Route…" of the work item's menu in the sidebar. */
    const openRoute = async (): Promise<void> => {
      await rightPress(line(SIDEBAR, id));
      await menuShown();
      expect(await menuItems()).toEqual(items());
      await pressItem("Route…");
      await menuGone();
      await dialogOpen("route-dialog");
    };
    /** Whether the route dialog's fields stand, what it says in their place, and whether Change is off. */
    const dialogParts = (): Promise<[boolean, string, boolean]> => value(`[!document.getElementById("route-fields").hidden, document.getElementById("route-says").hidden ? "" : document.getElementById("route-says").textContent, document.getElementById("route-submit").disabled]`);
    await openRoute();
    await app.until(`!document.getElementById("route-says").hidden`, "the route dialog's sentence, once the plan of the work item's repository answered");
    expect(await dialogParts()).toEqual([false, "This repository is not on the Owl Chain, so its work items have no route.", true]);
    await app.click("#route-cancel");
    await dialogClosed("route-dialog");
    // With the repository's folder moved away, the daemon refuses the plan, and the dialog shows the refusal.
    renameSync(routed.repo, `${routed.repo}-moved-away`);
    try {
      await openRoute();
      await app.until(`document.getElementById("route-error").textContent !== ""`, "the refusal of the plan in the route dialog");
      expect(await dialogParts()).toEqual([false, "", true]);
      await app.click("#route-cancel");
      await dialogClosed("route-dialog");
    } finally {
      renameSync(`${routed.repo}-moved-away`, routed.repo);
    }
    // Owlery's workflow stands in the repository's main checkout, committed or not, so it is on the Owl Chain.
    mkdirSync(join(routed.repo, ".github", "workflows"), { recursive: true });
    writeFileSync(join(routed.repo, ".github", "workflows", "owlery-inspection.yml"), "name: inspection\n");
    await openRoute();
    await app.until(`!document.getElementById("route-fields").hidden`, "the route dialog's fields, once the plan of the work item's repository answered");
    expect(await dialogParts()).toEqual([true, "", false]);
    expect(await value<string[]>(`["route-head", "route-route-hint", "route-destination-hint", "route-cancel", "route-submit"].map((id) => document.getElementById(id).textContent)`)).toEqual([
      `Route ${name}`,
      "Review rounds, the broad gate, and an inspection by an agent that built none of the work.",
      "Owlery opens the pull request once the inspection is cleared.",
      "Cancel",
      "Change",
    ]);
    // The field Why, with what Owlery does of its words under it, and the keyboard in it.
    expect(await value<[string, string, boolean]>(`(() => { const why = document.getElementById("route-why"); const label = why.closest("label"); return [label.firstChild.textContent.trim(), label.nextElementSibling.textContent, document.activeElement === why]; })()`)).toEqual(["Why", "Owlery writes this into routing.md with the change.", true]);
    expect(await value<string[]>(`[document.getElementById("route-route").value, document.getElementById("route-destination").value]`)).toEqual(["whole", "pull-request"]);
    expect(await options("route-route")).toEqual(["whole | Whole Owl Chain", "left | Leave it to the orchestrator", "inspection | Inspection only", "review | Review only", "direct | Direct, no records"]);
    // The base is the repository's main, its default branch, which the person merges, so no merge is offered.
    expect(await options("route-destination")).toEqual(["pull-request | Open the pull request", "stop | Stop at the branch"]);
    // The daemon refuses a change with no grounds, and the refusal stands in the dialog.
    await app.click("#route-submit");
    await says("route-error", "Say why the route changes.");
    expect(await value<boolean>(`document.getElementById("route-dialog").open`)).toBe(true);
    // A hook of the repository refuses every commit, as a person's hook can.
    const hooks = join(routed.base, "hooks");
    mkdirSync(hooks);
    writeFileSync(join(hooks, "pre-commit"), "#!/bin/sh\necho 'commits are held for the release' >&2\nexit 1\n", { mode: 0o755 });
    git(routed.repo, "config", "core.hooksPath", hooks);
    const grounds = "The diff is one file of copy.";
    try {
      await value(`void (() => { const menu = document.getElementById("route-route"); menu.value = "inspection"; menu.dispatchEvent(new Event("change", { bubbles: true })); })()`);
      expect(await value<string>(`document.getElementById("route-route-hint").textContent`)).toBe(ROUTE_OPTIONS.find((option) => option.value === "inspection")?.hint);
      await typeOver("route-why", grounds);
      await app.click("#route-submit");
      await dialogClosed("route-dialog");
      // The view says the change was not committed, with git's words, while the route it shows is the person's answer the daemon stores.
      const owed = `(document.querySelector("#view-detail .word-owed.route-owed.failed")?.textContent ?? "")`;
      await app.until(`${owed}.startsWith("Your change of the route was not committed: ") && ${owed}.includes("commits are held for the release") && ${owed}.endsWith(" Owlery tries again.")`, "the sentence of the change whose commit the hook refused");
      expect(await routeFact()).toBe("Inspection only");
      expect(stored()?.route).toMatchObject({ route: "inspection", destination: "pull-request" });
      expect(stored()?.routeChange).toMatchObject({ grounds });
      // The failed declaration left nothing in the worktree.
      expect(git(worktree, "status", "--porcelain")).toBe("");
    } finally {
      git(routed.repo, "config", "--unset", "core.hooksPath");
    }
    // The person commits on the branch, and the pass tries the change again on the head that moved.
    const moved = commitFile(worktree, "notes.txt");
    await app.until(`!document.querySelector("#view-detail .route-owed")`, "the view with no change of the route left to commit");
    expect(git(worktree, "log", "--format=%s", `${moved}~1..HEAD`).trim().split("\n")).toEqual(["chore: declare the work item's routing", "add notes.txt"]);
    const [routing = ""] = git(worktree, "show", "--name-only", "--format=", "HEAD").trim().split("\n");
    expect(routing).toMatch(/^agentory\/threads\/\d+-routed-item\/routing\.md$/);
    const written = readFileSync(join(worktree, routing), "utf8");
    expect(written).toContain("in the work item's view of Owlery's window");
    expect(written).toContain(`Grounds: ${grounds}`);
    expect(stored()?.routeChange).toBeNull();
    expect(await routeFact()).toBe("Inspection only");
  });

  it("holds no Copy branch name in the menu of a work item with no branch yet", async () => {
    const id = await create("No branch here", fifth.repo, true);
    await rightPress(line(SIDEBAR, id));
    await menuShown();
    expect(await menuItems()).toEqual(["Rename", "Route…", "Open in", "Copy path", "Pin", "Mute notifications", "Archive", "Delete"]);
    await escape();
    await menuGone();
    expect(git(fifth.repo, "for-each-ref", "--format=%(refname)", "refs/heads")).toBe("refs/heads/main\n");
  });
});
