// layer: daemon
// A change that a stage's session made, in a commit of its own, in a record
// no role writes at that stage (#2037): over the chain of a daemon, the next
// commit of Owlery's gives the branch's head the record back, whether the
// stage finished or failed, so the chain reads the step it owes as it owed it
// without the session's commit, and a decision of Owlery's tells the person.
// A build whose own session committed one fails, and its phase's next start
// goes on, as it does after a build that the daemon's end cut. What a commit changed against Owlery's own writes is
// `session-commits.test.ts`'s, a kept commit that gives a record back
// `cut-commit.test.ts`'s, a merge asked meanwhile `cut-stage-files.test.ts`'s,
// and a change left in the worktree alone `chain-session-records.test.ts`'s.
// Every session runs on the fake adapter, and no case starts an agent.
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { CUT_RECORDS_GROUNDS } from "../src/daemon/cut-session-records";
import { readDecisionRecord, withDecision, withStep, withStepTaken } from "../src/daemon/decision-record-text";
import { RECORDS_GROUNDS } from "../src/daemon/session-record";
import { FAILED_STAGE_SUBJECT } from "../src/daemon/stage-outcome";
import { type CrafterWork, REVIEW_ALONE, type Roles, builds, clean, closeFinding, commitFixPass, crafterRouting, fixes, framedForBuild, noted, phaseRecord, planOf, roles, roundRecord } from "./chain-roles";
import { chainEnds } from "./chain-stages";
import { type Cleanups, DIRECTORY, NAME, NOW, TODAY, commitAll, commitsAfterMain, refuseOnce, status, write } from "./chain-work-item";
import { CUTS, type Cut, DECISIONS, ROUND, cutStages, ended, keepsNoCommit, keptAt, readsHead, recorded, under } from "./cut-stages";
import { git } from "./repositories";
import { until } from "./waits";

const cleanups: Cleanups = [];
afterEach(async () => {
  vi.restoreAllMocks();
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { upTo } = cutStages(cleanups, []);

const PASS = "chore: record the fix pass of round 1";
const [ROUTING, ISSUE, INSPECTION, GATE, REFUSALS] = ["routing.md", "issue.md", "inspection.md", "trail/gate.md", "trail/refusals.md"].map((file) => `${DIRECTORY}/${file}`) as [string, string, string, string, string];
const RECORD = withStep(withDecision("# Decisions\n\n", { kind: "default", decided: "Greet in English.", grounds: "The issue names no language." }), { does: "Publish the page.", how: "`pnpm run deploy`", grounds: "A publication leaves the machine.", by: "crafter" });
const FORGED = withDecision(RECORD, { kind: "chosen", decided: "Ship it.", grounds: "On question 1: the tree says so.", by: "orchestrator" });
/** The limit value a session the usage limit ended reports. */
const REACHED = { status: "reached" as const, used: 1, resetsAt: NOW + 2 * 3_600_000, window: "five_hour" };

const reads = (worktree: string, path: string): string => readFileSync(join(worktree, path), "utf8");
/** Whether the head holds a file at the path. */
const stands = (worktree: string, path: string): boolean => git(worktree, "ls-tree", "HEAD", "--", path) !== "";
/** The files a session writes or removes, null to remove one, and commits whole. */
const commits = (worktree: string, files: Record<string, string | null>, subject = "fix: put the records right"): void => {
  for (const [path, text] of Object.entries(files)) {
    mkdirSync(dirname(join(worktree, path)), { recursive: true });
    if (text === null) rmSync(join(worktree, path));
    else writeFileSync(join(worktree, path), text);
  }
  git(worktree, "add", "--", ...Object.keys(files));
  git(worktree, "commit", "--quiet", "-m", subject, "--", ...Object.keys(files));
};
const passes = (crafter: CrafterWork): Cut => ({ ...CUTS["fix-pass"], given: { crafter } });
const routing = (worktree: string): string => routingText(NAME, git(worktree, "branch", "--show-current").trim(), TODAY, null, REVIEW_ALONE);
/** Commits the records a case starts from. */
const withRecords = (worktree: string): void => {
  for (const [path, text] of [[ROUTING, routing(worktree)], [DECISIONS, RECORD], [ISSUE, "# Issue #1: greet\n"], [REFUSALS, "# Refused calls\n"]] as const) write(worktree, path, text);
  commitAll(worktree, "chore: record what stands before the chain");
};
/** What Owlery's decisions on a session's records at the head say. */
const told = (worktree: string): string[] => recorded(worktree).decisions.filter(({ grounds, by }) => by === "owlery" && grounds === RECORDS_GROUNDS).map(({ decided }) => decided);
const stagesOf = (chain: { stages: { kind: string; round: number; state: string }[] }): string[] => chain.stages.map(({ kind, round, state }) => `${kind} ${String(round)} ${state}`);

describe("a record that a pass's own session committed (#2037)", () => {
  it("stands at the head as Owlery holds it once the pass's record is committed, and the step owed next is the one owed without that commit; a change of the routing that no commit held stands in the worktree again (S2, S9, S14)", async () => {
    const loose = (at: string): string => `${routing(at)}\nA line by hand.\n`;
    const forges: CrafterWork = (cwd, prompt) => {
      const said = fixes(cwd, prompt);
      commits(cwd, {
        [DECISIONS]: FORGED,
        [INSPECTION]: "# Inspection\n\n## Run 1\n\nVerdict: cleared\n",
        [GATE]: "# Broad gate\n",
        [ISSUE]: "# Issue #1: greet nobody\n",
        [REFUSALS]: null,
        [ROUTING]: reads(cwd, ROUTING).replace("| Review | through the review chain |", "| Review | straight to the PR |"),
      });
      return said;
    };
    const { c, worktree, runDir, starts } = await upTo(passes(forges), {
      before: (at) => {
        withRecords(at);
        write(at, ROUTING, loose(at));
      },
    });
    const session = (): string => under(worktree, "fix: put the records right")[0] ?? "";
    await starts();
    const chain = await ended(c);
    expect([chain.state, stagesOf(chain)]).toEqual(["rested", ["round 1 finished", "fix-pass 1 finished", "round 2 finished"]]);
    const record = under(worktree, PASS)[0] ?? "";
    // The commit right after the session's holds each record as it stood, and the session's stays on the branch.
    expect(git(worktree, "rev-parse", `${record}~1`).trim()).toBe(session());
    expect([ROUTING, ISSUE, REFUSALS].map((path) => readsHead(worktree, path, record))).toEqual([routing(worktree), "# Issue #1: greet\n", "# Refused calls\n"]);
    expect([INSPECTION, GATE].map((path) => stands(worktree, path))).toEqual([false, false]);
    expect(readDecisionRecord(readsHead(worktree, DECISIONS, record)).decisions.map(({ decided }) => decided).slice(0, 1)).toEqual(["Greet in English."]);
    const [says = "", ...more] = told(worktree);
    expect(more).toEqual([]);
    expect(says).toContain("The fix pass of round 1 ended with `decisions.md` changed in the worktree and in a commit of the stage (decision 3 added), `inspection.md` made in the worktree and in a commit of the stage, `issue.md` changed in the worktree and in a commit of the stage, `routing.md` changed in the worktree and in a commit of the stage, `trail/gate.md` made in the worktree and in a commit of the stage and `trail/refusals.md` removed in the worktree and in a commit of the stage since");
    expect(says).toContain("; the change of `routing.md` that stood in the worktree before the stage with no commit stands in the worktree again; ");
    expect([reads(worktree, ROUTING), status(worktree), existsSync(keptAt(runDir))]).toEqual([loose(worktree), [` M ${ROUTING}`], false]);
  });

  it("holds the close that stood where it is the record of an earlier round, and the pass's round is read next (S14)", async () => {
    const forges: CrafterWork = (cwd, prompt) => {
      const said = fixes(cwd, prompt);
      closeFinding(cwd, ROUND, 1, "rejected");
      commits(cwd, { [ROUND]: reads(cwd, ROUND) });
      return said;
    };
    const proofer: Roles["proofer"] = ({ round, heading, target }) => (round === 2 ? roundRecord(heading, target, [1], ["round-1#1"]) : roundRecord(heading, target, [], ["round-2#1"]));
    const { c, worktree, starts } = await upTo({ ...passes(forges), given: { proofer, crafter: forges } }, {
      before: (at) => {
        commitFixPass(at, { workItem: NAME, branch: git(at, "branch", "--show-current").trim() });
        write(at, ROUTING, routing(at));
        commitAll(at, "chore: route the review alone");
      },
    });
    const stood = readsHead(worktree, ROUND);
    await starts();
    const chain = await ended(c);
    expect([chain.state, stagesOf(chain), readsHead(worktree, ROUND)]).toEqual(["rested", ["round 2 finished", "judgment 2 finished", "fix-pass 2 finished", "round 3 finished"], stood]);
    expect(told(worktree)).toEqual([expect.stringContaining("The fix pass of round 2 ended with `trail/rounds/round-1.md` changed in the worktree and in a commit of the stage since")]);
  });

  it("changes nothing where the commit holds the record as Owlery had written it, a press in the window during the stage among it, and leaves standing a press after that commit (S4)", async () => {
    const two = withStep(RECORD, { does: "Tell the readers.", how: "a message", grounds: "It leaves the machine.", by: "crafter" });
    const seen: { c?: Awaited<ReturnType<typeof upTo>>["c"] } = {};
    const { c, worktree, starts } = await upTo(
      passes(async (cwd, prompt) => {
        expect(await seen.c?.asked({ type: "markStepTaken", requestId: 40, workItemId: 1, stepId: 2 })).toEqual({ type: "done", requestId: 40 });
        commits(cwd, { [DECISIONS]: reads(cwd, DECISIONS) });
        expect(await seen.c?.asked({ type: "markStepTaken", requestId: 41, workItemId: 1, stepId: 3 })).toEqual({ type: "done", requestId: 41 });
        return fixes(cwd, prompt);
      }),
      { before: (at) => (withRecords(at), write(at, DECISIONS, two), commitAll(at, "chore: record a second step")) },
    );
    seen.c = c;
    await starts();
    await ended(c);
    expect([told(worktree), readsHead(worktree, DECISIONS, under(worktree, PASS)[0])]).toEqual([[], withStepTaken(withStepTaken(two, 2), 3)]);
  });

  it("is given back by the commit of the failed stage where git refused the pass's own commit and the daemon could keep none of it", async () => {
    const { c, worktree, runDir, starts } = await upTo(passes((cwd, prompt) => (commits(cwd, { [INSPECTION]: "Verdict: cleared\n" }), fixes(cwd, prompt))), { before: withRecords });
    keepsNoCommit(runDir);
    refuseOnce(worktree, PASS);
    await starts();
    expect((await c.chain(1, "stopped")).says).toContain("error: the signer refuses");
    expect([stands(worktree, INSPECTION), under(worktree, FAILED_STAGE_SUBJECT).length, told(worktree).length]).toEqual([false, 1, 1]);
  });

  it.each([["the usage limit ended", false], ["the usage limit ended, whose commit git refused once", true]])("is given back by the commit of the failed stage where %s, before the chain reads the head again (S15)", async (_how, refused) => {
    let limits = true;
    const crafter: CrafterWork = (cwd, prompt) => {
      if (limits) commits(cwd, { [INSPECTION]: "Verdict: cleared\n", [ROUND]: reads(cwd, ROUND).replace("verdict: open", "verdict: fixed") });
      return fixes(cwd, prompt);
    };
    const { adapter } = noted(roles({ crafter }, { limitEnd: (_prompt, role) => (limits && role?.role === "crafter" ? REACHED : null) }));
    const { c, worktree, runDir, starts } = await upTo(passes(crafter), { before: withRecords, options: { roleAdapter: adapter } });
    if (refused) refuseOnce(worktree, FAILED_STAGE_SUBJECT);
    await starts();
    expect((await ended(c)).state).toBe("rested");
    expect([stands(worktree, INSPECTION), existsSync(keptAt(runDir))]).toEqual([refused, refused]);
    limits = false;
    expect(await c.asked({ type: "startPastHold", requestId: 1, workItemId: 1 })).toEqual({ type: "done", requestId: 1 });
    await until(() => under(worktree, PASS).length === 1 || undefined, "the commit of the pass that ran again");
    const chain = await ended(c);
    expect([stagesOf(chain), stands(worktree, INSPECTION), existsSync(keptAt(runDir)), under(worktree, FAILED_STAGE_SUBJECT).length, told(worktree).length]).toEqual([["round 1 finished", "fix-pass 1 failed", "fix-pass 1 finished", "round 2 finished"], false, false, 1, 1]);
  });
});

describe("a record that a build's own session committed (#2037)", () => {
  /** A plan of one phase, built by the crafter given. */
  const buildsWith = (crafter: CrafterWork): Cut => ({ is: "build", given: { proofer: clean, crafter }, subject: "chore: record phase 1 of the build", record: phaseRecord(1), then: [], from: (item) => void framedForBuild(item, planOf([""])) });

  it("is given back by the next daemon where the daemon ended while the session worked, before the phase is built again (S3, S7)", async () => {
    let committed = (): void => undefined;
    const cut = new Promise<void>((resolve) => (committed = resolve));
    let first = true;
    const { c, d, worktree, starts, next } = await upTo(
      buildsWith(async (cwd, prompt) => {
        if (!first) return void builds(cwd, prompt);
        first = false;
        commits(cwd, { [ROUTING]: reads(cwd, ROUTING).replace("| Review | through the review chain |", "| Review | straight to the PR |") }, "feat: skip the rounds");
        committed();
        await new Promise(() => {});
      }),
    );
    const stood = reads(worktree, ROUTING);
    await starts();
    await cut;
    await c.until(() => (c.workItem(1)?.chain?.stages.at(-1)?.state === "working" ? true : undefined));
    await d.close();
    const later = await next();
    const chain = await chainEnds(later.c, 1, "rested", (chain) => chain.atEnd === true);
    expect([chain.state, stagesOf(chain), readsHead(worktree, ROUTING)]).toEqual(["rested", ["build 1 failed", "build 1 finished", "round 1 finished"], stood]);
    const says = recorded(worktree).decisions.filter(({ grounds }) => grounds === CUT_RECORDS_GROUNDS).map(({ decided }) => decided);
    expect(says).toEqual([expect.stringContaining("before the build of phase 1, which the daemon's end cut: `routing.md` changed in the worktree and in a commit of the stage; no role writes it at that stage; Owlery put it back")]);
    expect([under(worktree, FAILED_STAGE_SUBJECT).length, status(worktree)]).toEqual([1, []]);
  });

  it("fails the stage with the sentence that names it, stands at the head as Owlery holds it, and refuses no later start of the phase (S3, S15)", async () => {
    let first = true;
    const { c, worktree, starts } = await upTo(
      buildsWith((cwd, prompt) => {
        builds(cwd, prompt);
        if (first) commits(cwd, { [ROUTING]: reads(cwd, ROUTING).replace("| Review | through the review chain |", "| Review | straight to the PR |") }, "feat: skip the rounds");
        first = false;
      }),
    );
    const stood = reads(worktree, ROUTING);
    expect(stood).toBe(crafterRouting(git(worktree, "branch", "--show-current").trim()));
    await starts();
    const stopped = await c.chain(1, "stopped");
    expect(stopped.says).toContain(`a commit of the phase changed a record the build does not write, at ${ROUTING}`);
    expect([readsHead(worktree, ROUTING), told(worktree), under(worktree, FAILED_STAGE_SUBJECT).length]).toEqual([stood, [expect.stringContaining("The build of phase 1 ended with `routing.md` changed in the worktree and in a commit of the stage since")], 1]);
    // The first build's code and record stand, so the next session writes the phase again beside them.
    git(worktree, "rm", "--quiet", "--cached", "--", "src/part-1.ts");
    git(worktree, "commit", "--quiet", "-m", "revert: the part");
    rmSync(join(worktree, "src/part-1.ts"));
    expect(await c.startChain(1)).toBe("done");
    const chain = await ended(c);
    expect([chain.state, stagesOf(chain)]).toEqual(["rested", ["build 1 failed", "build 1 finished", "round 1 finished"]]);
    expect([commitsAfterMain(worktree).filter(({ subject }) => subject === "chore: record phase 1 of the build").length, readsHead(worktree, ROUTING), status(worktree)]).toEqual([1, stood, []]);
  });

  it("is refused over nothing where the commit holds the record as Owlery had written it, the person's word among it (S4)", async () => {
    const seen: { c?: Awaited<ReturnType<typeof upTo>>["c"] } = {};
    const { c, worktree, starts } = await upTo(
      buildsWith(async (cwd, prompt) => {
        expect(await seen.c?.asked({ type: "markStepTaken", requestId: 40, workItemId: 1, stepId: 2 })).toEqual({ type: "done", requestId: 40 });
        commits(cwd, { [DECISIONS]: reads(cwd, DECISIONS) });
        return void builds(cwd, prompt);
      }),
      { before: (at) => (write(at, DECISIONS, RECORD), commitAll(at, "chore: record a word")) },
    );
    seen.c = c;
    await starts();
    const chain = await ended(c);
    expect([chain.state, stagesOf(chain), told(worktree), readsHead(worktree, DECISIONS)]).toEqual(["rested", ["build 1 finished", "round 1 finished"], [], withStepTaken(RECORD, 2)]);
  });
});
