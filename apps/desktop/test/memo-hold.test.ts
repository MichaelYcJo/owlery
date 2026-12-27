// layer: process
// Which rows of a work item's closing memo stop a crafter stage's record
// commit, and which stop a check and the inspection, and why
// (`src/daemon/memo-hold.ts`, H3 of #1792): each case calls the judgment on a
// repository of its own, with rows and coordinates it writes. How a stage's
// record commit and its prompt read it stands in `build-stages.test.ts` and
// `gate-failure-stages.test.ts`, how the daemon's chain reads it before the
// gate and the inspection in `chain-memo.test.ts`, and both in a pane in
// `chain-command-memo.test.ts`.
import { linkSync, mkdirSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type MemoRow, readClosingMemo } from "../src/daemon/closing-memo";
import { ROWS_HOLD_UNTIL, closedRowsHeld, inspectionRowsStop, openRowsHeld, stageRowsStop } from "../src/daemon/memo-hold";
import { MEMO, OLD_FORM_MEMO, memoOf, planOf } from "./chain-roles";
import { type Cleanups, DIRECTORY, commitAll, head, write } from "./chain-work-item";
import { git, temporaryRepository } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const WORKFLOW = ".github/workflows/test.yml";
const NOWHERE = "f".repeat(40);

/** A repository whose head holds a plan of two phases, `plan` in its place where one is given and none for null, a workflow file, a link beside it and a phase record, and what its rows are held against. */
function held(plan: string | null = planOf(["", ""])) {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const worktree = made.repo;
  const first = head(worktree);
  if (plan !== null) write(worktree, `${DIRECTORY}/frame/plan.md`, plan);
  write(worktree, WORKFLOW, "on: pull_request\n");
  symlinkSync("test.yml", join(worktree, ".github/workflows/link.yml"));
  write(worktree, `${DIRECTORY}/trail/phases/phase-1.md`, "# Phase 1\n");
  const at = commitAll(worktree, "chore: record the frame of the work item");
  return { worktree, first, at: { worktree, directory: join(worktree, DIRECTORY), head: at } };
}

const open = (id: number, answerer: string): MemoRow => ({ id, item: "The run.", answerer, state: "open", closure: null, line: id * 10 });
const closed = (id: number, closure: string): MemoRow => ({ id, item: "The run.", answerer: "before the inspection", state: "closed", closure, line: id * 10 });

describe("the hold on a closing memo's rows", () => {
  it("holds no open row whose `answerer:` opens with a kind whose coordinate the head holds, or with the kind of a later part, which names none (S1 of #1792, S23 of #2010)", async () => {
    const { at } = held();
    const kinds = ["the broad gate", "a later act, phase 2: the settle", "a later part: the farewell", `the pull request checks, \`${WORKFLOW}\`: the job`, "the person: it starts an agent", "before the inspection"];
    expect(await openRowsHeld(at, kinds.map((answerer, index) => open(index + 1, answerer)))).toEqual([]);
  });

  it("holds an open row in free text, in another case or with two spaces, by its id and its line, and reads no `answerer:` of a closed one (S2 of #1792)", async () => {
    const { at } = held();
    const why = "is open, and its `answerer:` line opens with no kind of open row";
    expect(await openRowsHeld(at, [open(1, "the orchestrator"), open(2, "The person"), open(3, "the  person"), { ...closed(4, "seen"), answerer: "the orchestrator" }])).toEqual([1, 2, 3].map((id) => ({ id, line: id * 10, of: "answerer", why })));
  });

  it("holds an open row whose phase the plan at the head does not hold, where the head holds no plan, and where the plan does not read (S3 of #1792)", async () => {
    const whys = async ({ at }: ReturnType<typeof held>, phase: number) => (await openRowsHeld(at, [open(1, `a later act, phase ${String(phase)}`)])).map(({ why }) => why);
    const planned = held();
    // The worktree's plan is not what is read: a phase the head does not hold yet is none.
    write(planned.worktree, `${DIRECTORY}/frame/plan.md`, planOf(["", "", ""]));
    expect(await whys(planned, 3)).toEqual([`is open, and its \`answerer:\` line names phase 3, and frame/plan.md at the head ${planned.at.head.slice(0, 7)} holds no such phase`]);
    const none = held(null);
    expect(await whys(none, 1)).toEqual([`is open, and its \`answerer:\` line names phase 1, and the head ${none.at.head.slice(0, 7)} holds no frame/plan.md of the work item`]);
    const unread = held("# Plan\n");
    expect(await whys(unread, 1)).toEqual([`is open, and its \`answerer:\` line names phase 1, and the phases of frame/plan.md at the head ${unread.at.head.slice(0, 7)} do not read: the plan holds no \`## Phases\` heading`]);
  });

  it("holds an open row whose workflow file the head does not hold, a folder and a link among them, and one whose path is absolute, holds `..` or is no path below the top, and reads a path that opens as an option or a pathspec does as a path (S3 of #1792)", async () => {
    const { worktree, at } = held();
    write(worktree, "uncommitted.yml", "on: push\n");
    const why = async (path: string) => (await openRowsHeld(at, [open(1, `the pull request checks, \`${path}\``)]))[0]?.why;
    for (const path of ["uncommitted.yml", ".github/workflows", ".github/workflows/link.yml", "--help", ":!README.md", ":(top)README.md", "*.yml"]) expect(await why(path), path).toBe(`is open, and its \`answerer:\` line names \`${path}\`, and the head ${at.head.slice(0, 7)} holds no file there`);
    for (const path of [join(worktree, WORKFLOW), `src/../${WORKFLOW}`, `./${WORKFLOW}`, `${WORKFLOW}/`]) expect(await why(path), path).toBe(`is open, and its \`answerer:\` line names \`${path}\`, which is no path from the repository's top`);
  });

  it("says what git said where git cannot answer for a phase, a path or a commit (S3 and S4 of #1792)", async () => {
    const { at } = held();
    const gone = { ...at, head: NOWHERE };
    for (const { why } of await openRowsHeld(gone, [open(1, "a later act, phase 1"), open(2, `the pull request checks, \`${WORKFLOW}\``)])) expect(why).toMatch(/, and git said "fatal: .+" when asked for .+ at the head$/u);
    expect(await openRowsHeld(gone, [open(1, "a later act, phase 1"), open(2, `the pull request checks, \`${WORKFLOW}\``)])).toHaveLength(2);
    const [row] = await closedRowsHeld(gone, [closed(1, `ran \`make\` at \`${at.head}\`: passed`)], at.head);
    expect(row?.why).toMatch(/names the commit `[0-9a-f]{40}`, and git said "fatal: .+" when asked whether the head holds it$/u);
  });

  it("holds no row the stage closed whose run's commit is the head or one before it, or whose record stands in the worktree, committed or not (S1 of #1792)", async () => {
    const { worktree, first, at } = held();
    write(worktree, `${DIRECTORY}/trail/rounds/round-1.md`, "# Round 1\n");
    const rows = [closed(1, `ran \`make\` at \`${at.head.slice(0, 7)}\`: passed`), closed(2, `ran \`make\` at \`${first}\`: passed`), closed(3, "recorded in `trail/phases/phase-1.md`: passed"), closed(4, "recorded in `trail/rounds/round-1.md`: seen")];
    expect(await closedRowsHeld(at, rows, at.head)).toEqual([]);
  });

  it("holds a row the stage closed in free text, at a commit the head does not hold, a branch spelt in a commit's digits among them, or in a path that is no file of the directory, a link or the memo (S4 of #1792)", async () => {
    const { worktree, at } = held();
    write(worktree, MEMO, "# Closing memo\n");
    linkSync(join(worktree, MEMO), join(worktree, DIRECTORY, "other-name.md"));
    symlinkSync(join(worktree, WORKFLOW), join(worktree, DIRECTORY, "link.md"));
    mkdirSync(join(worktree, DIRECTORY, "empty"));
    symlinkSync(join(worktree, ".github"), join(worktree, DIRECTORY, "out"));
    git(worktree, "branch", "abcdef0", at.head);
    git(worktree, "checkout", "--quiet", "-b", "aside");
    writeFileSync(join(worktree, "aside.txt"), "aside\n");
    const aside = commitAll(worktree, "feat: stand on another branch");
    const why = async (closure: string) => (await closedRowsHeld(at, [closed(1, closure)], at.head)).map((row) => [row.of, row.why]);
    const since = "was closed since the stage started, and its `closure:` line";
    expect(await why("seen on screen")).toEqual([["closure", `${since} opens with neither opening of a closed row`]]);
    for (const commit of [aside, NOWHERE, "abcdef0"]) expect(await why(`ran \`make\` at \`${commit}\`: passed`), commit).toEqual([["closure", `${since} names the commit \`${commit}\`, which the head ${at.head.slice(0, 7)} does not hold`]]);
    for (const path of ["trail/rounds/round-9.md", "empty", "link.md", "out/workflows/test.yml", "../../README.md", join(worktree, WORKFLOW), "./trail/phases/phase-1.md"]) expect(await why(`recorded in \`${path}\`: passed`), path).toEqual([["closure", `${since} names \`${path}\`, which is no file of the work item's directory`]]);
    for (const path of ["gaps.md", "other-name.md"]) expect(await why(`recorded in \`${path}\`: passed`), path).toEqual([["closure", `${since} names \`${path}\`, which is the memo itself`]]);
  });

  it("holds no row that read closed with the same `closure:` at the commit the stage started from, and holds one whose `closure:` the stage changed, one that was open there, and each where the memo there did not read (S4 and S5 of #1792)", async () => {
    const { worktree, at } = held();
    write(worktree, MEMO, memoOf({ answerer: "the orchestrator", closure: "seen on screen" }, { answerer: "the orchestrator" }));
    const started = commitAll(worktree, "chore: close a row in free text");
    const ids = async (memo: string, from: string) => {
      const reading = readClosingMemo(memo);
      return reading.is === "rows" ? (await closedRowsHeld({ ...at, head: started }, reading.rows, from)).map(({ id }) => id) : reading.is;
    };
    const both = memoOf({ answerer: "the orchestrator", closure: "seen on screen" }, { answerer: "the orchestrator", closure: "seen on screen" });
    expect(await ids(both, started)).toEqual([2]);
    expect(await ids(both.replace("closure: seen on screen", "closure: seen again"), started)).toEqual([1, 2]);
    expect(await ids(both, at.head)).toEqual([1, 2]);
    write(worktree, MEMO, OLD_FORM_MEMO);
    expect(await ids(both, commitAll(worktree, "chore: write the memo in the old form"))).toEqual([1, 2]);
  });

  it("names each held row in the memo's order with the openings its line takes and what ends the stop, says what git said where the memo at the stage's start cannot be read, and stops on no row where none is held (S2 and S4 of #1792)", async () => {
    const { at } = held();
    const answerers = 'an open row\'s `answerer:` line opens with one of "the broad gate", "a later act, phase <N>", "a later part", "the pull request checks, `<path>`", "the person", "before the inspection"';
    const closures = 'a closed row\'s `closure:` line opens with one of "ran `<command>` at `<commit>`", "recorded in `<path>`"';
    const says = `the closing memo ${MEMO} holds a row out of its form: `;
    const openWhy = "row 2 at line 20 is open, and its `answerer:` line opens with no kind of open row";
    const closedWhy = "row 1 at line 10 was closed since the stage started, and its `closure:` line opens with neither opening of a closed row";
    expect(await stageRowsStop(at, [closed(1, "seen"), open(2, "the orchestrator")], at.head)).toEqual({ why: `${says}${closedWhy}; ${openWhy}. In that form ${answerers}, and ${closures}`, until: ROWS_HOLD_UNTIL });
    expect((await stageRowsStop(at, [open(2, "the orchestrator")], at.head))?.why).toBe(`${says}${openWhy}. In that form ${answerers}`);
    expect((await stageRowsStop(at, [closed(1, "seen")], at.head))?.why).toBe(`${says}${closedWhy}. In that form ${closures}`);
    expect(await stageRowsStop(at, [closed(1, "seen")], NOWHERE)).toEqual({ why: expect.stringMatching(/^the rows of the closing memo .+gaps\.md cannot be held to the memo at fffffff, where the stage started, and git said "fatal: .+"$/u) as string, until: "git gives that memo" });
    expect(await stageRowsStop(at, [open(1, "the person")], at.head)).toBeNull();
  });

  it("stops the inspection over each open row of the head's memo that says no kind, whose coordinate does not resolve or that was due before it, in the memo's order, and says what closes a row and that the mend is committed; the worktree's memo is not read (S6 of #1792)", async () => {
    const { worktree, at } = held();
    const stops = (commit: string) => inspectionRowsStop({ ...at, head: commit });
    write(worktree, MEMO, memoOf({ answerer: "before the inspection: phase 2" }, { answerer: "the person" }, { answerer: "the orchestrator" }, { answerer: "a later act, phase 9" }));
    expect(await stops(at.head)).toBeNull();
    const commit = commitAll(worktree, "chore: write the closing memo");
    write(worktree, MEMO, memoOf({ answerer: "the person" }));
    expect(await stops(commit)).toBe(
      [
        `the closing memo ${MEMO} at the head ${commit.slice(0, 7)} holds an open row the inspection cannot clear: `,
        "row 1 at line 5 is open, and its `answerer:` line opens with `before the inspection`, and no stage closed it; ",
        "row 3 at line 19 is open, and its `answerer:` line opens with no kind of open row; ",
        `row 4 at line 26 is open, and its \`answerer:\` line names phase 9, and frame/plan.md at the head ${commit.slice(0, 7)} holds no such phase. `,
        "A row that stands open at the inspection opens its `answerer:` line with one of \"the broad gate\", \"a later act, phase <N>\", \"a later part\", \"the pull request checks, `<path>`\", \"the person\", with a coordinate that resolves, ",
        "and any other row is closed by `state: closed` and a `closure:` line that opens with one of \"ran `<command>` at `<commit>`\", \"recorded in `<path>`\". ",
        "Commit the mended memo before the chain is started again, because this step reads the memo the head holds",
      ].join(""),
    );
  });

  it("stops the inspection over no row closed in free text, no memo that does not read, a removed one and none, and says what git said where it cannot give the memo (S5 and S8 of #1792)", async () => {
    const { worktree, at } = held();
    const stops = (commit: string) => inspectionRowsStop({ ...at, head: commit });
    const unspelt = memoOf({ answerer: "the orchestrator" });
    const read = ["old form", "unread", "no block", "rows", "none"].map((is, index) => [is, [OLD_FORM_MEMO, unspelt.replace("state: open", "state: done"), "# Closing memo\n", memoOf({ answerer: "before the inspection", closure: "seen on screen" }), "# Closing memo\n\n```aicd\nunverified: none\ngrounds: Every run was taken.\n```\n"][index] ?? ""] as const);
    for (const [is, memo] of read) {
      write(worktree, MEMO, memo);
      expect(readClosingMemo(memo).is).toBe(is);
      expect(await stops(commitAll(worktree, `chore: write a memo that reads ${is}`)), is).toBeNull();
    }
    rmSync(join(worktree, MEMO));
    expect(await stops(commitAll(worktree, "chore: remove the memo"))).toBeNull();
    expect(await stops(NOWHERE)).toMatch(/^the closing memo .+gaps\.md at the head fffffff cannot be read, and git said "fatal: .+"$/u);
  });
});
