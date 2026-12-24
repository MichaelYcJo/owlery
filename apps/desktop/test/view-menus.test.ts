// layer: logic
import { describe, expect, it } from "vitest";
import { NEW_WORK_ITEM_SAYS, REGISTER_ONLY_SAYS, rowButtons } from "../src/renderer/view/form";
import { type MenuEntry, menuKey, menuTarget, repositoryMenu, submenuPlace, workItemMenu } from "../src/renderer/view/menus";
import { checkButton, earlierButton } from "../src/renderer/view/records";
import { tabMenu } from "../src/renderer/view/stage";
import type { Repository } from "../src/shared/protocol-repository";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { LOGIN, MARKED_TABS, plain, PROJECT, SHELL_TABS } from "./view-fixtures";

describe("menuKey", () => {
  const FREE = { dialogOpen: false, menuOpen: false, inField: false };
  const key = (code: string, held: { shift?: boolean; modified?: boolean } = {}) => ({ code, shift: false, modified: false, ...held });

  it("reads M alone, by its place on the keyboard, and F10 with Shift, as the key that opens a menu", () => {
    expect(menuKey(key("KeyM"), FREE)).toBe(true);
    expect(menuKey(key("F10", { shift: true }), FREE)).toBe(true);
  });

  it("reads neither M with Shift nor F10 alone, no other key, and no key with the Command, the Control or the Option key held", () => {
    expect(menuKey(key("KeyM", { shift: true }), FREE)).toBe(false);
    expect(menuKey(key("F10"), FREE)).toBe(false);
    expect(menuKey(key("KeyN"), FREE)).toBe(false);
    expect(menuKey(key("F9", { shift: true }), FREE)).toBe(false);
    expect(menuKey(key("KeyM", { modified: true }), FREE)).toBe(false);
    expect(menuKey(key("F10", { shift: true, modified: true }), FREE)).toBe(false);
  });

  it("reads neither in a field, with a dialog open or with a menu open", () => {
    for (const pressed of [key("KeyM"), key("F10", { shift: true })]) {
      expect(menuKey(pressed, { ...FREE, inField: true })).toBe(false);
      expect(menuKey(pressed, { ...FREE, dialogOpen: true })).toBe(false);
      expect(menuKey(pressed, { ...FREE, menuOpen: true })).toBe(false);
    }
  });
});

describe("menuTarget", () => {
  it("gives the work item of the line the keyboard is on, whatever line is selected", () => {
    expect(menuTarget({ workItem: 4 }, 7)).toEqual({ workItem: 4 });
    expect(menuTarget({ workItem: 4 }, undefined)).toEqual({ workItem: 4 });
  });

  it("gives the repository of the row the keyboard is on", () => {
    expect(menuTarget({ repository: 2 }, 7)).toEqual({ repository: 2 });
  });

  it("gives the selected line's work item where the keyboard is on neither, and nothing where no list is in front or it has no line", () => {
    expect(menuTarget({}, 7)).toEqual({ workItem: 7 });
    expect(menuTarget({}, undefined)).toBeNull();
  });
});

const APPS = [
  { name: "Zed", kind: "editor" as const },
  { name: "Warp", kind: "terminal" as const },
];
/** Two groups of a repository, in the order they were made. */
const GROUPS = [
  { id: 7, name: "Later" },
  { id: 8, name: "Drafts" },
];

/** The "Open in" entry of a menu, as `plain` reads it, for a folder and the apps of `APPS`. */
const openIn = (folder: string) => ({
  label: "Open in",
  opens: [
    { label: "Finder", action: { do: "open", folder, app: null }, divides: false },
    { label: "Zed", action: { do: "open", folder, app: "Zed" }, divides: false },
    { label: "Warp", action: { do: "open", folder, app: "Warp" }, divides: false },
  ],
  divides: true,
});
/** The labels of the items an entry's submenu holds, or nothing where the entry opens none. */
const opened = (entries: readonly MenuEntry[], label: string): string[] | undefined => entries.flatMap((entry) => (entry.label === label && "opens" in entry ? [entry.opens.map((item) => item.label)] : []))[0];

describe("workItemMenu", () => {
  it("holds, in this order, Rename, Route…, Open in, the two copies, Pin, Mute notifications, Archive and Delete, each with what its press does, and Open in with no action of its own and a submenu of Finder and each installed app", () => {
    expect(plain(workItemMenu(LOGIN, APPS, []))).toEqual([
      { label: "Rename", action: { do: "rename", id: 1 }, divides: false },
      { label: "Route…", action: { do: "route", id: 1 }, divides: false },
      openIn("/w/project/fix-the-login-bug"),
      { label: "Copy path", action: { do: "copy", text: "/w/project/fix-the-login-bug" }, divides: true },
      { label: "Copy branch name", action: { do: "copy", text: "owlery/fix-the-login-bug" }, divides: false },
      { label: "Pin", action: { do: "set", id: 1, pinned: true }, divides: true },
      { label: "Mute notifications", action: { do: "set", id: 1, muted: true }, divides: false },
      { label: "Archive", action: { do: "archive", id: 1 }, divides: true },
      { label: "Delete", action: { do: "delete", id: 1 }, divides: false },
    ]);
  });

  it("offers Finder alone where no app is installed", () => {
    const menu = workItemMenu(LOGIN, [], []);
    expect(menu.map((item) => item.label)).toEqual(["Rename", "Route…", "Open in", "Copy path", "Copy branch name", "Pin", "Mute notifications", "Archive", "Delete"]);
    expect(opened(menu, "Open in")).toEqual(["Finder"]);
    expect(opened(workItemMenu({ ...LOGIN, archivedAt: 50 }, [], []), "Open in")).toEqual(["Finder"]);
  });

  it("offers Unpin for a pinned work item and Unmute notifications for a muted one", () => {
    const items = plain(workItemMenu({ ...LOGIN, pinned: true, muted: true }, [], []));
    expect(items.slice(-4, -2)).toEqual([
      { label: "Unpin", action: { do: "set", id: 1, pinned: false }, divides: true },
      { label: "Unmute notifications", action: { do: "set", id: 1, muted: false }, divides: false },
    ]);
  });

  it("holds, between Mute notifications and Archive, Move to for each group of the work item's repository but its own, in the groups' order, and Move out of where it stands in one, each with what its press sets", () => {
    const moves = (workItem: WorkItem) => plain(workItemMenu(workItem, [], GROUPS)).slice(7, -2);
    expect(moves(LOGIN)).toEqual([
      { label: "Move to Later", action: { do: "set", id: 1, groupId: 7 }, divides: true },
      { label: "Move to Drafts", action: { do: "set", id: 1, groupId: 8 }, divides: false },
    ]);
    expect(moves({ ...LOGIN, groupId: 7 })).toEqual([
      { label: "Move to Drafts", action: { do: "set", id: 1, groupId: 8 }, divides: true },
      { label: "Move out of Later", action: { do: "set", id: 1, groupId: null }, divides: false },
    ]);
    // In the one group its repository has, it can move nowhere but out.
    expect(plain(workItemMenu({ ...LOGIN, groupId: 8 }, [], [{ id: 8, name: "Drafts" }])).slice(7, -2)).toEqual([{ label: "Move out of Drafts", action: { do: "set", id: 1, groupId: null }, divides: true }]);
    // A group the repository does not hold is one it cannot be moved out of by name: it is offered every group.
    expect(moves({ ...LOGIN, groupId: 99 }).map((item) => item.label)).toEqual(["Move to Later", "Move to Drafts"]);
    // The items around them stand as they do without a group.
    expect(workItemMenu(LOGIN, [], GROUPS).map((item) => item.label)).toEqual(["Rename", "Route…", "Open in", "Copy path", "Copy branch name", "Pin", "Mute notifications", "Move to Later", "Move to Drafts", "Archive", "Delete"]);
  });

  it("holds Account… after Rename and Route… where the window offers a choice of account, which opens the dialog of the work item's account, and none where it offers none or the work item is archived", () => {
    expect(plain(workItemMenu(LOGIN, [], [], true)).slice(0, 3)).toEqual([
      { label: "Rename", action: { do: "rename", id: 1 }, divides: false },
      { label: "Route…", action: { do: "route", id: 1 }, divides: false },
      { label: "Account…", action: { do: "account", id: 1 }, divides: false },
    ]);
    expect(workItemMenu(LOGIN, [], [], false).map((item) => item.label)).not.toContain("Account…");
    expect(workItemMenu({ ...LOGIN, archivedAt: 50 }, [], [], true).map((item) => item.label)).not.toContain("Account…");
  });

  it("holds no Copy branch name for a work item with no branch yet, and says that Delete removes the worktree alone where Owlery did not make the branch, which a daemon of an earlier build made for every work item", () => {
    const deletes = (workItem: WorkItem) => workItemMenu(workItem, [], []).find((entry) => entry.label === "Delete")?.description;
    const none: WorkItem = { ...LOGIN, branch: null, ownsBranch: false };
    expect(workItemMenu(none, [], []).map((item) => item.label)).toEqual(["Rename", "Route…", "Open in", "Copy path", "Pin", "Mute notifications", "Archive", "Delete"]);
    expect(workItemMenu({ ...none, archivedAt: 50 }, [], []).map((item) => item.label)).toEqual(["Restore", "Open in", "Copy path", "Delete"]);
    const worktreeAlone = "Remove the work item's worktree from disk, after a dialog names what would be lost. Nothing on a remote is removed.";
    const withBranch = "Remove the work item's worktree and its local branch from disk, after a dialog names what would be lost. Nothing on a remote is removed.";
    const { ownsBranch: _owns, ...old } = LOGIN;
    expect([deletes(none), deletes({ ...LOGIN, ownsBranch: false }), deletes({ ...LOGIN, ownsBranch: true }), deletes(old)]).toEqual([worktreeAlone, worktreeAlone, withBranch, withBranch]);
  });

  it("holds Route… after Rename for a work item that is not archived, said to change its stages and where its run ends with why, and none on an archived work item's menu (scenario 6)", () => {
    const route = workItemMenu(LOGIN, [], []).find((entry) => entry.label === "Route…");
    expect(route).toEqual({ label: "Route…", description: "Change the stages that run for this work item and where its run ends, with why.", action: { do: "route", id: 1 }, divides: false });
    expect(workItemMenu({ ...LOGIN, archivedAt: 50 }, [], [], true).map((item) => item.label)).not.toContain("Route…");
  });

  it("says that Rename makes the branch of a work item with no branch yet, keeps the name of a branch Owlery did not make, and renames a branch Owlery made where it was never pushed, which a daemon of an earlier build made for every work item", () => {
    const renames = (workItem: WorkItem) => workItemMenu(workItem, [], []).find((entry) => entry.label === "Rename")?.description;
    const { ownsBranch: _owns, ...old } = LOGIN;
    const owned = "Give the work item another name, and its branch too where the branch was never pushed.";
    expect([renames({ ...LOGIN, branch: null, ownsBranch: false }), renames({ ...LOGIN, ownsBranch: false }), renames({ ...LOGIN, ownsBranch: true }), renames(old)]).toEqual([
      "Give the work item another name, and make its branch from that name.",
      "Give the work item another name. Its branch keeps its name, since Owlery did not make it.",
      owned,
      owned,
    ]);
  });

  it("holds, after Open in, the item that opens the issue a work item was picked from on GitHub, on an archived work item's menu too, and none for a work item with no issue", () => {
    const picked: WorkItem = { ...LOGIN, issue: { number: 50, title: "A work item cannot start from a GitHub issue", url: "https://github.com/owner/project/issues/50" } };
    const item = { label: "Open issue #50 on GitHub", action: { do: "link", url: "https://github.com/owner/project/issues/50" }, divides: false };
    expect(plain(workItemMenu(picked, APPS, [])).slice(2, 4)).toEqual([openIn("/w/project/fix-the-login-bug"), item]);
    expect(workItemMenu(picked, [], []).find((entry) => entry.label === "Open issue #50 on GitHub")?.description).toBe("Open https://github.com/owner/project/issues/50 in the browser.");
    expect(plain(workItemMenu({ ...picked, archivedAt: 50 }, APPS, [])).slice(1, 3)).toEqual([openIn("/w/project/fix-the-login-bug"), item]);
    expect(workItemMenu({ ...LOGIN, issue: null }, [], []).map((entry) => entry.label)).toEqual(workItemMenu(LOGIN, [], []).map((entry) => entry.label));
    expect(workItemMenu(LOGIN, [], []).some((entry) => entry.label.startsWith("Open issue"))).toBe(false);
  });

  it("holds for an archived work item, in this order, Restore, Open in with its submenu of Finder and each installed app, the two copies and Delete: no rename, no pin, no mute, no group and no archive", () => {
    expect(plain(workItemMenu({ ...LOGIN, pinned: true, archivedAt: 50 }, APPS, GROUPS))).toEqual([
      { label: "Restore", action: { do: "restore", id: 1 }, divides: false },
      openIn("/w/project/fix-the-login-bug"),
      { label: "Copy path", action: { do: "copy", text: "/w/project/fix-the-login-bug" }, divides: true },
      { label: "Copy branch name", action: { do: "copy", text: "owlery/fix-the-login-bug" }, divides: false },
      { label: "Delete", action: { do: "delete", id: 1 }, divides: true },
    ]);
  });

  it("holds for an archived work item whose folder an archive removed, in this order, Restore, the issue's item where it was picked from one, Copy branch name where it has a branch and Delete, with a rule above each but the first, and no Open in and no Copy path; and as before where the folder was kept, where a daemon of an earlier build sends no word of it and where the work item is not archived (M1, M2)", () => {
    const removed: WorkItem = { ...LOGIN, archivedAt: 50, folderRemoved: 50, issue: { number: 50, title: "A work item cannot start from a GitHub issue", url: "https://github.com/owner/project/issues/50" } };
    const restore = { label: "Restore", action: { do: "restore", id: 1 }, divides: false };
    const link = { label: "Open issue #50 on GitHub", action: { do: "link", url: "https://github.com/owner/project/issues/50" }, divides: true };
    const copy = { label: "Copy branch name", action: { do: "copy", text: "owlery/fix-the-login-bug" }, divides: true };
    const remove = { label: "Delete", action: { do: "delete", id: 1 }, divides: true };
    expect(plain(workItemMenu(removed, APPS, GROUPS))).toEqual([restore, link, copy, remove]);
    expect(plain(workItemMenu({ ...removed, issue: null }, APPS, GROUPS))).toEqual([restore, copy, remove]);
    expect(plain(workItemMenu({ ...removed, issue: null, branch: null }, APPS, GROUPS))).toEqual([restore, remove]);
    const { folderRemoved: _, ...earlier } = removed;
    for (const kept of [{ ...removed, folderRemoved: null }, earlier as WorkItem]) expect(workItemMenu(kept, APPS, GROUPS).map((entry) => entry.label)).toEqual(["Restore", "Open in", "Open issue #50 on GitHub", "Copy path", "Copy branch name", "Delete"]);
    expect(workItemMenu({ ...removed, archivedAt: null }, APPS, [])).toEqual(workItemMenu({ ...removed, archivedAt: null, folderRemoved: null }, APPS, []));
  });

  it("says that an archive keeps the folder or removes it with its work kept, and that a restore of a work item whose folder an archive removed puts the folder back and runs the setup again", () => {
    const described = (workItem: WorkItem, label: string): string | undefined => workItemMenu(workItem, [], []).find((entry) => entry.label === label)?.description;
    expect(described(LOGIN, "Archive")).toBe("Take the work item off the lists and end its sessions. Its dialog can remove its folder to free the disk, with its work kept for a restore, or keep the folder. Its branch stays on disk.");
    expect(described({ ...LOGIN, archivedAt: 50 }, "Restore")).toBe("Put the work item back among the repository's work items, with the panes it had.");
    expect(described({ ...LOGIN, archivedAt: 50, folderRemoved: 50 }, "Restore")).toBe("Put the work item's folder back as it was, run its setup again, and put the work item back among the repository's work items, after a dialog names what comes back.");
  });
});

describe("repositoryMenu", () => {
  it("holds, in this order, Settings, Change icon, Records and check…, Show archived work items, New group, Open in, Copy path, Copy ledger as Markdown, Hide from sidebar and Remove, each with what its press does, and Open in with no action of its own and a submenu of Finder and each installed app on the repository's folder", () => {
    expect(plain(repositoryMenu(PROJECT, APPS))).toEqual([
      { label: "Settings", action: { do: "settings", id: 1 }, divides: false },
      { label: "Change icon", action: { do: "icon", id: 1 }, divides: false },
      { label: "Records and check…", action: { do: "records", id: 1 }, divides: false },
      { label: "Show archived work items", action: { do: "archived", id: 1 }, divides: true },
      { label: "New group", action: { do: "group", id: 1 }, divides: false },
      openIn("/r/project"),
      { label: "Copy path", action: { do: "copy", text: "/r/project" }, divides: true },
      { label: "Copy ledger as Markdown", action: { do: "ledger", id: 1 }, divides: false },
      { label: "Hide from sidebar", action: { do: "hide", id: 1 }, divides: true },
      { label: "Remove", action: { do: "remove", id: 1 }, divides: false },
    ]);
  });

  it("offers Finder alone where no app is installed", () => {
    const menu = repositoryMenu(PROJECT, []);
    expect(menu.map((item) => item.label)).toEqual(["Settings", "Change icon", "Records and check…", "Show archived work items", "New group", "Open in", "Copy path", "Copy ledger as Markdown", "Hide from sidebar", "Remove"]);
    expect(opened(menu, "Open in")).toEqual(["Finder"]);
  });

  it("says that Copy ledger as Markdown puts the repository's ledger on the clipboard as one document and takes it nowhere else (#76 A10)", () => {
    expect(repositoryMenu(PROJECT, []).find((item) => item.label === "Copy ledger as Markdown")?.description).toBe("Put the cost of each stage and the findings of each round of this repository's work items on the clipboard, as one Markdown document. Nothing is sent anywhere else.");
  });

  it("offers no Records and check… for a repository of a daemon of an earlier build, which sends no records", () => {
    const { records: _, ...earlier } = PROJECT;
    expect(repositoryMenu(earlier as Repository, []).map((item) => item.label)).toEqual(["Settings", "Change icon", "Show archived work items", "New group", "Open in", "Copy path", "Copy ledger as Markdown", "Hide from sidebar", "Remove"]);
  });

  it("offers Shared workflows… after Records and check… where the repository holds a records root, and not where it holds none or the daemon sends no records (Scope item 5 of #351)", () => {
    const rooted: Repository = { ...PROJECT, records: { root: "agentory", check: null, broadGate: null } };
    expect(plain(repositoryMenu(rooted, [])).slice(2, 4)).toEqual([
      { label: "Records and check…", action: { do: "records", id: 1 }, divides: false },
      { label: "Shared workflows…", action: { do: "adoptions", id: 1 }, divides: false },
    ]);
    expect(repositoryMenu(rooted, []).find((item) => item.label === "Shared workflows…")?.description).toBe("Adopt a workflow or an inspector module another repository shares, update a copy, and see the address this repository's own are adopted by.");
    const { records: _, ...earlier } = PROJECT;
    for (const without of [PROJECT, earlier as Repository]) expect(repositoryMenu(without, []).some((item) => item.label === "Shared workflows…")).toBe(false);
  });

  it("offers Open a release… after Shared workflows… where the repository holds a records root, which the work items a release hands over need, and not where it holds none or the daemon sends no records (#919)", () => {
    const rooted: Repository = { ...PROJECT, records: { root: "agentory", check: null, broadGate: null } };
    expect(plain(repositoryMenu(rooted, [])).slice(3, 5)).toEqual([
      { label: "Shared workflows…", action: { do: "adoptions", id: 1 }, divides: false },
      { label: "Open a release…", action: { do: "release", id: 1 }, divides: false },
    ]);
    expect(repositoryMenu(rooted, []).find((item) => item.label === "Open a release…")?.description).toBe("Cut a release branch, take or make its milestone on GitHub, and hand over issues of a milestone as the release's work items.");
    const { records: _, ...earlier } = PROJECT;
    for (const without of [PROJECT, earlier as Repository]) expect(repositoryMenu(without, []).some((item) => item.label === "Open a release…")).toBe(false);
  });

  it("offers Settle the records… after Open a release… where the repository holds a records root, and not where it holds none or the daemon sends no records (A11 of #139)", () => {
    const rooted: Repository = { ...PROJECT, records: { root: "agentory", check: null, broadGate: null } };
    expect(plain(repositoryMenu(rooted, [])).slice(4, 7)).toEqual([
      { label: "Open a release…", action: { do: "release", id: 1 }, divides: false },
      { label: "Settle the records…", action: { do: "settle", id: 1 }, divides: false },
      { label: "Show archived work items", action: { do: "archived", id: 1 }, divides: true },
    ]);
    expect(repositoryMenu(rooted, []).find((item) => item.label === "Settle the records…")?.description).toBe("See which work items' records a settle removes and which it keeps with why, and remove them in one commit you read first.");
    const { records: _, ...earlier } = PROJECT;
    for (const without of [PROJECT, earlier as Repository]) expect(repositoryMenu(without, []).some((item) => item.label === "Settle the records…")).toBe(false);
  });
});

describe("a description on hover", () => {
  it("gives every entry of a work item's menu, of a repository's menu and of a pane's tab's menu, and every item of a submenu and of a row, a description that is not empty and is not its label, and no two entries of one menu or of one submenu the same one", () => {
    const menus = [workItemMenu(LOGIN, APPS, []), workItemMenu({ ...LOGIN, pinned: true, muted: true }, APPS, []), repositoryMenu(PROJECT, APPS), workItemMenu({ ...LOGIN, archivedAt: 50 }, APPS, []), workItemMenu({ ...LOGIN, groupId: 7 }, APPS, GROUPS), workItemMenu(LOGIN, APPS, GROUPS), tabMenu(SHELL_TABS[1]!, SHELL_TABS), tabMenu(MARKED_TABS[1]!, MARKED_TABS)];
    // Each submenu, and each row, is read as a menu of its own, after the menus.
    const submenus = menus.flatMap((menu) => menu.flatMap((entry): (readonly { label: string; description: string }[])[] => ("opens" in entry ? [entry.opens] : "row" in entry ? [entry.row] : [])));
    for (const menu of [...menus, ...submenus]) {
      for (const { label, description } of menu) {
        expect(description.trim(), label).not.toBe("");
        expect(description, label).not.toBe(label);
        // A sentence, and not the label with a full stop.
        expect(description.endsWith("."), label).toBe(true);
        expect(description.toLowerCase(), label).not.toBe(`${label.toLowerCase()}.`);
      }
      expect(new Set(menu.map(({ description }) => description)).size).toBe(menu.length);
    }
    expect(menus.map((menu) => menu.length)).toEqual([9, 9, 10, 5, 11, 11, 3, 5]);
    expect(submenus.map((submenu) => submenu.length)).toEqual([3, 3, 3, 3, 3, 3, 4]);
  });
});

describe("submenuPlace", () => {
  const WINDOW = { width: 800, height: 600 };
  const SIZE = { width: 200, height: 120 };

  it("puts the submenu's left edge at the menu's right edge and its top edge at the item's, where the window has room at the menu's right, to the last pixel", () => {
    expect(submenuPlace({ left: 100, right: 300 }, 50, SIZE, WINDOW)).toEqual({ left: 300, top: 50 });
    expect(submenuPlace({ left: 400, right: 600 }, 0, SIZE, WINDOW)).toEqual({ left: 600, top: 0 });
  });

  it("puts the submenu's right edge at the menu's left edge where the window has no room at the menu's right and has room at its left", () => {
    expect(submenuPlace({ left: 401, right: 601 }, 50, SIZE, WINDOW)).toEqual({ left: 201, top: 50 });
    expect(submenuPlace({ left: 600, right: 800 }, 50, SIZE, WINDOW)).toEqual({ left: 400, top: 50 });
    expect(submenuPlace({ left: 200, right: 400 }, 50, SIZE, { width: 500, height: 600 })).toEqual({ left: 0, top: 50 });
  });

  it("moves the submenu inside the window, over part of the menu, where neither side has room, and to the window's left edge where the window is narrower than the submenu", () => {
    expect(submenuPlace({ left: 150, right: 350 }, 50, SIZE, { width: 500, height: 600 })).toEqual({ left: 300, top: 50 });
    expect(submenuPlace({ left: 0, right: 150 }, 50, SIZE, { width: 150, height: 600 })).toEqual({ left: 0, top: 50 });
  });

  it("moves the submenu up where its bottom edge would pass the window's, and never above the window's top", () => {
    expect(submenuPlace({ left: 100, right: 300 }, 480, SIZE, WINDOW)).toEqual({ left: 300, top: 480 });
    expect(submenuPlace({ left: 100, right: 300 }, 550, SIZE, WINDOW)).toEqual({ left: 300, top: 480 });
    expect(submenuPlace({ left: 100, right: 300 }, 550, { width: 200, height: 700 }, WINDOW)).toEqual({ left: 300, top: 0 });
  });

  it("says of the button at the sidebar's top, of a repository's two buttons and of the form's choice what each does, and tells registering a repository from creating a work item", () => {
    expect(NEW_WORK_ITEM_SAYS).toBe("Create a work item: a new worktree in a repository, on a branch picked in the form or made later. The form can also register a repository alone.");
    expect(REGISTER_ONLY_SAYS).toBe("Add the repository to the sidebar without creating a work item, a branch or a worktree.");
    expect(rowButtons("the project")).toEqual({
      add: { name: "New work item in the project", says: "Create a work item in the project: a new worktree." },
      menu: { name: "Menu of the project", says: "Open the menu of the project: its settings, its icon, hiding it and removing it." },
    });
  });

  it("names the button of a repository's older check by the word Check and the version, and says to a pointer and to a screen reader whose check it is, that it is older than this app, and that a press opens the commit that moves it", () => {
    expect(checkButton("the project", "0.0.4")).toEqual({ label: "Check 0.0.4", says: "The pull request check of the project is Owlery 0.0.4's, older than this app. Open to read the commit that moves it." });
  });

  it("names the button of a repository whose records stand in the earlier form, and says to a pointer and to a screen reader where they stand, that Owlery reads none of them, and that a press opens the commit that moves them", () => {
    expect(earlierButton("the project", "seal")).toEqual({
      label: "Records in the earlier form",
      says: "The work records of the project stand in `seal/`, in the earlier form of the records, which Owlery reads no record of and runs no chain on. Open to read the commit that moves them to AICD's forms.",
    });
  });
});
