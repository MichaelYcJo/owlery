// layer: process
// The standing of a work item's chain as `src/daemon/chain/standing.ts#standingOf`
// reads it from a repository, and the step `chain/step.ts#stepOwed` owes on
// it: the records, the plan, the verdicts and the rulings at a head, the
// ruling an inspection owes first (`chain/step.ts#inspectionBefore`), and why a
// branch has no base to be read against (`whyNoBase`, `whyTookUnmerged`). Each case calls the
// two on a repository of its own or on a copy of the file's world, and
// starts no daemon. The step on a standing given as a value stands in
// `chain.test.ts`, and the chain the daemon runs on a step in the
// `chain-*.test.ts` files of the layer `pty`.
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ChainStop } from "../src/daemon/chain/says";
import { BASE_NAMED_IN_A_PANE, type ChainBase, standingOf, takenWorkSays, whyNoBase, whyTookUnmerged } from "../src/daemon/chain/standing";
import { routingText } from "../src/daemon/chain/routing";
import { readsAt } from "../src/daemon/commit-reads";
import { UNDECIDED_CEILING, inspectionBefore, stepOwed } from "../src/daemon/chain/step";
import { carriedDecided } from "../src/daemon/chain/carried";
import { commitFixPass, commitGateRun, commitInspection, commitRuling, commitVerdict, crafterRouting, planOf, roundRecord } from "./chain-roles";
import { BRANCH, commandWorld } from "./chain-command-run";
import { type Cleanups, DIRECTORY, HEADING, TODAY, NAME, commitAll, head, status, write } from "./chain-work-item";
import { git, temporaryRepository } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A repository on `main` whose routing names a crafter, committed, with no plan and no build: what a stage reads, and the read of the standing at its head. */
const crafted = () => {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const worktree = made.repo;
  const base = head(worktree);
  write(worktree, `${DIRECTORY}/routing.md`, crafterRouting("main"));
  commitAll(worktree, "chore: declare the routing");
  const read = () => standingOf(worktree, join(worktree, DIRECTORY), head(worktree), base, "worktree");
  return { worktree, base, read };
};

describe("the plan a crafter builds to, as the standing reads it (scenario 10 of #54)", () => {
  it("owes the rest `unplanned` where the routing names a crafter and the head holds no plan and no build", async () => {
    const { read } = crafted();
    expect(stepOwed(await read())).toEqual({ is: "unplanned" });
  });

  it("refuses a plan whose Status cell does not read, with the file and the line", async () => {
    const { worktree, read } = crafted();
    // A plan whose Status cell holds other text is refused, and the plan is read under a crafter alone.
    write(worktree, `${DIRECTORY}/frame/plan.md`, planOf(["done"]));
    commitAll(worktree, "chore: record a plan by hand");
    await expect(read()).rejects.toThrow(new ChainStop(`the reader refuses line 7 of ${DIRECTORY}/frame/plan.md: phase 1's Status cell reads "done", where it is empty, a commit between backticks or \`deferred #<issue>\``));
  });

  it("owes round 1 on a branch built with no plan, as on a branch a person built", async () => {
    const { worktree, read } = crafted();
    write(worktree, "feature.txt", "A greeting\n");
    commitAll(worktree, "feat: greet, with no plan");
    expect(stepOwed(await read())).toMatchObject({ is: "round", round: 1 });
  });

  it("reads no plan once the head holds a round record: a Status cell another builder wrote with no backticks stops nothing, and the step is the one the round record owes (round 1, finding 3)", async () => {
    const { worktree, base, read } = crafted();
    write(worktree, "feature.txt", "A greeting\n");
    const built = commitAll(worktree, "feat: greet, with no plan");
    write(worktree, `${DIRECTORY}/trail/rounds/round-1.md`, roundRecord(HEADING(1), `${built} against ${base}`));
    commitAll(worktree, "chore: record review round 1");
    const owed = stepOwed(await read());
    write(worktree, `${DIRECTORY}/frame/plan.md`, planOf(["456b0af7"]));
    commitAll(worktree, "chore: record a plan a pane's session closed");
    expect(stepOwed(await read())).toEqual(owed);
    expect(owed.is).not.toBe("build");
    expect(git(worktree, "status", "--porcelain")).toBe("");
  });
});

describe("the base a branch is read against (#457)", () => {
  /** The base a chain reads a branch against, as a commit, the way the daemon reads a work item's base commit. */
  const baseAt = (commit: string): ChainBase => ({ named: commit, commit, reads: commit, branch: null });

  it("refuses a branch that left its base, with a sentence that names the commit it was cut at and says how a base is named: a branch reset onto a line that does not hold that commit, and none where the branch holds it", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const repo = made.repo;
    write(repo, "base.txt", "The base\n");
    const base = commitAll(repo, "feat: the base");
    write(repo, "feature.txt", "A greeting\n");
    const kept = commitAll(repo, "feat: greet");
    expect(await whyNoBase(readsAt(repo), kept, baseAt(base), BASE_NAMED_IN_A_PANE)).toBeNull();
    // Another line from the repository's first commit, which does not hold the commit the branch was cut at.
    git(repo, "checkout", "--quiet", "-b", "aside", "main~2");
    write(repo, "feature.txt", "A greeting\n");
    const moved = commitAll(repo, "feat: greet again");
    expect(await whyNoBase(readsAt(repo), moved, baseAt(base), BASE_NAMED_IN_A_PANE)).toBe(`The branch no longer holds ${base.slice(0, 7)}, the commit its chain reads it against, so a round has no base to read the branch against. ${BASE_NAMED_IN_A_PANE}`);
  });

  it("refuses a branch that merged another work item's branch that the base does not hold, with the sentence that names the merge, the commit it took and its work item, and none before the merge (scenario 6 of #457)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    const repo = made.repo;
    const base = head(repo);
    git(repo, "checkout", "--quiet", "-b", "took");
    // The work item's routing, committed with its own trailer, which names no other work item.
    write(repo, "agentory/threads/1795388700-took/routing.md", routingText("1795388700-took", "took", TODAY));
    git(repo, "add", "agentory");
    git(repo, "commit", "--quiet", "-m", "chore: declare the routing by hand", "-m", "IADD-Routing: 1795388700-took");
    expect(await whyTookUnmerged(repo, head(repo), baseAt(base), "1795388700-took")).toBeNull();
    // Another work item's branch from the base, whose commit carries its routing trailer.
    git(repo, "checkout", "--quiet", "-b", "other", base);
    write(repo, "other.txt", "Other\n");
    git(repo, "add", "other.txt");
    // Committed a minute after the work item's own commit, so that commit is the oldest the reading lists, as it is where a branch is merged after it was made.
    execFileSync("git", ["commit", "--quiet", "-m", "feat: other", "-m", "IADD-Routing: 1795388800-other"], { cwd: repo, env: { ...process.env, GIT_COMMITTER_DATE: new Date(Date.now() + 60_000).toISOString() } });
    const taken = head(repo);
    git(repo, "checkout", "--quiet", "took");
    git(repo, "merge", "--quiet", "--no-ff", "-m", "merge other", "other");
    const merge = head(repo);
    expect(await whyTookUnmerged(repo, merge, baseAt(base), "1795388700-took")).toBe(takenWorkSays({ at: merge, commit: taken, workItem: "1795388800-other" }));
  });
});

describe("the inspection the head holds", () => {
  it("refuses a line of the inspection the head holds, with the file and the line, and leaves the file as it is", async () => {
    const made = commandWorld();
    cleanups.push(() => rmSync(made.base, { recursive: true, force: true }));
    commitInspection(made.repo, { workItem: NAME, branch: BRANCH, base: made.main });
    appendFileSync(join(made.repo, DIRECTORY, "inspection.md"), "\n<!-- a note of the person's -->\n");
    commitAll(made.repo, "docs: note the inspection");
    const unread = git(made.repo, "show", `HEAD:${DIRECTORY}/inspection.md`);
    await expect(standingOf(made.repo, join(made.repo, DIRECTORY), head(made.repo), "main", "worktree")).rejects.toThrow(new RegExp(`^the reader refuses line \\d+ of ${DIRECTORY}/inspection\\.md: the line begins with \`<!--\``, "u"));
    expect([git(made.repo, "show", `HEAD:${DIRECTORY}/inspection.md`), status(made.repo)]).toEqual([unread, []]);
  });
});

/** A repository on the branch `BRANCH` whose one commit after `main` is the build, with the records root on `main`, built once for the file. */
const builtWork = world(() => commandWorld());
/** The same repository whose records root sets no `Small change`, so a fix of one line is small by the defaults. */
const smallWork = world(() => commandWorld("true", null));
/** The standing at the head of a copy of a world. */
const read = (repo: string) => standingOf(repo, join(repo, DIRECTORY), head(repo), "main", "worktree");
const DAEMON = { settles: true };
const question = (run: number): string => `Does run ${String(run)} read the frame as the build does?`;
const ANSWERED = { kind: "answered" as const, decided: "The frame's item 4 covers it.", grounds: "Read in `frame/design.md`." };
/** A copy of the built world with the routing, round 1 and the broad gate's run committed, and one `undecided` verdict on the gate's commit with no ruling after it. */
async function askedOnce() {
  const { repo, main } = await builtWork.copy(cleanups);
  const gated = commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main, inspection: false });
  commitVerdict(repo, { workItem: NAME, at: gated, verdict: `undecided question: ${question(1)}` });
  return repo;
}
/** Commits on `main` a file outside the work item's directory, and merges `main` into the branch with `resolve` run on the merge before its commit. */
function mergeMain(repo: string, resolve: () => void = () => undefined): void {
  git(repo, "checkout", "--quiet", "main");
  write(repo, "on-main.txt", "on main\n");
  commitAll(repo, "feat: on main");
  git(repo, "checkout", "--quiet", BRANCH);
  git(repo, "merge", "--no-ff", "--no-commit", "--quiet", "main");
  resolve();
  git(repo, "commit", "--quiet", "-m", "chore: merge main");
}

describe("the ruling on the inspector's question (#538)", () => {
  it("owes the ruling on the newest verdict's question before another inspection where a chain was cut between the verdict's commit and the ruling's, with `defer` offered past the ceiling, and once the ruling carries the question, the inspection that names it (scenario 16)", async () => {
    const { repo, main } = await builtWork.copy(cleanups);
    const gated = commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main, inspection: false });
    for (const run of [1, 2]) {
      commitVerdict(repo, { workItem: NAME, at: run === 1 ? gated : undefined, verdict: `undecided question: ${question(run)}` });
      commitRuling(repo, { workItem: NAME, decision: ANSWERED });
    }
    commitVerdict(repo, { workItem: NAME, verdict: `undecided question: ${question(3)}` });
    // The third verdict stands and its ruling does not, as a chain cut between the two leaves the records.
    const cut = await read(repo);
    expect(stepOwed(cut)).toMatchObject({ is: "inspection", run: 4 });
    expect(inspectionBefore(cut, UNDECIDED_CEILING, DAEMON)).toEqual({ is: "ruling", run: 3, question: question(3), defers: true });
    commitRuling(repo, { workItem: NAME, decision: { kind: "route", decided: carriedDecided(question(3)), grounds: "Neither the frame nor a policy says.", heavy: "The question stands unanswered in the merged code unless the person acts on it." } });
    const ruled = await read(repo);
    expect(stepOwed(ruled)).toMatchObject({ is: "inspection", run: 4 });
    expect(inspectionBefore(ruled, UNDECIDED_CEILING, DAEMON)).toEqual({ is: "inspect", carried: [{ id: 3, question: question(3) }] });
  });

  it("owes the gate and then the ruling, before another inspection and with no round, where a merge of the base that git made stands between the verdict and the ruling: the merge brings a path of the gate's input, and its subject hides neither the verdict nor the ruling (scenario 20)", async () => {
    const repo = await askedOnce();
    mergeMain(repo);
    expect(git(repo, "rev-list", "--parents", "-n", "1", "HEAD").trim().split(" ")).toHaveLength(3);
    const merged = await read(repo);
    expect([merged.unruled, stepOwed(merged).is]).toEqual([true, "gate"]);
    commitGateRun(repo, { workItem: NAME, base: git(repo, "rev-parse", "main").trim() });
    const gated = await read(repo);
    expect(stepOwed(gated)).toMatchObject({ is: "inspection", run: 2 });
    expect(inspectionBefore(gated, UNDECIDED_CEILING, DAEMON)).toEqual({ is: "ruling", run: 1, question: question(1), defers: false });
    commitRuling(repo, { workItem: NAME, decision: ANSWERED });
    const ruled = await read(repo);
    expect([ruled.unruled, inspectionBefore(ruled, UNDECIDED_CEILING, DAEMON)]).toEqual([false, { is: "inspect", carried: null }]);
    expect(stepOwed(ruled)).toMatchObject({ is: "inspection", run: 2 });
  });

  it("owes the round and the gate before the ruling where the merge of the base between the verdict and the ruling carries a resolution a party wrote outside the work item's directory, and then the ruling before the inspection (scenario 20, with #536's H3)", async () => {
    const repo = await askedOnce();
    // The resolution holds a file that neither parent holds, as a hand resolution of a conflict does.
    mergeMain(repo, () => {
      write(repo, "resolved.txt", "Written by hand in the merge\n");
      git(repo, "add", "resolved.txt");
    });
    const merged = await read(repo);
    const round = stepOwed(merged);
    expect([merged.unruled, round]).toMatchObject([true, { is: "round", round: 2 }]);
    if (round.is !== "round") return;
    write(repo, `${DIRECTORY}/trail/rounds/round-2.md`, roundRecord(HEADING(2), round.target));
    commitAll(repo, "chore: record review round 2");
    expect(stepOwed(await read(repo)).is).toBe("gate");
    commitGateRun(repo, { workItem: NAME, base: git(repo, "rev-parse", "main").trim() });
    expect(inspectionBefore(await read(repo), UNDECIDED_CEILING, DAEMON)).toEqual({ is: "ruling", run: 1, question: question(1), defers: false });
  });
});

describe("the confirmation a small fix pass owes (#562)", () => {
  it("owes the gate and the inspection after a last fix pass small by count, with no round 2, the inspection owing `round-1#1`; a commit of the records after the verdict lapses it, and the next inspection owes the finding again (S1, S13)", async () => {
    const { repo, main } = await smallWork.copy(cleanups);
    commitFixPass(repo, { workItem: NAME, branch: BRANCH });
    expect(stepOwed(await read(repo)).is).toBe("gate");
    const gated = commitGateRun(repo, { workItem: NAME, base: main });
    expect(stepOwed(await read(repo))).toMatchObject({ is: "inspection", run: 1, owed: ["round-1#1"] });
    expect(existsSync(join(repo, DIRECTORY, "trail/rounds/round-2.md"))).toBe(false);
    commitVerdict(repo, { workItem: NAME, at: gated, confirms: ["round-1#1"] });
    expect(stepOwed(await read(repo)).is).toBe("cleared");
    // S13: a note in the records after the verdict lapses it, and the next run confirms the same close again, since the check reads the newest block.
    write(repo, `${DIRECTORY}/notes.md`, "A note.\n");
    commitAll(repo, "docs: note the work item");
    expect(stepOwed(await read(repo))).toMatchObject({ is: "inspection", run: 2, owed: ["round-1#1"] });
  });

  it("owes round 2 on the commits after round 1's target where a withheld verdict leaves the owed finding unconfirmed, and then the gate and the inspection with none owed (S4)", async () => {
    const { repo, main } = await smallWork.copy(cleanups);
    const { routed } = commitFixPass(repo, { workItem: NAME, branch: BRANCH });
    const gated = commitGateRun(repo, { workItem: NAME, base: main });
    commitVerdict(repo, { workItem: NAME, at: gated, verdict: "withheld reason: `round-1#1` is not fixed at `feature.txt:1`" });
    const round = stepOwed(await read(repo));
    expect(round).toMatchObject({ is: "round", round: 2 });
    if (round.is !== "round") return;
    expect(round.target).toMatch(new RegExp(`^[0-9a-f]{40}, fixes ${routed}\\.\\.[0-9a-f]{40}$`, "u"));
    write(repo, `${DIRECTORY}/trail/rounds/round-2.md`, roundRecord(HEADING(2), round.target, [], ["round-1#1"]));
    commitAll(repo, "chore: record review round 2");
    commitGateRun(repo, { workItem: NAME, base: main });
    expect(stepOwed(await read(repo))).toMatchObject({ is: "inspection", run: 2, owed: [] });
  });
});
