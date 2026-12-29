// layer: logic
import { describe, expect, it } from "vitest";
import { inboxGroups, workItemEntries } from "../src/renderer/view/line";
import { archivedHead, archivedIn, commandKey, emptyList, emptySidebar, filterChoices, filterMark, hiddenRepositories, historyLines, inboxKey, keyHints, markRanges, matchCount, matchSentence, matchWorkItems, moveGroup, moveSelection, pinnedFirst, selectedLine, sidebarTree } from "../src/renderer/view/lists";
import type { Decision } from "../src/shared/protocol-decisions";
import type { Repository } from "../src/shared/protocol-repository";
import type { WorkItem } from "../src/shared/protocol-work-item";
import { KINDS, LOGIN, PROJECT, SEARCH, session } from "./view-fixtures";

describe("selectedLine", () => {
  it("keeps the selected work item while it is listed, wherever its line now stands", () => {
    expect(selectedLine([4, 7, 2], 2)).toBe(2);
  });

  it("gives the first line where nothing is selected or the selected work item is no longer listed", () => {
    expect(selectedLine([4, 7, 2], undefined)).toBe(4);
    expect(selectedLine([4, 7, 2], 9)).toBe(4);
  });

  it("gives nothing where the inbox has no line", () => {
    expect(selectedLine([], 4)).toBeUndefined();
    expect(selectedLine([], undefined)).toBeUndefined();
  });
});

describe("moveSelection", () => {
  it("selects the next line and the one before, in the order the lines are displayed", () => {
    expect(moveSelection([4, 7, 2], 4, "next")).toBe(7);
    expect(moveSelection([4, 7, 2], 7, "next")).toBe(2);
    expect(moveSelection([4, 7, 2], 2, "previous")).toBe(7);
  });

  it("stops at each end of the list", () => {
    expect(moveSelection([4, 7, 2], 2, "next")).toBe(2);
    expect(moveSelection([4, 7, 2], 4, "previous")).toBe(4);
  });

  it("moves from the first line where the selected work item is no longer listed", () => {
    expect(moveSelection([4, 7, 2], 9, "next")).toBe(7);
    expect(moveSelection([4, 7, 2], undefined, "previous")).toBe(4);
  });

  it("selects nothing where the inbox has no line", () => {
    expect(moveSelection([], 4, "next")).toBeUndefined();
    expect(moveSelection([], undefined, "previous")).toBeUndefined();
  });
});

describe("moveGroup", () => {
  // The six groups of scenario 11, as the inbox displays them: Needs you, Inspection lapsed, Working, Cleared, Finished, Asleep.
  const SIX = [[2], [6], [5], [4], [1], [3]];

  it("moves the selection to the first line of the next group and of the previous one, and stays at the ends (scenario 11)", () => {
    expect(moveGroup(SIX, 2, "nextGroup")).toBe(6);
    expect(moveGroup(SIX, 6, "previousGroup")).toBe(2);
    expect(moveGroup(SIX, 3, "nextGroup")).toBe(3);
    expect(moveGroup(SIX, 2, "previousGroup")).toBe(2);
  });

  it("moves from any line of a group to the first line of the group beside it, from the first line where none is selected, and nowhere in an empty list", () => {
    expect(moveGroup([[1, 2], [3, 4]], 2, "nextGroup")).toBe(3);
    expect(moveGroup([[1, 2], [3, 4]], 4, "previousGroup")).toBe(1);
    expect(moveGroup([[1, 2], [3, 4]], undefined, "nextGroup")).toBe(3);
    expect(moveGroup([[1, 2, 3]], 2, "nextGroup")).toBe(2);
    expect(moveGroup([], 2, "nextGroup")).toBeUndefined();
  });
});

describe("inboxKey", () => {
  const INBOX = { inboxInFront: true, dialogOpen: false, menuOpen: false, inField: false, onControl: false };
  const plain = (code: string) => ({ code, modified: false });

  it("reads J, K and Enter by their place on the keyboard", () => {
    expect(inboxKey(plain("KeyJ"), INBOX)).toBe("next");
    expect(inboxKey(plain("KeyK"), INBOX)).toBe("previous");
    expect(inboxKey(plain("Enter"), INBOX)).toBe("open");
  });

  it("reads no other key", () => {
    expect(inboxKey(plain("KeyL"), INBOX)).toBeNull();
    expect(inboxKey(plain("ArrowDown"), INBOX)).toBeNull();
  });

  it("reads no key while another screen is in front, a dialog is open, a menu is open or the focus is in a field", () => {
    for (const code of ["KeyJ", "KeyK", "Enter"]) {
      expect(inboxKey(plain(code), { ...INBOX, inboxInFront: false })).toBeNull();
      expect(inboxKey(plain(code), { ...INBOX, dialogOpen: true })).toBeNull();
      expect(inboxKey(plain(code), { ...INBOX, menuOpen: true })).toBeNull();
      expect(inboxKey(plain(code), { ...INBOX, inField: true })).toBeNull();
    }
  });

  it("reads no key pressed with a modifier key held", () => {
    for (const code of ["KeyJ", "KeyK", "Enter"]) expect(inboxKey({ code, modified: true }, INBOX)).toBeNull();
    // Shift is read with J and K alone, and another modifier held with it refuses those too.
    for (const code of ["KeyJ", "KeyK"]) expect(inboxKey({ code, modified: true, shift: true }, INBOX)).toBeNull();
  });

  it("reads J and K with the Shift key held as the moves to the next and the previous state, and no other key with Shift", () => {
    expect(inboxKey({ code: "KeyJ", modified: false, shift: true }, INBOX)).toBe("nextGroup");
    expect(inboxKey({ code: "KeyK", modified: false, shift: true }, INBOX)).toBe("previousGroup");
    for (const code of ["Enter", "KeyL", "KeyM"]) expect(inboxKey({ code, modified: false, shift: true }, INBOX)).toBeNull();
    expect(inboxKey({ code: "KeyJ", modified: false, shift: true }, { ...INBOX, inField: true })).toBeNull();
  });

  it("leaves Enter to the control that has the focus, and still moves the selection from there", () => {
    const onControl = { ...INBOX, onControl: true };
    expect(inboxKey(plain("Enter"), onControl)).toBeNull();
    expect(inboxKey(plain("KeyJ"), onControl)).toBe("next");
    expect(inboxKey(plain("KeyK"), onControl)).toBe("previous");
  });
});

describe("hiddenRepositories", () => {
  it("gives the hidden repositories in the daemon's order, and says how many they are, or nothing where none is hidden", () => {
    const docs: Repository = { ...PROJECT, id: 2, folder: "/r/docs", name: "docs", hidden: true };
    const third: Repository = { ...PROJECT, id: 3, folder: "/r/third", name: "third", hidden: true };
    expect(hiddenRepositories([PROJECT])).toEqual({ says: "", hidden: [] });
    expect(hiddenRepositories([])).toEqual({ says: "", hidden: [] });
    expect(hiddenRepositories([docs, PROJECT])).toEqual({ says: "1 hidden repository", hidden: [docs] });
    expect(hiddenRepositories([third, PROJECT, docs])).toEqual({ says: "2 hidden repositories", hidden: [third, docs] });
  });
});

describe("archivedIn", () => {
  it("gives a repository's archived work items, the one archived last first, and none of another repository", () => {
    const shelved = (id: number, archivedAt: number, repoId = 1): WorkItem => ({ ...LOGIN, id, repoId, archivedAt });
    expect(archivedIn(1, [shelved(4, 50), shelved(5, 70, 2), shelved(6, 90), shelved(7, 60)]).map((workItem) => workItem.id)).toEqual([6, 7, 4]);
    expect(archivedIn(3, [shelved(4, 50)])).toEqual([]);
  });

  it("keeps two archived at one time in the order given", () => {
    const shelved = (id: number, archivedAt: number): WorkItem => ({ ...LOGIN, id, archivedAt });
    expect(archivedIn(1, [shelved(4, 50), shelved(5, 50), shelved(6, 80)]).map((workItem) => workItem.id)).toEqual([6, 4, 5]);
  });
});

describe("archivedHead", () => {
  it("names the repository whose archived work items the screen lists", () => {
    expect(archivedHead("the project")).toBe("Archived in the project");
  });
});

describe("pinnedFirst", () => {
  const item = (id: number, pinned: boolean) => ({ workItem: { ...LOGIN, id, pinned } });

  it("puts the pinned work items before the others, and keeps the order among the pinned and among the others", () => {
    expect(pinnedFirst([item(1, false), item(2, true), item(3, false), item(4, true)]).map(({ workItem }) => workItem.id)).toEqual([2, 4, 1, 3]);
    expect(pinnedFirst([item(1, false), item(2, false)]).map(({ workItem }) => workItem.id)).toEqual([1, 2]);
  });

  it("puts a pinned work item first in its state's group of the inbox, and before no line of a state a person acts on sooner", () => {
    const sessions = [session(5, { workItemId: 1, state: "working" }), session(6, { workItemId: 2, state: "waiting" }), session(7, { workItemId: 3, state: "working" })];
    const third: WorkItem = { ...LOGIN, id: 3, title: "Third", pinned: true };
    const groups = inboxGroups(pinnedFirst(workItemEntries([LOGIN, SEARCH, third], sessions, KINDS)));
    expect(groups.map((group) => [group.state, group.entries.map((entry) => entry.workItem.id)])).toEqual([
      ["waiting", [2]],
      ["working", [3, 1]],
    ]);
  });
});

describe("sidebarTree", () => {
  const DOCS_REPO: Repository = { ...PROJECT, id: 2, folder: "/r/docs", name: "docs" };
  const DOCS: WorkItem = { ...LOGIN, id: 3, title: "Write the guide", repoId: 2, repo: "/r/docs", repoName: "docs", branch: "owlery/write-the-guide" };
  const rows = (tree: ReturnType<typeof sidebarTree>) => tree.map((repository) => [repository.id, repository.repo, repository.name, repository.count, repository.entries.map((entry) => entry.workItem.id)]);
  /** Each repository of a tree with its count, its ungrouped work items and its groups, each group with its name, its id and its work items. */
  const grouping = (tree: ReturnType<typeof sidebarTree>) => tree.map((repository) => [repository.name, repository.count, repository.entries.map((entry) => entry.workItem.id), repository.groups.map((group) => [group.name, group.id, group.entries.map((entry) => entry.workItem.id)])]);

  it("lists every repository the daemon keeps that is not hidden, in the daemon's order, each with its name, its count and its work items in the daemon's order, a repository with no work item among them", () => {
    const hidden: Repository = { ...PROJECT, id: 3, folder: "/r/hidden", name: "hidden", hidden: true };
    const empty: Repository = { ...PROJECT, id: 4, folder: "/r/empty", name: "empty" };
    const unseen: WorkItem = { ...LOGIN, id: 4, title: "Out of sight", repoId: 3, repo: "/r/hidden", repoName: "hidden" };
    const sessions = [session(4, { workItemId: 2, state: "waiting" })];
    // The repositories stand in the store's order, whichever has the first work item.
    const tree = sidebarTree([DOCS_REPO, hidden, empty, PROJECT], [LOGIN, unseen, DOCS, SEARCH], sessions, KINDS);
    expect(rows(tree)).toEqual([
      [2, "/r/docs", "docs", 1, [3]],
      [4, "/r/empty", "empty", 0, []],
      [1, "/r/project", "project", 2, [1, 2]],
    ]);
    expect(tree[2]?.entries[1]?.line.state).toBe("waiting");
  });

  it("puts a repository's pinned work items before its others, each in the daemon's order, and none before a work item of another repository", () => {
    const pinned: WorkItem = { ...SEARCH, pinned: true };
    const fourth: WorkItem = { ...LOGIN, id: 4, title: "Fourth", pinned: true };
    const guide: WorkItem = { ...DOCS, pinned: true };
    expect(rows(sidebarTree([PROJECT, DOCS_REPO], [LOGIN, pinned, guide, fourth], [], KINDS))).toEqual([
      [1, "/r/project", "project", 3, [2, 4, 1]],
      [2, "/r/docs", "docs", 1, [3]],
    ]);
  });

  it("lists under a repository its ungrouped work items, the pinned one first, and then each group with its own, and leaves a hidden repository out", () => {
    const hidden: Repository = { ...PROJECT, id: 3, folder: "/r/hidden", name: "hidden", hidden: true, groups: [{ id: 9, name: "Unseen" }] };
    const empty: Repository = { ...PROJECT, id: 4, folder: "/r/empty", name: "empty" };
    const grouped: Repository = { ...PROJECT, groups: [{ id: 7, name: "Later" }] };
    const pinned: WorkItem = { ...SEARCH, pinned: true };
    const later: WorkItem = { ...LOGIN, id: 5, title: "Later on", groupId: 7 };
    const unseen: WorkItem = { ...LOGIN, id: 6, repoId: 3, groupId: 9 };
    expect(grouping(sidebarTree([grouped, hidden, empty], [LOGIN, later, pinned, unseen], [], KINDS))).toEqual([
      ["project", 3, [2, 1], [["Later", 7, [5]]]],
      ["empty", 0, [], []],
    ]);
  });

  it("lists a repository's groups in the order they were made, one with no work item among them, each group's pinned work items before its others, and a work item whose group its repository does not hold among the ungrouped", () => {
    const grouped: Repository = { ...PROJECT, groups: [{ id: 7, name: "Later" }, { id: 8, name: "Drafts" }, { id: 4, name: "Earlier id, made last" }] };
    const other: Repository = { ...DOCS_REPO, groups: [{ id: 9, name: "Theirs" }] };
    const items: WorkItem[] = [
      { ...LOGIN, groupId: 4 },
      { ...SEARCH, groupId: 7 },
      { ...LOGIN, id: 5, groupId: 7, pinned: true },
      // A group of another repository, and one no repository holds.
      { ...LOGIN, id: 6, groupId: 9 },
      { ...LOGIN, id: 7, groupId: 99 },
      { ...DOCS, groupId: 9 },
    ];
    expect(grouping(sidebarTree([grouped, other], items, [], KINDS))).toEqual([
      ["project", 5, [6, 7], [["Later", 7, [5, 2]], ["Drafts", 8, []], ["Earlier id, made last", 4, [1]]]],
      ["docs", 1, [], [["Theirs", 9, [3]]]],
    ]);
  });

  it("leaves out a group none of whose work items a search or a filter leaves, counts under the repository the ones left in and out of its groups, and marks a grouped title as an ungrouped one", () => {
    const grouped: Repository = { ...PROJECT, groups: [{ id: 7, name: "Later" }, { id: 8, name: "Drafts" }] };
    const items: WorkItem[] = [LOGIN, { ...SEARCH, groupId: 7 }, { ...LOGIN, id: 5, title: "Search the logs", branch: "owlery/search-the-logs", groupId: 8 }];
    const sessions = [session(4, { workItemId: 2, state: "waiting" })];
    expect(grouping(sidebarTree([grouped], items, sessions, KINDS, "search"))).toEqual([["project", 2, [], [["Later", 7, [2]], ["Drafts", 8, [5]]]]]);
    expect(grouping(sidebarTree([grouped], items, sessions, KINDS, "", "waiting"))).toEqual([["project", 1, [], [["Later", 7, [2]]]]]);
    expect(grouping(sidebarTree([grouped], items, sessions, KINDS, "login"))).toEqual([["project", 1, [1], []]]);
    // A repository whose one match stands in a group is listed, and one with a group and no match is not.
    expect(grouping(sidebarTree([grouped], items, sessions, KINDS, "nowhere"))).toEqual([]);
    expect(sidebarTree([grouped], items, sessions, KINDS, "LOGS")[0]?.groups[0]?.entries.map((entry) => [entry.line.title, entry.marks])).toEqual([["Search the logs", [[11, 15]]]]);
  });

  it("puts a work item under the repository whose id it names, whatever folder and name the work item carries, and keeps two repositories of one name apart", () => {
    const other: Repository = { ...PROJECT, id: 2, folder: "/elsewhere/project" };
    const moved: WorkItem = { ...SEARCH, repoId: 2 };
    expect(rows(sidebarTree([PROJECT, other], [LOGIN, moved], [], KINDS))).toEqual([
      [1, "/r/project", "project", 1, [1]],
      [2, "/elsewhere/project", "project", 1, [2]],
    ]);
  });

  it("carries the version of the older check the daemon read of a repository, which its row shows as a button, and none where the daemon read none, sent no such field or sent no records", () => {
    const WORKFLOW = ".github/workflows/owlery-inspection.yml";
    const older: Repository = { ...PROJECT, records: { root: "inspection", check: WORKFLOW, broadGate: null, olderCheck: "0.0.4" } };
    const current: Repository = { ...PROJECT, id: 2, records: { root: "inspection", check: WORKFLOW, broadGate: null, olderCheck: null } };
    const unsent: Repository = { ...PROJECT, id: 3, records: { root: "inspection", check: WORKFLOW, broadGate: null } };
    const { records: _, ...earlier } = { ...PROJECT, id: 4 };
    expect(sidebarTree([older, current, unsent, earlier as Repository], [], [], KINDS).map((repository) => [repository.id, repository.olderCheck])).toEqual([
      [1, "0.0.4"],
      [2, null],
      [3, null],
      [4, null],
    ]);
  });

  it("carries the root in the earlier form the daemon read of a repository, which its row shows as a button, and none where the daemon read none or sent no such field", () => {
    const moving: Repository = { ...PROJECT, records: { root: null, check: null, broadGate: null, olderCheck: null, earlier: "seal" } };
    const unsent: Repository = { ...PROJECT, id: 2, records: { root: null, check: null, broadGate: null } };
    expect(sidebarTree([moving, unsent], [], [], KINDS).map((repository) => [repository.id, repository.earlier])).toEqual([
      [1, "seal"],
      [2, null],
    ]);
  });

  it("names a repository as the daemon names it, and carries its icon, or none", () => {
    expect(sidebarTree([{ ...PROJECT, name: "the project", customName: "the project", icon: "P" }, { ...PROJECT, id: 2 }], [LOGIN], [], KINDS).map((repository) => [repository.name, repository.icon])).toEqual([
      ["the project", "P"],
      ["project", null],
    ]);
  });

  it("makes up no repository: it lists none where the daemon sends none, and none for a work item whose repository the daemon did not send", () => {
    expect(sidebarTree([], [], [], KINDS)).toEqual([]);
    expect(sidebarTree([], [LOGIN, DOCS], [], KINDS)).toEqual([]);
    expect(rows(sidebarTree([PROJECT], [LOGIN, DOCS], [], KINDS))).toEqual([[1, "/r/project", "project", 1, [1]]]);
  });

  it("marks in each title the letters a search matches, and none where nothing is typed or the match stands elsewhere", () => {
    const titles = (query: string) => sidebarTree([PROJECT, DOCS_REPO], [LOGIN, SEARCH, DOCS], [], KINDS, query).flatMap((repository) => repository.entries.map((entry) => [entry.line.title, entry.marks]));
    // "search" stands in the second title and in its branch, and the sidebar draws no branch.
    expect(titles("SEARCH")).toEqual([["Speed up search", [[9, 15]]]]);
    // "docs" is the name of the third work item's repository, so its title stays plain.
    expect(titles("docs")).toEqual([["Write the guide", []]]);
    expect(titles("")).toEqual([
      ["Fix the login bug", []],
      ["Speed up search", []],
      ["Write the guide", []],
    ]);
  });

  it("counts under a repository the work items a search and a filter leave, and leaves out a repository none of whose work items is left, one with no work item among them, while a search is typed or a state is chosen", () => {
    const empty: Repository = { ...PROJECT, id: 4, folder: "/r/empty", name: "empty" };
    const sessions = [session(4, { workItemId: 2, state: "waiting" }), session(5, { workItemId: 3, state: "waiting" })];
    const counts = (query: string, state: Parameters<typeof sidebarTree>[5]) =>
      sidebarTree([PROJECT, empty, DOCS_REPO], [LOGIN, SEARCH, DOCS], sessions, KINDS, query, state).map((repository) => [repository.name, repository.count, repository.entries.map((entry) => entry.workItem.id)]);
    expect(counts("", "all")).toEqual([
      ["project", 2, [1, 2]],
      ["empty", 0, []],
      ["docs", 1, [3]],
    ]);
    expect(counts("login", "all")).toEqual([["project", 1, [1]]]);
    expect(counts("", "waiting")).toEqual([
      ["project", 1, [2]],
      ["docs", 1, [3]],
    ]);
    expect(counts("the", "waiting")).toEqual([["docs", 1, [3]]]);
    // The repository's own name is typed, and it has no work item to show for it.
    expect(counts("empty", "all")).toEqual([]);
    expect(counts("nowhere", "all")).toEqual([]);
  });
});

describe("historyLines", () => {
  const third: WorkItem = { ...LOGIN, id: 3, title: "Third" };
  const fourth: WorkItem = { ...LOGIN, id: 4, title: "Fourth" };

  it("gives the work items whose agent finished alone, the one that finished last first", () => {
    const sessions = [
      session(5, { workItemId: 1, state: "finished", stateSince: 100 }),
      session(6, { workItemId: 2, state: "working", stateSince: 400 }),
      session(7, { workItemId: 3, state: "finished", stateSince: 300 }),
    ];
    expect(historyLines(workItemEntries([LOGIN, SEARCH, third, fourth], sessions, KINDS)).map((entry) => entry.workItem.id)).toEqual([3, 1]);
  });

  it("keeps the given order where two finished at the same time, and puts last one whose time the daemon did not send", () => {
    const sessions = [
      session(5, { workItemId: 1, state: "finished" }),
      session(6, { workItemId: 2, state: "finished", stateSince: 200 }),
      session(7, { workItemId: 3, state: "finished", stateSince: 200 }),
      session(8, { workItemId: 4, state: "finished", stateSince: 500 }),
    ];
    expect(historyLines(workItemEntries([LOGIN, SEARCH, third, fourth], sessions, KINDS)).map((entry) => entry.workItem.id)).toEqual([4, 2, 3, 1]);
  });

  it("puts a pinned work item first, before one that finished later, and keeps the pinned and the others each in the order of their finish", () => {
    const pinned = (id: number): WorkItem => ({ ...LOGIN, id, pinned: true });
    const plain = (id: number): WorkItem => ({ ...LOGIN, id });
    const sessions = [
      session(5, { workItemId: 1, state: "finished", stateSince: 100 }),
      session(6, { workItemId: 2, state: "finished", stateSince: 400 }),
      session(7, { workItemId: 3, state: "finished", stateSince: 300 }),
      session(8, { workItemId: 4, state: "finished", stateSince: 200 }),
      session(9, { workItemId: 5, state: "working", stateSince: 500 }),
    ];
    expect(historyLines(workItemEntries([pinned(1), plain(2), plain(3), pinned(4), pinned(5)], sessions, KINDS)).map((entry) => entry.workItem.id)).toEqual([4, 1, 2, 3]);
  });
});

describe("markRanges", () => {
  it("gives every place what is typed stands in a text, in any case of letters", () => {
    expect(markRanges("Session store for sessions", "sess")).toEqual([
      [0, 4],
      [18, 22],
    ]);
    expect(markRanges("owlery/fix-the-login-bug", "LOGIN")).toEqual([[15, 20]]);
  });

  it("gives no place where nothing is typed or the text does not hold it", () => {
    expect(markRanges("Fix the login bug", "")).toEqual([]);
    expect(markRanges("Fix the login bug", "search")).toEqual([]);
  });

  it("marks no letter twice where what is typed overlaps itself", () => {
    expect(markRanges("aaaa", "aa")).toEqual([
      [0, 2],
      [2, 4],
    ]);
    expect(markRanges("aaa", "aa")).toEqual([[0, 2]]);
  });
});

describe("matchWorkItems", () => {
  const DOCS: WorkItem = { ...LOGIN, id: 3, title: "Write the guide", repoId: 2, repo: "/r/docs", repoName: "docs", branch: "owlery/write-the-guide" };
  const sessions = [session(4, { workItemId: 1, state: "waiting" }), session(5, { workItemId: 2, state: "working" }), session(6, { workItemId: 3, state: "finished" })];
  const FOURTH: WorkItem = { ...LOGIN, id: 4, title: "Tidy up", branch: "owlery/tidy-up" };
  const ids = (query: string, state: Parameters<typeof matchWorkItems>[2]) =>
    matchWorkItems(workItemEntries([LOGIN, SEARCH, DOCS, FOURTH], sessions, KINDS), query, state).map((entry) => entry.workItem.id);

  it("leaves the work items whose title, branch or repository's name holds what is typed, in any case of letters", () => {
    // The first stands in a title alone, and the second in a branch alone.
    expect(ids("The LOGIN", "all")).toEqual([1]);
    expect(ids("speed-up", "all")).toEqual([2]);
    expect(ids("Docs", "all")).toEqual([3]);
    expect(ids("owlery/", "all")).toEqual([1, 2, 3, 4]);
    expect(ids("nowhere", "all")).toEqual([]);
  });

  it("matches nothing else of a work item: not its folder and not its worktree", () => {
    expect(ids("/r/", "all")).toEqual([]);
    expect(ids("/w/", "all")).toEqual([]);
  });

  it("matches a work item with no branch yet by its title and its repository's name, and not by the words its line says in place of a branch", () => {
    const none: WorkItem = { ...LOGIN, id: 5, title: "Draft the notes", branch: null, ownsBranch: false };
    const found = (query: string) => matchWorkItems(workItemEntries([none, DOCS], sessions, KINDS), query, "all").map((entry) => entry.workItem.id);
    expect([found("draft"), found("project"), found("no branch"), found("owlery/")]).toEqual([[5], [5], [], [3]]);
  });

  it("leaves every work item where nothing is typed and every state is chosen", () => {
    expect(ids("", "all")).toEqual([1, 2, 3, 4]);
  });

  it("leaves the work items of the one state chosen, and of no state where that is chosen", () => {
    expect(ids("", "waiting")).toEqual([1]);
    expect(ids("", "working")).toEqual([2]);
    expect(ids("", "finished")).toEqual([3]);
    expect(ids("", "none")).toEqual([4]);
  });

  it("leaves, where the decisions are chosen, the work items that hold a decision the person may still act on, one that stands as made, a reversal not carried out or one that waits for a stage, in the order given and whatever their lines' states, and not one whose decisions are all applied or carried", () => {
    const decision = (state: Decision["state"]): Decision => ({ id: 1, kind: "default", says: "Start from main.", grounds: "Q1 states main.", by: null, state, reversal: state === "decided" ? null : "main에서", landed: null, since: null });
    const entries = workItemEntries([{ ...FOURTH, decisions: [decision("reversed")] }, { ...DOCS, decisions: [decision("applied"), decision("carried")] }, { ...LOGIN, decisions: [decision("applied"), decision("decided")] }, SEARCH], sessions, KINDS);
    expect(matchWorkItems(entries, "", "decided").map((entry) => entry.workItem.id)).toEqual([4, 1]);
    expect(entries.map((entry) => entry.line.state)).toEqual([null, "finished", "waiting", "working"]);
    // What is typed narrows them as it narrows any other choice.
    expect(matchWorkItems(entries, "tidy", "decided").map((entry) => entry.workItem.id)).toEqual([4]);
    expect(matchWorkItems(entries, "", "all")).toHaveLength(4);
    expect(matchWorkItems(workItemEntries([{ ...LOGIN, decisions: [decision("returned")] }], sessions, KINDS), "", "decided")).toHaveLength(1);
  });

  it("narrows by what is typed and by the state together", () => {
    expect(ids("project", "working")).toEqual([2]);
    expect(ids("docs", "working")).toEqual([]);
  });

  it("reads a repository's name from its folder where the daemon sent none", () => {
    const unnamed = { ...LOGIN, repo: "/r/older", repoName: undefined } as unknown as WorkItem;
    expect(matchWorkItems(workItemEntries([unnamed], [], KINDS), "older", "all")).toHaveLength(1);
  });
});

describe("matchCount and matchSentence", () => {
  it("says how many work items match, of how many", () => {
    expect(matchCount(3, 10)).toBe("3 of 10");
  });

  it("says the same in words, with what was typed and where it was looked for", () => {
    expect(matchSentence(3, 10, "sess")).toBe('3 of 10 work items match "sess" in title, branch or repository');
    expect(matchSentence(0, 1, "x")).toBe('0 of 1 work item matches "x" in title, branch or repository');
  });
});

describe("filterChoices", () => {
  it("offers every state at once, then each group's heading in the inbox's order, and last the work items with a decision to act on", () => {
    expect(filterChoices()).toEqual([
      { value: "all", label: "All" },
      { value: "waiting", label: "Needs you" },
      { value: "lapsed", label: "Inspection lapsed" },
      { value: "working", label: "Working" },
      { value: "cleared", label: "Cleared" },
      { value: "finished", label: "Finished" },
      { value: "none", label: "Asleep" },
      { value: "decided", label: "Decided without asking" },
    ]);
  });
});

describe("filterMark", () => {
  it("is off at All with nothing typed, and says so to a pointer", () => {
    expect(filterMark("", "all")).toEqual({ on: false, says: "Showing: All" });
  });

  it("is on while a state is chosen, a search is typed, or both, and says the state's label and what is typed", () => {
    expect(filterMark("", "none")).toEqual({ on: true, says: "Showing: Asleep" });
    expect(filterMark("logs", "all")).toEqual({ on: true, says: 'Showing: All, matching "logs"' });
    expect(filterMark("logs", "waiting")).toEqual({ on: true, says: 'Showing: Needs you, matching "logs"' });
  });
});

describe("emptyList", () => {
  it("says nothing where the list has a line", () => {
    expect(emptyList("inbox", 3, 1)).toBe("");
    expect(emptyList("history", 1, 1)).toBe("");
  });

  it("says that a search or a filter left no work item, where the screen has some without them", () => {
    expect(emptyList("inbox", 3, 0)).toBe("No work item matches.");
    expect(emptyList("history", 2, 0)).toBe("No work item matches.");
  });

  it("says in each screen's own sentence that it has no line at all", () => {
    expect(emptyList("inbox", 0, 0)).toBe("No work items yet.");
    expect(emptyList("history", 0, 0)).toBe("Nothing has finished yet.");
    expect(emptyList("archived", 0, 0)).toBe("No work item of this repository is archived.");
    expect(emptyList("archived", 2, 0)).toBe("No work item matches.");
    expect(emptyList("archived", 2, 1)).toBe("");
  });
});

describe("emptySidebar", () => {
  const docs: Repository = { ...PROJECT, id: 2, folder: "/r/docs", name: "docs" };
  const hidden: Repository = { ...PROJECT, id: 3, folder: "/r/hidden", name: "hidden", hidden: true };

  it("names the state chosen, the search typed, or both, and how many repositories the daemon keeps that the sidebar does not list, the hidden left out", () => {
    expect(emptySidebar([PROJECT, docs, hidden], 0, "", "waiting")).toBe('No work item stands under "Needs you", so the sidebar lists none of its 2 repositories.');
    expect(emptySidebar([PROJECT, docs, hidden], 0, "logs", "all")).toBe('No work item matches "logs", so the sidebar lists none of its 2 repositories.');
    expect(emptySidebar([PROJECT, docs, hidden], 0, "logs", "none")).toBe('No work item under "Asleep" matches "logs", so the sidebar lists none of its 2 repositories.');
  });

  it("says of one repository that the sidebar does not list it", () => {
    expect(emptySidebar([PROJECT, hidden], 0, "", "decided")).toBe('No work item stands under "Decided without asking", so the sidebar does not list its repository.');
  });

  it("says nothing where the sidebar lists a repository, where nothing narrows it, and where every repository is hidden", () => {
    expect(emptySidebar([PROJECT, docs], 1, "logs", "waiting")).toBe("");
    expect(emptySidebar([PROJECT, docs], 0, "", "all")).toBe("");
    expect(emptySidebar([hidden], 0, "logs", "waiting")).toBe("");
    expect(emptySidebar([], 0, "logs", "waiting")).toBe("");
  });
});

describe("commandKey", () => {
  const plain = { code: "KeyK", meta: false, ctrl: false, alt: false, shift: false };
  const free = { mac: true, dialogOpen: false, menuOpen: false, paneInFront: false, finding: false };

  it("reads K with the Command key as the search's key, by the key's place on the keyboard", () => {
    expect(commandKey({ ...plain, meta: true }, free)).toBe("search");
    expect(commandKey({ ...plain, code: "KeyJ", meta: true }, free)).toBeNull();
  });

  it("reads N with the Command key as the key that opens the \"New work item\" form, and with the Control key where the keyboard has no Command key", () => {
    expect(commandKey({ ...plain, code: "KeyN", meta: true }, free)).toBe("new");
    expect(commandKey({ ...plain, code: "KeyN", ctrl: true }, { ...free, mac: false })).toBe("new");
    expect(commandKey({ ...plain, code: "KeyN", ctrl: true }, free)).toBeNull();
    expect(commandKey({ ...plain, code: "KeyN" }, free)).toBeNull();
    expect(commandKey({ ...plain, code: "KeyN", meta: true }, { ...free, dialogOpen: true })).toBeNull();
    expect(commandKey({ ...plain, code: "KeyN", meta: true, shift: true }, free)).toBeNull();
  });

  it("reads K with the Control key where the keyboard has no Command key, and not where it has one", () => {
    expect(commandKey({ ...plain, ctrl: true }, { ...free, mac: false })).toBe("search");
    expect(commandKey({ ...plain, ctrl: true }, free)).toBeNull();
    expect(commandKey({ ...plain, meta: true }, { ...free, mac: false })).toBeNull();
    expect(commandKey({ ...plain, meta: true, ctrl: true }, { ...free, mac: false })).toBeNull();
  });

  it("reads W with the Command key as the key that closes the pane in front, under the conditions it reads K and N", () => {
    const w = { ...plain, code: "KeyW" };
    expect(commandKey({ ...w, meta: true }, free)).toBe("closePane");
    expect(commandKey({ ...w, ctrl: true }, { ...free, mac: false })).toBe("closePane");
    expect(commandKey({ ...w, ctrl: true }, free)).toBeNull();
    expect(commandKey(w, free)).toBeNull();
    expect(commandKey({ ...w, meta: true }, { ...free, dialogOpen: true })).toBeNull();
    // With the Shift key it is the menu's key, which closes the window.
    expect(commandKey({ ...w, meta: true, shift: true }, free)).toBeNull();
    expect(commandKey({ ...w, meta: true, alt: true }, free)).toBeNull();
  });

  it("reads no key while a dialog is open, while a menu is open, with no modifier key, or with another one held as well", () => {
    expect(commandKey({ ...plain, meta: true }, { ...free, dialogOpen: true })).toBeNull();
    expect(commandKey({ ...plain, meta: true }, { ...free, menuOpen: true })).toBeNull();
    expect(commandKey({ ...plain, code: "KeyN", meta: true }, { ...free, menuOpen: true })).toBeNull();
    expect(commandKey(plain, free)).toBeNull();
    expect(commandKey({ ...plain, meta: true, shift: true }, free)).toBeNull();
    expect(commandKey({ ...plain, meta: true, alt: true }, free)).toBeNull();
    expect(commandKey({ ...plain, meta: true, ctrl: true }, free)).toBeNull();
  });

  it("reads F with the Command key as the find bar's key on a Mac keyboard where a pane is in front, and not on another keyboard", () => {
    const f = { ...plain, code: "KeyF" };
    const pane = { ...free, paneInFront: true };
    expect(commandKey({ ...f, meta: true }, pane)).toBe("find");
    expect(commandKey({ ...f, meta: true }, { ...pane, finding: true })).toBe("find");
    expect(commandKey({ ...f, meta: true }, free)).toBeNull();
    // Control+F is the shell's key on a keyboard without the Command key.
    expect(commandKey({ ...f, ctrl: true }, { ...pane, mac: false })).toBeNull();
    expect(commandKey({ ...f, meta: true }, { ...pane, dialogOpen: true })).toBeNull();
    expect(commandKey({ ...f, meta: true }, { ...pane, menuOpen: true })).toBeNull();
    expect(commandKey({ ...f, meta: true, shift: true }, pane)).toBeNull();
    expect(commandKey({ ...f, meta: true, alt: true }, pane)).toBeNull();
  });

  it("reads G with the Command key as the step to the next match, and with the Shift key as well as the step to the previous one, only while the find bar is open", () => {
    const g = { ...plain, code: "KeyG" };
    const finding = { ...free, paneInFront: true, finding: true };
    expect(commandKey({ ...g, meta: true }, finding)).toBe("findNext");
    expect(commandKey({ ...g, meta: true, shift: true }, finding)).toBe("findPrevious");
    // The bar's pane need not be the one in front.
    expect(commandKey({ ...g, meta: true }, { ...finding, paneInFront: false })).toBe("findNext");
    expect(commandKey({ ...g, meta: true }, { ...finding, finding: false })).toBeNull();
    expect(commandKey({ ...g, meta: true, shift: true }, { ...finding, finding: false })).toBeNull();
    expect(commandKey({ ...g, ctrl: true }, { ...finding, mac: false })).toBeNull();
    expect(commandKey({ ...g, meta: true }, { ...finding, dialogOpen: true })).toBeNull();
    expect(commandKey({ ...g, meta: true }, { ...finding, menuOpen: true })).toBeNull();
    expect(commandKey({ ...g, meta: true, alt: true }, finding)).toBeNull();
    // The Shift key still keeps K, N and W from the window while the bar is open.
    expect(commandKey({ ...plain, code: "KeyW", meta: true, shift: true }, finding)).toBeNull();
  });
});

describe("keyHints", () => {
  it("says the keys of a list under its preview: the two that move through it, the one that opens the selected line's menu, and the one that opens the form", () => {
    expect(keyHints("inbox", true)).toEqual(["J K move through the inbox", "\u21e7J \u21e7K move to the next and the previous state", "M opens the menu", "\u2318N opens a new work item"]);
    expect(keyHints("history", true)[0]).toBe("J K move through the history");
    expect(keyHints("archived", true)).toEqual(["J K move through the archived work items", "M opens the menu", "\u2318N opens a new work item"]);
  });

  it("names the Control key where the keyboard has no Command key", () => {
    expect(keyHints("inbox", false)[3]).toBe("Ctrl N opens a new work item");
  });
});
