// layer: logic
// The Changes tab apart from the page (`src/renderer/view/diff.ts`): its
// source's choices, the sentence of its bar, a file's head and the words of a
// file it does not draw, the key that reads it again, and what a finding's
// place opens with the words of the finding's file and of the fix beside it,
// and what the tab says and marks of the place of a comment on the pull
// request's diff.
import { describe, expect, it } from "vitest";
import { changesKey, commentPlaceSays, fileHead, fileNotDrawnSays, filesSays, findingFileNotDrawnSays, findingFileSays, findingOpening, fixElsewhereSays, fixHeadSays, fixSays, insideSays, placeLines, sourceChoices, sourceKey, sourceSays } from "../src/renderer/view/diff";
import type { BackFinding, BackRecords } from "../src/shared/protocol-back-records";
import type { DiffFileEntry, TurnInfo } from "../src/shared/protocol-diff";
import { LOGIN, session } from "./view-fixtures";

const BASE = "1111111aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa";
const SHARED = "2222222bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb";
const HEAD = "3333333ccccccccccccccccccccccccccccccccc";
const TARGET = "4444444ddddddddddddddddddddddddddddddddd";
const FIX = "5555555eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee";
const NOW = 10 * 60_000;

describe("the Changes tab's source and bar", () => {
  it("offers the branch, the staged and the unstaged changes and the last turn, and the commit opened from the view's commits after them, each told apart by its key", () => {
    expect(sourceChoices(null).map(({ value, label }) => [value, label])).toEqual([
      ["branch", "Branch"],
      ["staged", "Staged"],
      ["unstaged", "Not staged"],
      ["turn", "Last turn"],
    ]);
    expect(sourceChoices(HEAD).at(-1)).toEqual({ value: `commit ${HEAD}`, label: "Commit 3333333", source: { kind: "commit", commit: HEAD } });
    expect(sourceKey({ kind: "commit", commit: "abc" })).not.toBe(sourceKey({ kind: "commit", commit: "abd" }));
  });

  it("says which commit the branch is read from: the base commit where no base branch is recorded, the commit it started from, or the one it last shares with its base branch", () => {
    const sides = (from: string) => ({ from: { commit: from }, to: { commit: HEAD } });
    expect(sourceSays({ source: { kind: "branch" }, sides: sides(BASE), turn: null }, { baseCommit: BASE, baseBranch: null }, NOW)).toBe("The branch's changes since its base commit `1111111`. No base branch is recorded.");
    expect(sourceSays({ source: { kind: "branch" }, sides: sides(BASE), turn: null }, { baseCommit: BASE, baseBranch: "main" }, NOW)).toBe("The branch's changes since `1111111`, the commit it started from.");
    expect(sourceSays({ source: { kind: "branch" }, sides: sides(SHARED), turn: null }, { baseCommit: BASE, baseBranch: "main" }, NOW)).toBe("The branch's changes since `2222222`, the commit it last shares with `main`.");
  });

  it("says what the staged, the unstaged and a commit's source are read between, a root commit against an empty tree", () => {
    expect(sourceSays({ source: { kind: "staged" }, sides: { from: { commit: HEAD }, to: "index" }, turn: null }, LOGIN, NOW)).toBe("The changes staged in the index, against `HEAD` at `3333333`.");
    expect(sourceSays({ source: { kind: "unstaged" }, sides: { from: "index", to: "worktree" }, turn: null }, LOGIN, NOW)).toBe("The changes not staged, against the index, with each untracked file as added.");
    expect(sourceSays({ source: { kind: "commit", commit: "3333" }, sides: { from: { commit: SHARED }, to: { commit: HEAD } }, turn: null }, LOGIN, NOW)).toBe("Commit `3333333` against its first parent `2222222`.");
    expect(sourceSays({ source: { kind: "commit", commit: "3333" }, sides: { from: { tree: "4b825dc642cb6eb9a060e54bf8d69288fbee4904" }, to: { commit: HEAD } }, turn: null }, LOGIN, NOW)).toBe("Commit `3333333`, the first of its history, against an empty tree.");
  });

  it("says of the last turn which pane's it is, whether it runs or what ended it, a start read late and a turn beside it, and that none was seen", () => {
    const ended: TurnInfo = { paneId: 2, pane: "Claude Code", startedAt: 0, endedAt: 5 * 60_000, endedBy: "stop", lateStart: false, beside: false };
    const turn = (fields: Partial<TurnInfo>) => sourceSays({ source: { kind: "turn" }, sides: { from: { tree: "a" }, to: { tree: "b" } }, turn: { ...ended, ...fields } }, LOGIN, NOW);
    expect(turn({})).toBe("The last turn, of Claude Code, ended 5 min ago at its agent's stop.");
    expect(turn({ endedBy: "failure" })).toBe("The last turn, of Claude Code, ended 5 min ago at a failure its agent reported.");
    expect(turn({ endedBy: "interrupt" })).toBe("The last turn, of Claude Code, ended 5 min ago at an interruption its session log names.");
    expect(turn({ endedBy: "pane-ended" })).toBe("The last turn, of Claude Code, ended 5 min ago at the end of the pane's process.");
    expect(turn({ endedAt: null, endedBy: null })).toBe("The turn of Claude Code is still running, started 10 min ago: the worktree as it stands now against the turn's start.");
    expect(turn({ lateStart: true, beside: true })).toBe("The last turn, of Claude Code, ended 5 min ago at its agent's stop. Its start was read late, so a change made in its first moments may stand outside it. Another pane's turn ran beside it, so that pane's changes are in it too.");
    expect(sourceSays({ source: { kind: "turn" }, sides: { from: "worktree", to: "worktree" }, turn: null }, LOGIN, NOW)).toBe("No turn of an agent was seen since the daemon started. A pane whose agent reports no hooks gives none.");
  });

  it("says of a turn which submodules' inside is not in it, by their names up to three and by how many of more, and says it as before where there is none or no turn was seen (W6)", () => {
    const turn: TurnInfo = { paneId: 2, pane: "Claude Code", startedAt: 0, endedAt: 5 * 60_000, endedBy: "stop", lateStart: false, beside: false };
    const says = (leavesOut: string[] | undefined, seen: TurnInfo | null = turn) => sourceSays({ source: { kind: "turn" }, sides: { from: { tree: "a" }, to: { tree: "b" } }, turn: seen, ...(leavesOut === undefined ? {} : { leavesOut }) }, LOGIN, NOW);
    const plain = says(undefined);
    expect(says([])).toBe(plain);
    expect(says(["sub"])).toBe(`${plain} What changed inside the submodule \`sub\` is not in it.`);
    expect(says(["a", "b/c", "d"])).toBe(`${plain} What changed inside the submodules \`a\`, \`b/c\` and \`d\` is not in it.`);
    expect(says(["a", "b", "c", "d"])).toBe(`${plain} What changed inside the worktree's 4 submodules is not in it.`);
    expect(says(["sub"], null)).toBe(says(undefined, null));
  });

  it("says after what the unstaged changes are read between that a filter failed, what that does to the list, what to do, and the first and the last line of git's words (#314)", () => {
    const says = (filterFailed?: string) => sourceSays({ source: { kind: "unstaged" }, sides: { from: "index", to: "worktree" }, turn: null, ...(filterFailed === undefined ? {} : { filterFailed }) }, LOGIN, NOW);
    const filter = "A filter failed, a program that converts some files when git stores them. Those files are compared as they stand on disk, so a file can be listed though it did not change, and none of them can be staged. Install the program, or write its full path in git's configuration. Git says:";
    expect(says("sh: owl: command not found\nerror: external filter 'owl %f' failed 127\nfatal: a.md: clean filter 'f' failed")).toBe(`${says()} ${filter} sh: owl: command not found ... fatal: a.md: clean filter 'f' failed`);
    expect(says("fatal: a.md: clean filter 'f' failed")).toBe(`${says()} ${filter} fatal: a.md: clean filter 'f' failed`);
  });

  it("says apart from the files and their lines how many submodules changed inside and how many were not looked inside (W3)", () => {
    const at = (submodule: "changed" | "unread"): DiffFileEntry => ({ path: submodule, status: "modified", binary: false, added: null, removed: null, submodule });
    expect(filesSays([{ path: "a.ts", status: "modified", binary: false, added: 3, removed: 1 }, at("changed"), at("unread")])).toBe("1 file, +3 −1, 1 submodule changed inside, 1 submodule not looked inside");
    expect(filesSays([at("changed")])).toBe("1 submodule changed inside");
    expect(filesSays([at("unread"), at("unread")])).toBe("No file changed, 2 submodules not looked inside");
    expect([fileHead(at("changed")), fileHead(at("unread"))]).toEqual([{ path: "changed", status: "Modified", counts: "" }, { path: "unread", status: "Not looked inside", counts: "" }]);
  });

  it("says over the files changed inside a submodule that git commits them there, names each with its status, says how many more there are, and gives why something was not looked at (W1, W3)", () => {
    const one = { path: "a.txt", status: "modified" } as const;
    expect(insideSays({ files: [one], count: 1, unread: [] })).toEqual({ lead: "Changed inside the submodule. Git stages a submodule's commit alone, so this file is committed inside it.", files: [{ path: "a.txt", status: "Modified" }], more: null, unread: [] });
    expect(insideSays({ files: [one, { path: "new.txt", status: "added" }], count: 7, unread: ["Why."] })).toEqual({ lead: "Changed inside the submodule. Git stages a submodule's commit alone, so these files are committed inside it.", files: [{ path: "a.txt", status: "Modified" }, { path: "new.txt", status: "Added" }], more: "and 5 more", unread: ["Why."] });
    expect(insideSays({ files: [], count: 0, unread: ["Why."] })).toEqual({ lead: null, files: [], more: null, unread: ["Why."] });
  });

  it("counts a source's files and sums their lines, a binary file's none, and says where it changed none", () => {
    const files: DiffFileEntry[] = [
      { path: "a.ts", status: "modified", binary: false, added: 3, removed: 1 },
      { path: "b.png", status: "added", binary: true, added: null, removed: null },
    ];
    expect(filesSays(files)).toBe("2 files, +3 −1");
    expect(filesSays(files.slice(0, 1))).toBe("1 file, +3 −1");
    expect(filesSays([])).toBe("No file changed.");
  });

  it("heads a file with its path, its status and its counts, a binary file's as Binary, and says why a file draws no lines", () => {
    expect(fileHead({ path: "src/한국어.ts", status: "deleted", binary: false, added: 0, removed: 4 })).toEqual({ path: "src/한국어.ts", status: "Deleted", counts: "+0 −4" });
    expect(fileHead({ path: "logo.png", status: "added", binary: true, added: null, removed: null })).toEqual({ path: "logo.png", status: "Added", counts: "Binary" });
    expect(fileNotDrawnSays({ kind: "binary" })).toBe("This file is binary, so the tab draws no lines of it.");
    expect(fileNotDrawnSays({ kind: "too-large", added: 22_000, removed: 0 })).toBe("This file's diff is too large to draw here (+22000 −0).");
    expect(fileNotDrawnSays({ kind: "too-large", added: null, removed: null })).toBe("This file's diff is too large to draw here.");
    expect(fileNotDrawnSays({ kind: "gone" })).toBe("The source no longer changes this file. Refresh to read it again.");
  });

  it("moves its key where the head, the changes or the state of one of the work item's panes moves, and not for another work item's pane", () => {
    const item = { ...LOGIN, commits: [{ hash: HEAD, subject: "s", at: 0, added: null, removed: null }] };
    const before = changesKey(item, [session(1, { state: "working", stateSince: 1 })]);
    // A hold that starts or ends reads nothing again that stands (#1910, T3).
    expect(changesKey({ ...item, handHeld: "The work item's folder is gone." }, [session(1, { state: "working", stateSince: 1 })])).toBe(before);
    expect(changesKey(item, [session(1, { state: "working", stateSince: 1 }), session(9, { workItemId: 2, state: "finished" })])).toBe(before);
    expect(changesKey(item, [session(1, { state: "finished", stateSince: 2 })])).not.toBe(before);
    // A pane whose turn ended and whose next turn started between two lists stands in the same state, since a later time.
    expect(changesKey(item, [session(1, { state: "working", stateSince: 3 })])).not.toBe(before);
    // An agent that outlives the turn goes on changing the worktree, and its end moves neither the state nor its time (S11 of #2076).
    const finished = { state: "finished", stateSince: 2 } as const;
    expect(changesKey(item, [session(1, { ...finished, agentWorks: true })])).not.toBe(changesKey(item, [session(1, finished)]));
    expect(changesKey({ ...item, commits: [{ hash: SHARED, subject: "s", at: 0, added: null, removed: null }] }, [session(1, { state: "working", stateSince: 1 })])).not.toBe(before);
    expect(changesKey({ ...item, changes: { files: 1, added: 1, removed: 0, list: [] } }, [session(1, { state: "working", stateSince: 1 })])).not.toBe(before);
  });
});

/** A finding of round 1 at `TARGET`, fixed in `FIX`, with the places given. */
function finding(fields: Partial<BackFinding> = {}): BackFinding {
  return { number: 1, says: "The greeting misses its full stop", severity: "must", places: [{ path: "feature.txt", lines: "2" }, { path: "other.txt", lines: "3-5" }, { path: "plain.txt", lines: null }], close: { verdict: "fixed", commit: FIX, home: null, answer: null }, reopens: null, regression: null, ...fields };
}

/** The records of a work item whose round 1 holds that finding, read at `HEAD`. */
function records(target: string | null, found: BackFinding = finding()): BackRecords {
  return { head: HEAD, record: null, lapsedBy: null, rounds: [{ round: 1, target, findings: [found], confirms: [], unread: 0 }], refusals: [], unreadRefusals: 0, left: [] };
}

describe("a finding's place on the inspection sheet", () => {
  it("reads a line, a span and no line from what the record writes after the colon, and opens at the top for anything else", () => {
    expect(placeLines("12")).toEqual({ first: 12, last: 12 });
    expect(placeLines("3-9")).toEqual({ first: 3, last: 9 });
    expect(placeLines(null)).toBeNull();
    expect(placeLines("9-3")).toBeNull();
    expect(placeLines("0")).toBeNull();
    expect(placeLines("12:4")).toBeNull();
  });

  it("opens the file at the commit its round's target names, at the lines of the place pressed, with the commit that fixed it", () => {
    expect(findingOpening(records(TARGET), 1, 1, 1)).toEqual({ round: 1, finding: 1, path: "other.txt", lines: { first: 3, last: 5 }, commit: TARGET, atHead: false, close: "fixed", fixedIn: FIX });
    expect(findingOpening(records(TARGET), 1, 1, 2)).toMatchObject({ path: "plain.txt", lines: null });
    expect(findingFileSays(findingOpening(records(TARGET), 1, 1, 0)!)).toBe("Finding 1 of round 1: `feature.txt`, line 2, as round 1 read it at `4444444`.");
    expect(findingFileSays(findingOpening(records(TARGET), 1, 1, 1)!)).toBe("Finding 1 of round 1: `other.txt`, lines 3 to 5, as round 1 read it at `4444444`.");
    expect(findingFileSays(findingOpening(records(TARGET), 1, 1, 2)!)).toBe("Finding 1 of round 1: `plain.txt`, as round 1 read it at `4444444`.");
  });

  it("opens a round that names no target at the records' head and says so, and opens nothing the records do not hold", () => {
    const opening = findingOpening(records(null), 1, 1, 0)!;
    expect(opening).toMatchObject({ commit: HEAD, atHead: true });
    expect(findingFileSays(opening)).toBe("Finding 1 of round 1: `feature.txt`, line 2, at the records' head `3333333`, since round 1's record names no commit it read.");
    expect(findingOpening(records(TARGET), 2, 1, 0)).toBeNull();
    expect(findingOpening(records(TARGET), 1, 2, 0)).toBeNull();
    expect(findingOpening(records(TARGET), 1, 1, 3)).toBeNull();
  });

  it("says where the commit holds no such file, and where it holds one binary or too large", () => {
    const opening = findingOpening(records(TARGET), 1, 1, 0)!;
    expect(findingFileNotDrawnSays(opening, { text: null, binary: false, tooLarge: false })).toBe("`4444444` holds no file `feature.txt`.");
    expect(findingFileNotDrawnSays(opening, { text: null, binary: true, tooLarge: false })).toBe("`feature.txt` is binary at `4444444`, so the tab draws no lines of it.");
    expect(findingFileNotDrawnSays(opening, { text: null, binary: false, tooLarge: true })).toBe("`feature.txt` is too large to draw here at `4444444`.");
    expect(findingFileNotDrawnSays(opening, { text: "", binary: false, tooLarge: false })).toBeNull();
  });

  it("stands the fix's diff beside a finding fixed in a commit, and for every other close says the finding was not fixed", () => {
    const close = (verdict: "fixed" | "rejected" | "deferred" | null, commit: string | null = null) => findingOpening(records(TARGET, finding({ close: verdict === null ? null : { verdict, commit, home: null, answer: null } })), 1, 1, 0)!;
    expect(close("fixed", FIX)).toMatchObject({ close: "fixed", fixedIn: FIX });
    expect(fixSays(close("fixed", FIX))).toBeNull();
    expect(fixSays(close("fixed"))).toBe("The finding was closed as fixed, and its close names no commit, so no fix stands beside it.");
    expect(fixSays(close(null))).toBe("The finding is open, so it was not fixed and no fix stands beside it.");
    expect(fixSays(close("rejected"))).toBe("The finding was rejected, so it was not fixed and no fix stands beside it.");
    expect(fixSays(close("deferred"))).toBe("The finding was deferred, so it was not fixed and no fix stands beside it.");
    expect(close("rejected", FIX).fixedIn).toBeNull();
  });

  it("heads the fix's diff with its commit, and where the fix did not change the file says so and lists the files it changed", () => {
    const opening = findingOpening(records(TARGET), 1, 1, 0)!;
    expect(fixHeadSays(FIX)).toBe("The fix, `5555555`, as it changed this file.");
    expect(fixElsewhereSays(opening, FIX, [{ path: "a.ts", status: "modified", binary: false, added: 1, removed: 1 }, { path: "b.ts", status: "added", binary: false, added: 2, removed: 0 }])).toBe("The fix, `5555555`, did not change `feature.txt`. It changed `a.ts`, `b.ts`.");
    expect(fixElsewhereSays(opening, FIX, [])).toBe("The fix, `5555555`, did not change `feature.txt`. It changed no file.");
  });
});

describe("the place of a comment on the pull request's diff", () => {
  const PLACE = { path: "src/login.ts", lines: { first: 3, last: 4 }, side: "old" as const, commit: HEAD, outdated: false, resolved: false };
  const FILES: DiffFileEntry[] = [{ path: "src/login.ts", status: "modified", binary: false, added: 2, removed: 1 }];
  const answer = (to: string, files = FILES) => ({ files, sides: { to: { commit: to } } });

  it("marks the comment's lines on its side where the branch's head is the commit it was written at and GitHub does not read it as outdated, and says nothing", () => {
    expect(commentPlaceSays(PLACE, answer(HEAD))).toEqual({ says: "", lines: { side: "old", first: 3, last: 4 } });
    expect(commentPlaceSays({ ...PLACE, side: "new", lines: { first: 9, last: 9 } }, answer(HEAD))).toEqual({ says: "", lines: { side: "new", first: 9, last: 9 } });
  });

  it("stands at the file and says that the branch moved since the comment, or that GitHub reads it as outdated, naming the commit it was written at", () => {
    expect(commentPlaceSays(PLACE, answer(TARGET))).toEqual({ says: "The branch moved since this comment, which was written at `3333333`.", lines: null });
    expect(commentPlaceSays({ ...PLACE, outdated: true }, answer(HEAD))).toEqual({ says: "GitHub reads this comment as outdated. It was written at `3333333`.", lines: null });
    // A side that names no commit is no head the comment was written at.
    expect(commentPlaceSays(PLACE, { files: FILES, sides: { to: "worktree" } }).lines).toBeNull();
  });

  it("stands at a comment on a file with no line and says nothing, and says where the branch holds no change of the file", () => {
    expect(commentPlaceSays({ ...PLACE, lines: null }, answer(HEAD))).toEqual({ says: "", lines: null });
    expect(commentPlaceSays(PLACE, answer(HEAD, []))).toEqual({ says: "The branch holds no change of `src/login.ts`.", lines: null });
  });
});
