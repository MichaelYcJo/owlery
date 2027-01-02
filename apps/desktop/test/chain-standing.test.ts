// layer: process
// The standing of a work item's chain as `src/daemon/chain/standing.ts#standingOf`
// reads it from a repository, and the step `chain/step.ts#stepOwed` owes on
// it: the records, the plan, the verdicts and the rulings at a head, the
// ruling an inspection owes first (`chain/step.ts#inspectionBefore`), the
// base round 1's record names (`baseOf`, `recordedBase`), and why a
// branch has no base to be read against (`whyNoBase`, `whyTookUnmerged`). Each case calls the
// two on a repository of its own or on a copy of the file's world, and
// starts no daemon. The step on a standing given as a value stands in
// `chain.test.ts`, and the chain the daemon runs on a step in the
// `chain-*.test.ts` files of the layer `pty`.
import { execFileSync } from "node:child_process";
import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ChainStop } from "../src/daemon/chain/says";
import { BASE_NAMED_IN_A_PANE, type ChainBase, baseOf, buildAt, frameAt, recordedBase, roundBase, standingOf, takenWorkSays, whyNoBase, whyTookUnmerged } from "../src/daemon/chain/standing";
import { INSPECTION_RULING_SUBJECT, VERDICT_SUBJECT } from "../src/daemon/chain/record-names";
import { settlementDecided, settlementGrounds, withSettlementCloses } from "../src/daemon/chain/settlement";
import { weighingDecided } from "../src/daemon/chain/should-weighing";
import { withDecision, withStep } from "../src/daemon/decision-record-text";
import { MARKER } from "../src/shared/protocol-repository";
import { routingText } from "../src/daemon/chain/routing";
import { readsAt } from "../src/daemon/commit-reads";
import { type Settled, UNDECIDED_CEILING, inspectionBefore, stepOwed } from "../src/daemon/chain/step";
import { carriedDecided } from "../src/daemon/chain/carried";
import { rulingGrounds } from "../src/daemon/chain/inspector-ruling";
import { failureRecordText, withFailureClose } from "../src/daemon/gate-failure-record";
import { REVIEW_ALONE, closeFinding, commitFix, commitFixPass, commitGateRun, commitInspection, commitRuling, commitVerdict, crafterRouting, gateRecord, inspectionWith, linedRecord, planOf, roundRecord } from "./chain-roles";
import { BRANCH, commandWorld } from "./chain-command-run";
import { A, type Cleanups, DIRECTORY, HEADING, TODAY, NAME, commitAll, head, status, write } from "./chain-work-item";
import { git, temporaryRepository } from "./repositories";
import { world } from "./worlds";

/** How a stop on a record of the head ends: what a person does about it. */
const MEND = "Mend the record and commit it, since Owlery reads it from the branch's last commit";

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

  it("owes a build by `frameAt` where the order owes one: with an open phase, and neither with no plan, with every phase closed nor once a round record stands (#927)", async () => {
    const { worktree, base, read } = crafted();
    const owes = async () => [(await frameAt(worktree, join(worktree, DIRECTORY), head(worktree))).buildOwed, stepOwed(await read()).is === "build"];
    const planned = async (status: string) => {
      write(worktree, `${DIRECTORY}/frame/plan.md`, planOf([status]));
      commitAll(worktree, "chore: record the plan");
      return owes();
    };
    const none = await owes();
    const closed = await planned("`456b0af7`");
    const open = await planned("");
    write(worktree, `${DIRECTORY}/trail/rounds/round-1.md`, roundRecord(HEADING(1), `${head(worktree)} against ${base}`));
    commitAll(worktree, "chore: record review round 1");
    expect({ none, closed, open, rounded: await owes() }).toEqual({ none: [false, false], closed: [false, false], open: [true, true], rounded: [false, false] });
  });

  it("holds a frame by `frameAt` where the head holds `frame/design.md`, beside a plan that does not read and beside a round record alike, and none where the worktree alone does (#590)", async () => {
    const { worktree } = crafted();
    const reads = () => frameAt(worktree, join(worktree, DIRECTORY), head(worktree));
    write(worktree, `${DIRECTORY}/frame/design.md`, "# Design\n");
    expect(await reads()).toEqual({ framed: false, buildOwed: false, buildAfter: [] });
    write(worktree, `${DIRECTORY}/frame/plan.md`, "# Plan\n\nThe work is one phase.\n");
    commitAll(worktree, "docs: frame the work item");
    expect(await reads()).toEqual({ framed: true, buildOwed: true, buildAfter: [] });
    write(worktree, `${DIRECTORY}/trail/rounds/round-1.md`, "# Round 1\n");
    commitAll(worktree, "chore: record review round 1");
    expect(await reads()).toEqual({ framed: true, buildOwed: false, buildAfter: [] });
  });

  it("names by `frameAt` the issues the plan's build waits for while the build is owed, and none where the block does not read, every phase closed or a round record stands (#1004)", async () => {
    const { worktree } = crafted();
    const planned = async (after: string, status = "", phases = planOf([status])) => {
      write(worktree, `${DIRECTORY}/frame/plan.md`, `${phases}\n## Overlap with the release\n\n\`\`\`iadd\nbuild-after: ${after}\n\`\`\`\n`);
      commitAll(worktree, "chore: record the plan");
      return (await frameAt(worktree, join(worktree, DIRECTORY), head(worktree))).buildAfter;
    };
    expect({ named: await planned("#8 #9"), unread: await planned("8"), closed: await planned("#8", "`456b0af7`"), phases: await planned("#8", "", "# Plan\n\nThe work is one phase.\n") }).toEqual({ named: [8, 9], unread: [], closed: [], phases: [8] });
    write(worktree, `${DIRECTORY}/trail/rounds/round-1.md`, "# Round 1\n");
    commitAll(worktree, "chore: record review round 1");
    expect(await planned("#9")).toEqual([]);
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

  it("refuses a branch that merged another work item's branch that the base does not hold, with the sentence that names the merge, the commit it took and its work item, whichever of the routing keys, `IADD-Routing:` or `AICD-Routing:`, the commit carries, and none before the merge (scenario 6 of #457)", async () => {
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
    // A commit written under the method's new name carries `AICD-Routing:` alone, and the chain start names it as well (Scope item 1 of #1426).
    git(repo, "checkout", "--quiet", "-b", "aicd", base);
    write(repo, "aicd.txt", "Aicd\n");
    git(repo, "add", "aicd.txt");
    execFileSync("git", ["commit", "--quiet", "-m", "feat: aicd", "-m", "AICD-Routing: 1795388900-aicd"], { cwd: repo, env: { ...process.env, GIT_COMMITTER_DATE: new Date(Date.now() + 60_000).toISOString() } });
    const aicd = head(repo);
    git(repo, "checkout", "--quiet", "took");
    git(repo, "reset", "--quiet", "--hard", `${merge}^1`);
    git(repo, "merge", "--quiet", "--no-ff", "-m", "merge aicd", "aicd");
    const aicdMerge = head(repo);
    expect(await whyTookUnmerged(repo, aicdMerge, baseAt(base), "1795388700-took")).toBe(takenWorkSays({ at: aicdMerge, commit: aicd, workItem: "1795388900-aicd" }));
  });
});

describe("a round's record the head holds", () => {
  it("is refused at the line of a fence it leaves open, with what to change, still where the worktree alone is mended, and is read once the mended record is committed, so its findings can be closed (S11 of #2104)", async () => {
    const { repo, main } = await builtWork.copy(cleanups);
    const path = `${DIRECTORY}/trail/rounds/round-1.md`;
    const whole = roundRecord(HEADING(1), `${head(repo)} against ${main}`, [1]);
    write(repo, path, `${whole}\`\`\`\`ts\ngreet();\n\`\`\`\n`);
    commitAll(repo, "docs: record round 1");
    const refused = new RegExp(`^the reader refuses line ${String(whole.split("\n").length)} of ${path}: .* the fence opened here never closes, .*: close it with as many marks as it opens with, or delete it\\. ${MEND}$`, "u");
    await expect(read(repo)).rejects.toThrow(refused);
    write(repo, path, `${whole}\`\`\`\`ts\ngreet();\n\`\`\`\`\n`);
    await expect(read(repo)).rejects.toThrow(refused);
    commitAll(repo, "docs: close the fence of round 1's record");
    expect((await read(repo)).rounds.map(({ findings }) => findings.map(({ number, close }) => [number, close]))).toEqual([[[1, null]]]);
    expect(stepOwed(await read(repo))).toMatchObject({ is: "fix-pass", round: 1 });
  });
});

describe("the inspection the head holds", () => {
  it("refuses a line of the inspection the head holds, with the file and the line, and leaves the file as it is", async () => {
    const { repo, main } = await builtWork.copy(cleanups);
    commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main });
    appendFileSync(join(repo, DIRECTORY, "inspection.md"), "\n```aicd\n");
    commitAll(repo, "docs: note the inspection");
    const unread = git(repo, "show", `HEAD:${DIRECTORY}/inspection.md`);
    await expect(read(repo)).rejects.toThrow(new RegExp(`^the reader refuses line \\d+ of ${DIRECTORY}/inspection\\.md: the block opened here has no closing line.*\\. ${MEND}$`, "u"));
    expect([git(repo, "show", `HEAD:${DIRECTORY}/inspection.md`), status(repo)]).toEqual([unread, []]);
  });

  it("refuses a newer section whose verdict's block is misspelt, with its heading's line, in place of the cleared verdict above it (S40 of #2237)", async () => {
    const { repo, main } = await builtWork.copy(cleanups);
    commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main });
    appendFileSync(join(repo, DIRECTORY, "inspection.md"), "\n## Run 2\n\n```aicd \ntarget: 0123abc against main\nVerdict: withheld reason: a\n```\n");
    commitAll(repo, "docs: note the inspection");
    await expect(read(repo)).rejects.toThrow(new RegExp(`^the reader refuses line \\d+ of ${DIRECTORY}/inspection\\.md: \`## Run 2\` stands below the newest verdict that reads.*\\. ${MEND}$`, "u"));
  });

  it("refuses a cleared run that a comment holds, with its heading's line, as an inspection a person took back (S46 of #2237)", async () => {
    const { repo, main } = await builtWork.copy(cleanups);
    commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main });
    const file = join(repo, DIRECTORY, "inspection.md");
    writeFileSync(file, `${readFileSync(file, "utf8").replace("## Run 1\n", "<!-- taken back\n## Run 1\n")}-->\n`);
    commitAll(repo, "docs: take the inspection back");
    await expect(read(repo)).rejects.toThrow(new RegExp(`^the reader refuses line \\d+ of ${DIRECTORY}/inspection\\.md: \`## Run 1\` may be commented out, .*\\. ${MEND}$`, "u"));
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

describe("the broad gate's record as the standing reads it", () => {
  const GATE = `${DIRECTORY}/trail/gate.md`;

  it("counts no run but one a commit holds: a run block the worktree holds and no commit does leaves the gate owed", async () => {
    const { repo, main } = await builtWork.copy(cleanups);
    write(repo, `${DIRECTORY}/routing.md`, routingText(NAME, BRANCH, TODAY));
    const routed = commitAll(repo, "chore: declare the work item's routing");
    write(repo, `${DIRECTORY}/trail/rounds/round-1.md`, roundRecord(HEADING(1), `${routed} against main`));
    const at = commitAll(repo, "chore: record review round 1");
    write(repo, GATE, gateRecord(NAME, [[at, main]]));
    expect(stepOwed(await read(repo)).is).toBe("gate");
    commitAll(repo, "chore: record the broad gate's run");
    expect(stepOwed(await read(repo)).is).toBe("inspection");
  });

  it("refuses a line of the gate's record the head holds, with the file and the line, and leaves the file as it is; owes the gate again where the newest run names a commit the repository does not hold, and no inspection after that run, since only the closing records changed since the cleared commit", async () => {
    const { repo, main } = await builtWork.copy(cleanups);
    commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main });
    expect(stepOwed(await read(repo)).is).toBe("cleared");
    const file = join(repo, GATE);
    const unread = `${readFileSync(file, "utf8")}\n\`\`\`aicd\n`;
    writeFileSync(file, unread);
    commitAll(repo, "docs: note the gate");
    await expect(read(repo)).rejects.toThrow(new RegExp(`^the reader refuses line 9 of ${DIRECTORY}/trail/gate\\.md: the block opened here has no closing line.*\\. ${MEND}$`, "u"));
    expect([readFileSync(file, "utf8"), status(repo)]).toEqual([unread, []]);

    writeFileSync(file, gateRecord(NAME, [["f".repeat(40), main]]));
    const rewritten = commitAll(repo, "docs: name a run no commit bears");
    expect(stepOwed(await read(repo)).is).toBe("gate");
    writeFileSync(file, gateRecord(NAME, [["f".repeat(40), main], [rewritten, main]]));
    commitAll(repo, "chore: record the broad gate's run");
    expect(stepOwed(await read(repo)).is).toBe("cleared");
  });

  it("stops where the newest run of the broad gate, or of another check, holds an `on-base:` or `on-base-by-hand:` line, which the plugin's gate writes for a run that failed in the files it names, and reads on once a run that passed stands below it (#1687)", async () => {
    const { repo, main } = await builtWork.copy(cleanups);
    commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main });
    const at = head(repo);
    const file = join(repo, GATE);
    const block = (...lines: string[]): string => ["", "```aicd", `run: ${at} against ${main}`, ...lines, "```", ""].join("\n");
    const failed = block("on-base: `a/x.test.ts`", "on-base-by-hand: `a/y.test.ts`", "plugin: 0.64.0");
    writeFileSync(file, `${gateRecord(NAME, [[at, main]])}${failed}`);
    commitAll(repo, "chore: record the plugin's gate run");
    const says = (what: string, line: number, files: string): string => `${what} in ${GATE}, at line ${String(line)}, failed on ${at} in ${files}, which its block records as failing at the base too; Owlery takes no such run as a pass, so the person decides whether the check runs again`;
    await expect(read(repo)).rejects.toThrow(new ChainStop(says("the broad gate's newest run", 9, "`a/x.test.ts`, `a/y.test.ts`")));

    writeFileSync(file, `${gateRecord(NAME, [[at, main]])}${failed}${block()}`);
    commitAll(repo, "chore: record the broad gate's run");
    expect(stepOwed(await read(repo)).is).toBe("cleared");

    appendFileSync(file, block("on-base: `a/x.test.ts`", "check: lint"));
    commitAll(repo, "chore: record the plugin's run of lint");
    await expect(read(repo)).rejects.toThrow(new ChainStop(says("the newest run of the check lint", 20, "`a/x.test.ts`")));
  });
});

describe("the weighing of a round's `should` findings as the standing reads it (#1790)", () => {
  it("lists the last round's open `should` findings, and reads the weighing as standing only once the head's record of its round closes what it sent on, so a weighing cut before its commit is owed again and one cut after it is not (S7)", async () => {
    const { repo } = await builtWork.copy(cleanups);
    write(repo, `${DIRECTORY}/routing.md`, routingText(NAME, BRANCH, TODAY));
    const routed = commitAll(repo, "chore: declare the work item's routing");
    const file = `${DIRECTORY}/trail/rounds/round-1.md`;
    const record = linedRecord(HEADING(1), `${routed} against main`, [1, 2, 3], { should: [2, 3] });
    write(repo, file, record);
    commitAll(repo, "chore: record review round 1");
    const weighed: Settled[] = [
      { finding: 2, settles: "fix", grounds: "One line." },
      { finding: 3, settles: "follow-up", grounds: "Two files." },
    ];
    write(repo, `${DIRECTORY}/decisions.md`, withDecision("", { kind: "route", decided: weighingDecided(1, weighed), grounds: settlementGrounds(1, weighed), by: "orchestrator" }));
    write(repo, file, withSettlementCloses(record, weighed, "the weighing's")(1));
    const cut = await read(repo);
    expect([cut.shoulds, cut.weighings]).toEqual([[2, 3], []]);
    commitAll(repo, "chore: record the orchestrator's judgment after round 1");
    const stood = await read(repo);
    expect([stood.shoulds, stood.weighings, stood.settlements]).toEqual([[2], [{ id: 1, round: 1, settled: weighed }], []]);
    expect(stepOwed(stood)).toMatchObject({ is: "fix-pass", round: 1, open: [1, 2] });
  });
});

describe("the failure records as the standing reads them (#147)", () => {
  const FAILURES = `${DIRECTORY}/trail/gate-failures`;
  /** A copy of the built world whose routing and round 1 are committed, with the gate owed: the repository, the base and round 1's target. */
  const settled = async (configured?: object) => {
    const { repo, main } = await builtWork.copy(cleanups);
    if (configured !== undefined) {
      write(repo, "agentory/config.json", `${JSON.stringify(configured, null, 2)}\n`);
      commitAll(repo, "chore: name the gate's input");
    }
    write(repo, `${DIRECTORY}/routing.md`, routingText(NAME, BRANCH, TODAY));
    const routed = commitAll(repo, "chore: declare the work item's routing");
    write(repo, `${DIRECTORY}/trail/rounds/round-1.md`, roundRecord(HEADING(1), `${routed} against main`));
    commitAll(repo, "chore: record review round 1");
    return { repo, main, routed };
  };
  /** Commits failure record `number` of the broad gate at the head, and gives its path and the commit it names. */
  const fail = (repo: string, number: number): { path: string; ran: string } => {
    const ran = head(repo);
    const path = `${FAILURES}/failure-${String(number)}.md`;
    write(repo, path, failureRecordText({ workItem: NAME, number, check: "broad gate", head: ran, exit: 1 }));
    commitAll(repo, "chore: record a failure of the broad gate");
    return { path, ran };
  };

  it("reads an open record that holds at the head past its own commit, owes no round for it, and owes the round on a `fixed` close round 1's target does not hold, then the gate after round 2, where a passed run is newer than the record and no close passes the gate (S2 and S10 of #147)", async () => {
    const { repo, main, routed } = await settled();
    const { path, ran } = fail(repo, 1);
    const open = await read(repo);
    expect(open.failures).toEqual([{ number: 1, check: "broad gate", head: ran, exit: 1, path, close: null, holds: true, passedSince: false }]);
    expect([open.failuresAfter, stepOwed(open)]).toEqual([[], { is: "gate", round: 1, head: head(repo), check: "broad gate" }]);
    const fix = commitFix(repo);
    write(repo, path, withFailureClose(readFileSync(join(repo, path), "utf8"), { verdict: "fixed", commit: fix, cases: ["greets"], answer: null }));
    commitAll(repo, "chore: record the pass on failure 1");
    const fixed = await read(repo);
    expect(fixed.failures.map(({ holds, close }) => [holds, close?.verdict])).toEqual([[false, "fixed"]]);
    expect(fixed.failuresAfter).toEqual([path]);
    const round2 = stepOwed(fixed);
    expect(round2).toMatchObject({ is: "round", round: 2, from: routed });
    if (round2.is !== "round") return;
    write(repo, `${DIRECTORY}/trail/rounds/round-2.md`, roundRecord(HEADING(2), round2.target));
    commitAll(repo, "chore: record review round 2");
    const read2 = await read(repo);
    expect([read2.failuresAfter, stepOwed(read2).is]).toEqual([[], "gate"]);
    commitGateRun(repo, { workItem: NAME, base: main });
    const passed = await read(repo);
    expect(passed.failures.map(({ passedSince }) => passedSince)).toEqual([true]);
    expect(stepOwed(passed).is).toBe("inspection");
  });

  it("holds a record past its own commit, its close's and a gate run's where the gate's input names the work item's records too, and not past another record's commit; owes no round for a `rejected` close; and reads a passed run as newer only where it names a later commit that holds the record's (#147, H1)", async () => {
    const { repo, main, routed } = await settled({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true", "Check inputs": { "Broad gate": ["."] } });
    const { path, ran } = fail(repo, 1);
    write(repo, path, withFailureClose(readFileSync(join(repo, path), "utf8"), { verdict: "rejected", answer: "It fails on the base too." }));
    commitAll(repo, "chore: record the pass on failure 1");
    const rejected = await read(repo);
    expect([rejected.failures.map(({ holds, close, passedSince }) => [holds, close?.verdict, passedSince]), rejected.failuresAfter]).toEqual([[[true, "rejected", false]], []]);
    // A run older than the record, and a run at the record's own head, are no newer runs.
    for (const at of [routed, ran]) {
      write(repo, `${DIRECTORY}/trail/gate.md`, gateRecord(NAME, [[at, main]]));
      commitAll(repo, "chore: record the broad gate's run");
      expect((await read(repo)).failures.map(({ holds, passedSince }) => [holds, passedSince]), at).toEqual([[true, false]]);
    }
    commitGateRun(repo, { workItem: NAME, base: main });
    expect((await read(repo)).failures.map(({ holds, passedSince }) => [holds, passedSince])).toEqual([[true, true]]);
    write(repo, `${DIRECTORY}/notes.md`, "A note.\n");
    commitAll(repo, "docs: note the work item");
    expect((await read(repo)).failures.map(({ holds }) => holds)).toEqual([false]);
  });

  it("holds no record where a merge of the base after its head left the head without the base's content at a path of the check's input (#147, H1)", async () => {
    const { repo } = await settled();
    fail(repo, 1);
    expect((await read(repo)).failures.map(({ holds }) => holds)).toEqual([true]);
    mergeMain(repo, () => git(repo, "rm", "--quiet", "-f", "on-main.txt"));
    expect((await read(repo)).failures.map(({ holds }) => holds)).toEqual([false]);
  });

  it("refuses a record whose block names another number than its file, and a line of a record the reader refuses, with the file and the line; holds no record of a check the inspector module does not name", async () => {
    const { repo } = await settled();
    const path = `${FAILURES}/failure-2.md`;
    write(repo, path, failureRecordText({ workItem: NAME, number: 3, check: "broad gate", head: head(repo), exit: 1 }));
    commitAll(repo, "chore: record a failure under another number");
    await expect(read(repo)).rejects.toThrow(new ChainStop(`${path} holds the block of failure 3, and its name is failure 2's`));
    write(repo, path, `${failureRecordText({ workItem: NAME, number: 2, check: "lint", head: head(repo), exit: 1 })}\n\`\`\`aicd\n`);
    commitAll(repo, "docs: note the failure");
    await expect(read(repo)).rejects.toThrow(new RegExp(`^the reader refuses line 12 of ${path}: the block opened here has no closing line.*\\. ${MEND}$`, "u"));
    write(repo, path, failureRecordText({ workItem: NAME, number: 2, check: "lint", head: head(repo), exit: 1 }));
    commitAll(repo, "docs: take the note back");
    expect((await read(repo)).failures.map(({ check, holds }) => [check, holds])).toEqual([["lint", false]]);
    // The records are read in the order of their numbers, failure 10 after failure 2 though git lists it first.
    write(repo, `${FAILURES}/failure-10.md`, failureRecordText({ workItem: NAME, number: 10, check: "broad gate", head: head(repo), exit: 2 }));
    commitAll(repo, "chore: record a failure of the broad gate");
    expect((await read(repo)).failures.map(({ number }) => number)).toEqual([2, 10]);
  });
});

describe("the round records as the standing reads them", () => {
  it("reads the rounds in the order of their numbers, round 10 after round 2 though git lists it first, and refuses a round record the reader refuses and a last record whose target names a commit the repository does not hold", async () => {
    const { repo } = await builtWork.copy(cleanups);
    const record = (number: number): string => `${DIRECTORY}/trail/rounds/round-${String(number)}.md`;
    write(repo, `${DIRECTORY}/routing.md`, routingText(NAME, BRANCH, TODAY));
    const target = commitAll(repo, "chore: declare the work item's routing");
    write(repo, record(1), roundRecord(HEADING(1), `${target} against main`));
    const at = commitAll(repo, "chore: record review round 1");
    write(repo, record(2), roundRecord(HEADING(2), `${at}, fixes ${target}..${at}`));
    write(repo, record(10), roundRecord(HEADING(10), `${at}, fixes ${target}..${at}`, [1]));
    commitAll(repo, "chore: record two more rounds");
    expect(stepOwed(await read(repo))).toMatchObject({ is: "fix-pass", round: 10, open: [1] });

    write(repo, record(2), `${HEADING(2)}\n\nA record with no block.\n`);
    commitAll(repo, "chore: break round 2's record");
    await expect(read(repo)).rejects.toThrow(new RegExp(`^the reader refuses ${DIRECTORY}/trail/rounds/round-2\\.md: no round block: `, "u"));
    write(repo, record(2), roundRecord(HEADING(2), `${at}, fixes ${target}..${at}`));
    write(repo, record(10), roundRecord(HEADING(10), `${A}, fixes ${target}..${A}`));
    commitAll(repo, "chore: name a target no commit bears");
    await expect(read(repo)).rejects.toThrow(new ChainStop(`${DIRECTORY}/trail/rounds/round-10.md names the target ${A}, and the repository holds no such commit`));
  });
});

describe("the base round 1's record names", () => {
  it("is the base the chain reads the branch against, whatever base the work item stores, and a branch a pull request is opened against; before that record, the stored base", async () => {
    const { repo, main } = await builtWork.copy(cleanups);
    git(repo, "branch", "release/x", "main");
    write(repo, `${DIRECTORY}/routing.md`, routingText(NAME, BRANCH, TODAY));
    const routed = commitAll(repo, "chore: declare the work item's routing");
    const stated: ChainBase = { named: "main", commit: main, reads: "main", branch: "main" };
    const baseAt = async (at: string): Promise<ChainBase> => baseOf(readsAt(repo), at, await recordedBase(repo, join(repo, DIRECTORY), at), stated);
    expect(await baseAt(routed)).toEqual(stated);
    write(repo, `${DIRECTORY}/trail/rounds/round-1.md`, roundRecord(HEADING(1), `${routed} against release/x`));
    const at = commitAll(repo, "chore: record review round 1");
    expect(await baseAt(at)).toEqual({ named: "release/x", commit: main, reads: "release/x", branch: "release/x" });
  });

  it("is no build where the branch's name for it is gone: the standing and `buildAt` read the build against the commit the work started from, before round 1's record and after it, and a standing with no base that names a commit reads one as built (#927)", async () => {
    const { worktree, base } = crafted();
    const directory = join(worktree, DIRECTORY);
    const reads = async () => {
      const at = head(worktree);
      return [(await standingOf(worktree, directory, at, "gone", "head", ["gone", base])).built, await buildAt(worktree, directory, at, ["gone", base])];
    };
    const unbuilt = await reads();
    write(worktree, `${DIRECTORY}/trail/rounds/round-1.md`, roundRecord(HEADING(1), `${head(worktree)} against gone`));
    commitAll(worktree, "chore: record review round 1");
    const rounded = await reads();
    write(worktree, "feature.txt", "A greeting\n");
    commitAll(worktree, "feat: greet");
    expect({ unbuilt, rounded, built: await reads() }).toEqual({ unbuilt: [false, false], rounded: [false, false], built: [true, true] });
    git(worktree, "reset", "--quiet", "--hard", "HEAD~2");
    expect((await standingOf(worktree, directory, head(worktree), "gone", "head", ["gone"])).built).toBe(true);
    // Where a caller stores no base, as a pane's chain whose base nothing names, the head stands in for it, and a head holds no build against itself.
    expect((await standingOf(worktree, directory, head(worktree), head(worktree), "head", [null])).built).toBe(false);
    await expect(buildAt(worktree, directory, head(worktree), ["gone"])).rejects.toThrow("no base of the branch names a commit");
  });

  it("is what the build is read against first, then the stored branch and then the commit the work started from, and a stored branch whose name no `target:` line takes stands for the commit the record names in its place: with that branch merged in and nothing built there is no build, by the standing and by `buildAt`, for a daemon's chain and for a pane's (#927, #2055)", async () => {
    const { worktree, base } = crafted();
    const directory = join(worktree, DIRECTORY);
    const named = "release/1.0+rc";
    git(worktree, "checkout", "--quiet", "-b", "work");
    git(worktree, "checkout", "--quiet", "-b", named, base);
    write(worktree, "base.txt", "The base's own\n");
    const moved = commitAll(worktree, "feat: the base moves");
    git(worktree, "checkout", "--quiet", "work");
    git(worktree, "merge", "--quiet", "--no-edit", named);
    const reads = async (stored: readonly string[]) => {
      const at = head(worktree);
      return [(await standingOf(worktree, directory, at, roundBase(named, base, at), "head", stored)).built, await buildAt(worktree, directory, at, stored)];
    };
    const stored = await reads([named, base]);
    const pane = await reads([named]);
    // The commit alone, as where nothing names the branch any more: the base's own commit counts from it.
    const commit = await reads(["gone", base]);
    // Round 1's record comes before the stored bases. The commit the work started from is read as the stored branch that holds it, and the branch's tip as itself where no stored branch stands.
    const recorded = async (against: string) => {
      write(worktree, `${DIRECTORY}/trail/rounds/round-1.md`, roundRecord(HEADING(1), `${head(worktree)} against ${against}`));
      commitAll(worktree, "chore: record review round 1");
      return reads(against === base ? [named, base] : ["gone", base]);
    };
    expect({ stored, pane, commit, byBase: await recorded(base), byTip: await recorded(moved) }).toEqual({ stored: [false, false], pane: [false, false], commit: [true, true], byBase: [false, false], byTip: [false, false] });
  });
});

describe("a settlement as the standing reads it", () => {
  it("stands only once the head's round record closes what it rejects and defers, so a chain cut between the decision's write and the commit asks the settlement again (#538 scenario 9)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    write(made.repo, "agentory/README.md", `${MARKER}\n\nOwlery keeps the work records of this repository here.\n`);
    commitAll(made.repo, "chore: add the place for work records");
    git(made.repo, "checkout", "--quiet", "-b", "feature");
    write(made.repo, "feature.txt", "A greeting\n");
    commitAll(made.repo, "feat: greet");
    const at = head(made.repo);
    write(made.repo, `${DIRECTORY}/routing.md`, routingText(NAME, "feature", TODAY, null, REVIEW_ALONE));
    const recordPath = `${DIRECTORY}/trail/rounds/round-1.md`;
    const text = roundRecord(HEADING(1), `${at} against main`, [1, 2]);
    write(made.repo, recordPath, text);
    commitAll(made.repo, "chore: record review round 1");
    const settled = [
      { finding: 1, settles: "reject" as const, grounds: "The greeting needs no full stop." },
      { finding: 2, settles: "fix" as const, grounds: "The code shows where the stop goes." },
    ];
    write(made.repo, `${DIRECTORY}/decisions.md`, withDecision("", { kind: "route", decided: settlementDecided(1, settled), grounds: settlementGrounds(1, settled), by: "orchestrator" }));
    const read = () => standingOf(made.repo, join(made.repo, DIRECTORY), head(made.repo), "main", "worktree");
    const cut = await read();
    expect(cut.settlements).toEqual([]);
    expect(stepOwed(cut)).toMatchObject({ is: "fix-pass", round: 1, open: [1, 2] });
    write(made.repo, recordPath, withSettlementCloses(text, settled)(1));
    commitAll(made.repo, "chore: record the orchestrator's judgment after round 1");
    const committed = await read();
    expect(committed.settlements).toEqual([{ id: 1, round: 1, settled }]);
    expect(stepOwed(committed)).toMatchObject({ is: "fix-pass", round: 1, open: [2] });
  });
});

describe("the chains as the standing reads them (#801)", () => {
  it("counts the chains of the last round's open findings alone, so a finding the record closes stands at no chain's third finding", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    write(made.repo, "agentory/README.md", `${MARKER}\n\nOwlery keeps the work records of this repository here.\n`);
    commitAll(made.repo, "chore: add the place for work records");
    git(made.repo, "checkout", "--quiet", "-b", "feature");
    write(made.repo, "feature.txt", "A greeting\n");
    commitAll(made.repo, "feat: greet");
    write(made.repo, `${DIRECTORY}/routing.md`, routingText(NAME, "feature", TODAY));
    const at = head(made.repo);
    const records = [linedRecord(HEADING(1), `${at} against main`, [1]), linedRecord(HEADING(2), `${at} against main`, [1], { lines: { 1: "reopens: round-1#1" } }), linedRecord(HEADING(3), `${at} against main`, [1, 2], { lines: { 1: "reopens: round-2#1" } })];
    for (const [index, text] of records.entries()) write(made.repo, `${DIRECTORY}/trail/rounds/round-${String(index + 1)}.md`, text);
    commitAll(made.repo, "chore: record review rounds 1 to 3");
    const read = () => standingOf(made.repo, join(made.repo, DIRECTORY), head(made.repo), "main", "worktree");
    expect((await read()).atThird.map(({ finding, findings }) => [finding, findings])).toEqual([[1, ["round-1#1", "round-2#1", "round-3#1"]]]);
    closeFinding(made.repo, `${DIRECTORY}/trail/rounds/round-3.md`, 1, "rejected");
    commitAll(made.repo, "chore: close round 3's finding 1");
    expect((await read()).atThird).toEqual([]);
  });
});

describe("an inspector's verdict as the standing reads whether it is ruled on", () => {
  it("owes the newest `undecided` verdict its ruling where the branch's own newest commit of the two is the verdict's, and owes none where the ruling's commit follows it or the verdict was committed under no verdict subject (#538 scenario 16)", async () => {
    const made = temporaryRepository();
    cleanups.push(made.remove);
    write(made.repo, "agentory/README.md", `${MARKER}\n\nOwlery keeps the work records of this repository here.\n`);
    commitAll(made.repo, "chore: add the place for work records");
    git(made.repo, "checkout", "--quiet", "-b", "feature");
    write(made.repo, "feature.txt", "A greeting\n");
    commitAll(made.repo, "feat: greet");
    write(made.repo, `${DIRECTORY}/routing.md`, routingText(NAME, "feature", TODAY, null, REVIEW_ALONE));
    const file = `${DIRECTORY}/inspection.md`;
    const read = async () => {
      const got = await standingOf(made.repo, join(made.repo, DIRECTORY), head(made.repo), "main", "worktree");
      return [got.verdicts.map(({ is }) => is), got.unruled, inspectionBefore(got, 2, { settles: true }).is] as const;
    };
    write(made.repo, file, inspectionWith(null, NAME, 1, `${head(made.repo)} against main`, "undecided question: May the greeting stand?"));
    commitAll(made.repo, "chore: record something else");
    expect(await read()).toEqual([["undecided"], false, "inspect"]);
    write(made.repo, "notes.txt", "a\n");
    commitAll(made.repo, VERDICT_SUBJECT);
    expect(await read()).toEqual([["undecided"], true, "ruling"]);
    write(made.repo, `${DIRECTORY}/decisions.md`, withDecision("", { kind: "answered", decided: "It may.", grounds: "The frame says so.", by: "orchestrator" }));
    commitAll(made.repo, INSPECTION_RULING_SUBJECT);
    expect(await read()).toEqual([["undecided"], false, "inspect"]);
  });

  it("owes the newest `undecided` verdict no ruling where another commit carried the ruling on that verdict's run to the head, a decision or a step, and still owes it where the worktree alone holds the ruling or the head holds another run's (#1807, S7)", async () => {
    const file = `${DIRECTORY}/decisions.md`;
    const ruling = (run: number) => ({ kind: "answered" as const, decided: `Run ${String(run)} may.`, grounds: rulingGrounds({ run, blob: blob() }, "The frame says so."), by: "orchestrator" });
    const repo = await askedOnce();
    const blob = (): string => git(repo, "rev-parse", `HEAD:${DIRECTORY}/inspection.md`).slice(0, 12);
    const decided = withDecision("", ruling(1));
    write(repo, file, decided);
    expect((await read(repo)).unruled).toBe(true);
    commitAll(repo, "chore: record that the person took step 9");
    expect((await read(repo)).unruled).toBe(false);
    commitVerdict(repo, { workItem: NAME, verdict: `undecided question: ${question(2)}` });
    expect((await read(repo)).unruled).toBe(true);
    write(repo, file, withStep(decided, { does: "Push it.", how: "By hand.", grounds: rulingGrounds({ run: 2, blob: blob() }, "It leaves the machine."), by: "orchestrator" }));
    commitAll(repo, "chore: record something else");
    expect((await read(repo)).unruled).toBe(false);
  });
});
