// layer: logic
// The person's own git acts in a work item's Changes tab, decided from what
// the subject of those acts reads (`src/daemon/hand-git-act.ts`): whether a
// request to stage or unstage is taken, whether a commit's message is taken,
// whether an act is taken at its worktree's turn, a save of the Files tab
// among them, why a hand act is held as the lists carry it, and the sentence
// of why the worktree cannot take a commit in the act's words. Each case
// gives the functions what the subject reads, notes each read a function
// asks for, and reads what they answer; none starts a command. The cases
// that run the acts end to end through a daemon stand in
// `daemon-hand-git.test.ts`, `daemon-hand-git-pane.test.ts` and
// `daemon-hand-save.test.ts`; what holds a change of the route is
// `word-tries.test.ts`'s, and where the worktree stands
// `worktree-stands.test.ts`'s.
import { describe, expect, it } from "vitest";
import type { PaneStage } from "../src/shared/protocol-work-item";
import { type HandAct, type TurnReads, actTurn, commitMessageTaken, handHeldWhy, indexRequestTaken, saveTurn, whyNoCommitSays } from "../src/daemon/hand-git-act";
import type { WhatRuns } from "../src/daemon/word-tries";

/** A hunk of the Changes tab's form, as the daemon sends it, with its lines' numbers. */
const HUNK = {
  header: "@@ -1,2 +1,2 @@",
  oldStart: 1,
  oldLines: 2,
  newStart: 1,
  newLines: 2,
  lines: [
    { kind: "context", text: "line 1", old: 1, new: 1 },
    { kind: "removed", text: "line 2", old: 2, new: null },
    { kind: "added", text: "line 2, changed", old: null, new: 2, noNewline: true },
  ],
};

/** The sentence a path that names no place inside the worktree is refused with. */
const noSuchPath = (path: unknown): string => `Owlery stages a file only by its path inside the work item's worktree, and \`${String(path)}\` is no such path.`;
const NO_HUNK = "The request names no hunk as the Changes tab reads one, nor null for the whole file.";

describe("a request to stage or unstage", () => {
  it("takes a stage and an unstage of a whole file and of one hunk, with the hunk's line numbers left out and a last line with no newline kept", () => {
    expect(indexRequestTaken({ act: "stage", path: "two.txt", hunk: null })).toEqual({ act: "stage", path: "two.txt", hunk: null });
    expect(indexRequestTaken({ act: "unstage", path: "a/b/two.txt", hunk: HUNK })).toEqual({
      act: "unstage",
      path: "a/b/two.txt",
      hunk: {
        header: "@@ -1,2 +1,2 @@",
        oldStart: 1,
        oldLines: 2,
        newStart: 1,
        newLines: 2,
        lines: [
          { kind: "context", text: "line 1", old: null, new: null },
          { kind: "removed", text: "line 2", old: null, new: null },
          { kind: "added", text: "line 2, changed", old: null, new: null, noNewline: true },
        ],
      },
    });
    expect(indexRequestTaken({ act: "stage", path: ".env", hunk: { ...HUNK, oldStart: 0, oldLines: 0, lines: [] } })).toMatchObject({ act: "stage", path: ".env", hunk: { oldStart: 0, oldLines: 0, lines: [] } });
  });

  it("refuses an act that is neither a stage nor an unstage", () => {
    for (const act of ["add", "Stage", undefined, null, 7]) expect(indexRequestTaken({ act, path: "two.txt", hunk: null }), String(act)).toEqual({ refused: `Owlery knows no index act ${JSON.stringify(act)}: it stages and unstages.` });
  });

  it("refuses a path that names no place inside the worktree by its path from the worktree's top", () => {
    for (const path of ["../outside.txt", "/etc/passwd", "", "a//b", "a/", "./a", "a/./b", "a/..", "..", ".", 7, undefined, null]) expect(indexRequestTaken({ act: "stage", path, hunk: null }), String(path)).toEqual({ refused: noSuchPath(path) });
    expect(indexRequestTaken({ act: "stage", path: "..env/.a.b", hunk: null })).toMatchObject({ path: "..env/.a.b" });
  });

  it("refuses a hunk that is neither null nor of the Changes tab's form", () => {
    const hunks: unknown[] = [
      undefined,
      7,
      "@@ -1 +1 @@",
      { ...HUNK, header: 7 },
      ...(["oldStart", "oldLines", "newStart", "newLines"] as const).flatMap((count) => [{ ...HUNK, [count]: -1 }, { ...HUNK, [count]: 1.5 }, { ...HUNK, [count]: "1" }]),
      { ...HUNK, lines: "" },
      { ...HUNK, lines: "none" },
      { ...HUNK, lines: [null] },
      { ...HUNK, lines: [7] },
      { ...HUNK, lines: [{ kind: "moved", text: "x" }] },
      { ...HUNK, lines: [{ kind: "added", text: 7 }] },
      { ...HUNK, lines: [{ kind: "added", text: "x", noNewline: false }] },
    ];
    for (const hunk of hunks) expect(indexRequestTaken({ act: "stage", path: "two.txt", hunk }), JSON.stringify(hunk)).toEqual({ refused: NO_HUNK });
  });

  it("refuses the act first, then the path, then the hunk", () => {
    expect(indexRequestTaken({ act: "add", path: "../x", hunk: 7 })).toEqual({ refused: 'Owlery knows no index act "add": it stages and unstages.' });
    expect(indexRequestTaken({ act: "unstage", path: "../x", hunk: 7 })).toEqual({ refused: noSuchPath("../x") });
  });
});

describe("a commit's message", () => {
  it("takes text, whatever it holds, since an empty message is the commit's own refusal", () => {
    for (const message of ["Commit the second line\n\n\n", " \n", ""]) expect(commitMessageTaken(message)).toEqual({ message });
  });

  it("refuses a request that carries no text as its message", () => {
    for (const message of [undefined, null, 7, ["a"]]) expect(commitMessageTaken(message), String(message)).toEqual({ refused: "Nothing was committed: the request carries no message." });
  });
});

const IDLE: WhatRuns = { chain: false, works: false, paneStage: null };
const ROUND: PaneStage = { kind: "round", round: 1, since: 0 };
const GATE: PaneStage = { kind: "gate", round: 1, since: 0 };
/** The work item as the store holds it, with the branch given. */
const heldWith = (branch: string | null): { item: { id: number; branch: string | null } } => ({ item: { id: 7, branch } });

/** What an act's turn reads, as the subject would read it, with each read it asks for noted in `read` by its name. */
const turnReads = (read: string[], given: { why?: string | null; held?: ReturnType<typeof heldWith> | undefined; runs?: WhatRuns } = {}): TurnReads<ReturnType<typeof heldWith>> => ({
  whyNoRun: () => {
    read.push("whyNoRun");
    return given.why ?? null;
  },
  workItem: () => {
    read.push("workItem");
    return "held" in given ? given.held : heldWith("owlery/hand");
  },
  whatRuns: (item) => {
    read.push(`whatRuns ${String(item.id)}`);
    return given.runs ?? IDLE;
  },
});

const ACTS: readonly Exclude<HandAct, "save">[] = ["stage", "unstage", "commit", "push"];
const NOT_DONE: Readonly<Record<HandAct, string>> = { stage: "Nothing was staged", unstage: "Nothing was unstaged", commit: "Nothing was committed", push: "Nothing was pushed", save: "Nothing was saved" };

/** What holds a change of the route, each with the clause that names it. */
const HOLDS: [WhatRuns, string][] = [
  [{ ...IDLE, chain: true, works: true, paneStage: GATE }, "a stage of the work item's chain is running"],
  [{ ...IDLE, works: true, paneStage: GATE }, "a session of the work item, or an agent it started, is working"],
  [{ ...IDLE, paneStage: ROUND }, "a pane of the work item is running a stage of its chain"],
  [{ ...IDLE, paneStage: GATE }, "the worktree's broad gate is running or waits for its turn"],
];

describe("an act at its worktree's turn", () => {
  it("takes each act where something can run in the work item, it has a branch and nothing holds it, with the work item as the store holds it", () => {
    const held = heldWith("owlery/hand");
    for (const act of ACTS) {
      const read: string[] = [];
      const turn = actTurn(act, turnReads(read, { held }));
      expect(turn, act).toEqual({ held });
      expect("held" in turn && turn.held, act).toBe(held);
      expect(read, act).toEqual(act === "push" ? ["whyNoRun", "workItem"] : ["whyNoRun", "workItem", "whatRuns 7"]);
    }
  });

  it("refuses each act where nothing runs in the work item, as where it is archived or its folder is gone, in the act's words with why, and reads nothing after", () => {
    for (const act of ACTS) {
      for (const why of ["work item 7 is archived, restore it first", "the folder of work item 7 is gone: /worktrees/hand"]) {
        const read: string[] = [];
        expect(actTurn(act, turnReads(read, { why, runs: { ...IDLE, chain: true } })), `${act} ${why}`).toEqual({ refused: `${NOT_DONE[act]}: ${why}.` });
        expect(read, act).toEqual(["whyNoRun"]);
      }
    }
  });

  it("refuses each act of a work item with no branch, or none the store lists, in the act's words, and reads nothing of what runs", () => {
    for (const act of ACTS) {
      for (const held of [heldWith(null), undefined]) {
        const read: string[] = [];
        expect(actTurn(act, turnReads(read, { held, runs: { ...IDLE, chain: true } })), act).toEqual({ refused: `${NOT_DONE[act]}: the work item has no branch yet.` });
        expect(read, act).toEqual(["whyNoRun", "workItem"]);
      }
    }
  });

  it("refuses a stage, an unstage and a commit while what holds a change of the route holds, naming it, with the act in a sentence that asks for it again", () => {
    const again = { stage: "Stage it", unstage: "Unstage it", commit: "Commit" } as const;
    for (const act of ["stage", "unstage", "commit"] as const) {
      for (const [runs, why] of HOLDS) expect(actTurn(act, turnReads([], { runs })), `${act} ${why}`).toEqual({ refused: `${NOT_DONE[act]}: ${why}. ${again[act]} once that has ended.` });
    }
  });

  it("takes a push while each of those holds, since a push sends commits that stand, and reads nothing of what runs", () => {
    const held = heldWith("owlery/hand");
    for (const runs of [{ ...IDLE, chain: true }, { ...IDLE, works: true }, { ...IDLE, paneStage: ROUND }, { ...IDLE, paneStage: GATE }]) {
      const read: string[] = [];
      expect(actTurn("push", turnReads(read, { held, runs }))).toEqual({ held });
      expect(read).toEqual(["whyNoRun", "workItem"]);
    }
  });
});

describe("a save at its worktree's turn, and why a hand act is held as the lists carry it", () => {
  it("takes a save where something can run in the work item and nothing holds it, a work item with no branch among them, and the lists carry no hold (H1)", () => {
    for (const held of [heldWith("owlery/hand"), heldWith(null)]) {
      const read: string[] = [];
      const turn = saveTurn(turnReads(read, { held }));
      expect(turn).toEqual({ held });
      expect(read).toEqual(["whyNoRun", "workItem", "whatRuns 7"]);
    }
    expect(handHeldWhy(null, () => IDLE)).toBeNull();
  });

  it("refuses a save where nothing runs in the work item, reading nothing after, and the lists carry the same reason as a sentence, reading nothing of what runs (E8, H1)", () => {
    for (const why of ["work item 7 is archived, restore it first", "the folder of work item 7 is gone: /worktrees/hand"]) {
      const read: string[] = [];
      expect(saveTurn(turnReads(read, { why, runs: { ...IDLE, chain: true } }))).toEqual({ refused: `Nothing was saved: ${why}.` });
      expect(read).toEqual(["whyNoRun"]);
      expect(handHeldWhy(why, () => expect.unreachable("what runs is read only where something can run"))).toBe(`${why.charAt(0).toUpperCase()}${why.slice(1)}.`);
    }
  });

  it("refuses a save while what holds a change of the route holds, naming it, with the save in a sentence that asks for it again, and the lists carry the same reason as a sentence (E8, E11, H1)", () => {
    for (const [runs, why] of HOLDS) {
      expect(saveTurn(turnReads([], { runs })), why).toEqual({ refused: `Nothing was saved: ${why}. Save it once that has ended.` });
      expect(handHeldWhy(null, () => runs), why).toBe(`${why.charAt(0).toUpperCase()}${why.slice(1)}.`);
    }
  });
});

describe("why the worktree cannot take a commit", () => {
  it("says nothing where the worktree can take a commit on its branch, and says why in each act's words where it cannot", () => {
    for (const act of ACTS) {
      expect(whyNoCommitSays(act, null), act).toBeNull();
      expect(whyNoCommitSays(act, "a merge is under way in the worktree"), act).toBe(`${NOT_DONE[act]}: a merge is under way in the worktree.`);
    }
  });
});
