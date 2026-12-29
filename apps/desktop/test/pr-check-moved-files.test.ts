// layer: process
// A file moved out of the source into the work item's directory after the
// last round (#583, A10 to A12): the path it left is one of the paths that
// changed, so the change owes a verifying round, in the daemon's order and in
// the pull request check's rounds arm, where a commit moved it and where a
// merge of the base moved it in its own commit, and the prompts name both of
// its paths over a diff that shows one move. A merge git made alone over a
// file one side moved changed no path. No case starts an agent.
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { roundStage } from "../src/daemon/build-stages";
import { type ChainBase, standingOf } from "../src/daemon/chain/standing";
import { type Standing, stepOwed } from "../src/daemon/chain/step";
import { mergeResolution } from "../src/daemon/merge-resolution";
import { inspectionStage } from "../src/daemon/stage-records";
import { commitInspection } from "./chain-roles";
import { cleanups, commitAll, mergeMain, rootedBuild, runsTheCheck, write } from "./pr-check-cases";
import { DIRECTORY, printed } from "./pr-check-lapses";
import { git } from "./repositories";
import { world } from "./worlds";

runsTheCheck(__filename);

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** Sixty lines, the first as given: a change of such a file is past the bound of `Small change`, fewer than 50 lines at one counted path, under which a commit after a round owes none. */
const sixty = (first: string): string => `${first}\n${Array.from({ length: 59 }, (_, at) => `line ${String(at + 2)}\n`).join("")}`;

/** The path a file of the source stands at, and the path below the work item's directory it moves to. */
const LEFT = "src/owl.ts";
const TAKEN = `${DIRECTORY}/owl.ts`;

/** Moves a file of the repository and stages the move. */
function moves(repo: string, from: string, to: string): void {
  mkdirSync(join(repo, dirname(to)), { recursive: true });
  git(repo, "mv", from, to);
}

/** A branch `feature` that changed a file `main` holds, after one round that left no finding, the broad gate's run and a cleared inspection; `moved` has the branch's own commit move the source file before the round, and leaves the inspection out. */
const reviewed = (moved: boolean) => (): { base: string; repo: string } => {
  const made = rootedBuild();
  const { repo } = made;
  write(repo, LEFT, sixty("the source"));
  write(repo, "src/both.ts", sixty("both sides"));
  commitAll(repo, "docs: the source");
  const base = git(repo, "rev-parse", "HEAD").trim();
  git(repo, "checkout", "--quiet", "-b", "feature");
  write(repo, "src/both.ts", sixty("both sides, on the branch"));
  if (moved) moves(repo, LEFT, TAKEN);
  commitAll(repo, "feat: the branch's own");
  commitInspection(repo, { workItem: "1-x", branch: "feature", base, inspection: !moved });
  return made;
};

const MAIN: ChainBase = { named: "main", commit: null, reads: "main", branch: "main" };
const standingAt = (repo: string): Promise<Standing> => standingOf(repo, join(repo, DIRECTORY), git(repo, "rev-parse", "HEAD").trim(), "main", "head");
const place = (repo: string) => ({ worktree: repo, branch: "feature", directory: join(repo, DIRECTORY) });
/** The lines of the check's output on the last round's record, which it prints where a verifying round is owed. */
const roundLines = (made: { base: string; repo: string }): string[] => printed(made).split("\n").filter((line) => line.startsWith(`${DIRECTORY}/trail/rounds/`));
/** The files a diff's text names, each by its two paths. */
const files = (text: string): string[] => [...text.matchAll(/^diff --git (.*)$/gmu)].map(([, named]) => named ?? "");

describe("a file moved out of the source after the last round", () => {
  const cleared = world(reviewed(false));
  const uninspected = world(reviewed(true));

  /** The prompt of the round the order owes at the head. */
  const roundPromptAt = async (repo: string) => {
    const standing = await standingAt(repo);
    const step = stepOwed(standing);
    if (step.is !== "round") throw new Error(`the order owes ${step.is}, and no round`);
    return roundStage(place(repo), standing, step, MAIN);
  };

  it("owes a round that names the path it left, where a commit moved it: in the daemon's order, in the check, and in the round's prompt, whose diff shows one move (A10, A12)", async () => {
    const made = await cleared.copy(cleanups);
    expect([stepOwed(await standingAt(made.repo)).is, roundLines(made)]).toEqual(["cleared", []]);
    moves(made.repo, LEFT, TAKEN);
    commitAll(made.repo, "docs: keep the source with the records");
    const commit = git(made.repo, "rev-parse", "HEAD").trim();
    const standing = await standingAt(made.repo);
    expect([stepOwed(standing).is, [...standing.changed].sort()]).toEqual(["round", expect.arrayContaining([LEFT, TAKEN])]);
    expect(roundLines(made)).toEqual([expect.stringContaining(`commit ${commit.slice(0, 8)} after it touches \`${LEFT}\``)]);
    const { shown, diff } = await roundPromptAt(made.repo);
    for (const path of [LEFT, TAKEN]) expect(shown).toContain(`- \`${path}\`\n`);
    expect(files(diff)).toContain(`a/${LEFT} b/${TAKEN}`);
    expect(diff).toContain(`\nrename from ${LEFT}\nrename to ${TAKEN}\n`);
  }, 60_000);

  it("owes the same round where a merge of the base moved it in its own commit, which the check names with the merge (A11, A12)", async () => {
    const made = await cleared.copy(cleanups);
    mergeMain(made.repo, (at) => write(at, "other.txt", "Another file\n"), [], (at) => moves(at, LEFT, TAKEN));
    const merge = git(made.repo, "rev-parse", "HEAD").trim();
    expect(await mergeResolution(made.repo, merge)).toEqual({ paths: [TAKEN, LEFT].sort(), why: null });
    const standing = await standingAt(made.repo);
    expect([stepOwed(standing).is, standing.resolved]).toEqual(["round", [{ merge, paths: [LEFT], why: null }]]);
    expect(roundLines(made)).toEqual([expect.stringContaining(`the resolution of merge \`${merge.slice(0, 8)}\` after it changed \`${LEFT}\``)]);
    const { shown, diff } = await roundPromptAt(made.repo);
    for (const path of [LEFT, TAKEN]) expect(shown).toContain(`- \`${path}\`\n`);
    expect(files(diff).filter((named) => named.includes(LEFT))).toEqual([`a/${LEFT} b/${TAKEN}`]);
  }, 60_000);

  it("owes no round for a merge git made alone over a file the base moved and the branch changed, whose resolution changed no path (A11)", async () => {
    const made = await cleared.copy(cleanups);
    mergeMain(made.repo, (at) => moves(at, "src/both.ts", "src/moved.ts"));
    // Git carried the branch's change to where the base moved the file.
    expect(git(made.repo, "show", "HEAD:src/moved.ts")).toBe(sixty("both sides, on the branch"));
    expect(await mergeResolution(made.repo, "HEAD")).toEqual({ paths: [], why: null });
    const standing = await standingAt(made.repo);
    expect([stepOwed(standing).is, standing.resolved, roundLines(made)]).toEqual(["gate", [], []]);
  }, 60_000);

  it("is both of its paths in the first inspection's prompt too, over a diff that shows one move (A12)", async () => {
    const { repo } = await uninspected.copy(cleanups);
    const standing = await standingAt(repo);
    const step = stepOwed(standing);
    if (step.is !== "inspection") throw new Error(`the order owes ${step.is}, and no inspection`);
    const { prompt } = await inspectionStage(place(repo), standing, step, MAIN);
    for (const path of [LEFT, TAKEN]) expect(prompt.shown).toContain(`- \`${path}\`\n`);
    expect(files(prompt.diff)).toContain(`a/${LEFT} b/${TAKEN}`);
    expect(files(prompt.diff).filter((named) => named.includes(LEFT))).toHaveLength(1);
  }, 60_000);
});
