// layer: logic
// What the list of a repository's conversations says (#61, `frame/design.md`
// *Scope* item 9 and S14), apart from the dialog that draws it: its rows in
// their order, each with its title, place, branch, age, accounts and marks,
// the words that filter them, and what the dialog says of an empty list and
// of the transcripts that could not be read.
import { describe, expect, it } from "vitest";
import { conversationRows, conversationsSay } from "../src/renderer/view/conversations";
import type { ListedConversation } from "../src/shared/protocol-conversations";

const NOW = Date.UTC(2026, 11, 5, 10, 0);
const REPO = "/r/project";
const HERE = "/r/worktrees/fix-the-build";
const THERE = "/r/worktrees/new-docs";
/** A work item's worktree inside the main checkout, as a worktrees root under the repository puts one. */
const INSIDE = "/r/project/.worktrees/inside";
const PLACES = [
  { folder: HERE, name: "This work item" },
  { folder: REPO, name: "Main checkout" },
  { folder: THERE, name: "New docs" },
  { folder: INSIDE, name: "Inside" },
];
const NAMES = new Map([
  [0, "System default"],
  [3, "Work"],
]);

/** A listed conversation, with what each case changes. */
function listed(conversation: string, minutesAgo: number, more: Partial<ListedConversation> = {}): ListedConversation {
  return { conversation, title: `Title of ${conversation}`, folder: REPO, branch: "main", folderGone: false, branchGone: false, lastAt: NOW - minutesAgo * 60_000, accountIds: [0], paneId: null, ...more };
}

describe("conversationRows", () => {
  it("puts the conversations of the work item's own folder first, then the repository's other folders, each newest first, and names each place by the deepest of the work item, the main checkout and the other work items it stands in, with the folder under it, and a folder in none by its path", () => {
    const rows = conversationRows([listed("a", 1), listed("b", 2, { folder: `${HERE}/src` }), listed("c", 30, { folder: HERE }), listed("d", 5, { folder: `${THERE}` }), listed("e", 3, { folder: `${REPO}/docs` }), listed("f", 6, { folder: `${INSIDE}/lib` }), listed("g", 7, { folder: "/r/project-two" })], PLACES, "", NAMES, NOW);
    expect(rows.map(({ conversation, place, here }) => [conversation, place, here])).toEqual([
      ["b", "This work item, src", true],
      ["c", "This work item", true],
      ["a", "Main checkout", false],
      ["e", "Main checkout, docs", false],
      ["d", "New docs", false],
      ["f", "Inside, lib", false],
      ["g", "/r/project-two", false],
    ]);
  });

  it("gives each row its title or an untitled one's words, its folder, its branch or none, its age, the names of its accounts, and a mark for a gone folder, a gone branch and a pane that runs it, which no bring-in takes", () => {
    const rows = conversationRows([listed("a", 90, { title: null, branch: null, accountIds: [0, 3], folderGone: true }), listed("b", 2, { branchGone: true, paneId: 7, accountIds: [3, 9] })], PLACES, "", NAMES, NOW);
    expect(rows).toEqual([
      { conversation: "b", title: "Title of b", folder: REPO, place: "Main checkout", branch: "main", age: "2 min ago", accounts: "Work, 9", marks: ["Branch gone", "Runs in a pane"], here: false, running: true },
      { conversation: "a", title: "Untitled conversation", folder: REPO, place: "Main checkout", branch: "No branch", age: "1 h 30 min ago", accounts: "System default, Work", marks: ["Folder gone"], here: false, running: false },
    ]);
  });

  it("keeps the rows that hold every word typed, in any case, in their title, place, folder, branch or accounts", () => {
    const rows = [listed("a", 1, { title: "Fix the build" }), listed("b", 2, { title: "Write the docs", branch: "docs-pass" }), listed("c", 3, { title: "Plan", accountIds: [3] })];
    expect(conversationRows(rows, PLACES, "  BUILD ", NAMES, NOW).map((row) => row.conversation)).toEqual(["a"]);
    expect(conversationRows(rows, PLACES, "docs write", NAMES, NOW).map((row) => row.conversation)).toEqual(["b"]);
    expect(conversationRows(rows, PLACES, "build docs", NAMES, NOW)).toEqual([]);
    expect(conversationRows(rows, PLACES, "work", NAMES, NOW).map((row) => row.conversation)).toEqual(["c"]);
    expect(conversationRows(rows, PLACES, "main checkout", NAMES, NOW).map((row) => row.conversation)).toEqual(["a", "b", "c"]);
    expect(conversationRows(rows, PLACES, "nothing-like-this", NAMES, NOW)).toEqual([]);
  });
});

describe("conversationsSay", () => {
  it("says the list is asked for, that the agent keeps none, that no row holds the words, and how many conversations could not be read", () => {
    expect(conversationsSay(null, 0, "Claude Code")).toEqual({ empty: "Reading the conversations Claude Code keeps…", unread: null });
    expect(conversationsSay({ conversations: [], unread: 0 }, 0, "Claude Code")).toEqual({ empty: "Claude Code keeps no conversation in this repository's folders.", unread: null });
    expect(conversationsSay({ conversations: [listed("a", 1)], unread: 1 }, 0, "Claude Code")).toEqual({ empty: "No conversation holds these words.", unread: "1 conversation could not be read, so it is not listed." });
    expect(conversationsSay({ conversations: [listed("a", 1)], unread: 3 }, 1, "Claude Code")).toEqual({ empty: null, unread: "3 conversations could not be read, so they are not listed." });
  });
});
