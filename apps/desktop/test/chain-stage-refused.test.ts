// layer: daemon
// The commit of a stage's record that git refuses (#1940), over the chain of
// a daemon: it stays kept and the chain's next start makes it again, with the
// stage's step once and no second session, for the stages of
// `cut-stages.ts#CUTS`; a second refusal takes it back, says why in the
// record of decisions and runs the stage again; and a git that a daemon that
// ended left in the worktree is waited for before any commit of a turn. What
// is taken back, and what stays, stands in `cut-commit.test.ts`, the wait's
// own ends in `left-git.test.ts`, and a commit the daemon's end cut in
// `chain-stage-cut.test.ts`. The kept file that cannot be written, and that
// goes with its work item, stands here too. Every session runs on the fake
// adapter, and no case starts an agent.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CUT_STAGE_SUBJECT } from "../src/daemon/chain/record-names";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { fixes, noted, roles } from "./chain-roles";
import { client } from "./chain-run";
import { type Cleanups, commitsAfterMain, head, refuseOnce, status, write } from "./chain-work-item";
import { holdsCommitOf } from "./cut-daemon-run";
import { CUTS, type Cut, DECISIONS, ROUND, STEP, cutStages, ended, keepsNoCommit, keptAt, leaving, readsHead, readsKept, recorded, steps, under } from "./cut-stages";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";

const cleanups: Cleanups = [];
afterEach(async () => {
  vi.restoreAllMocks();
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { upTo, cutAt } = cutStages(cleanups);

const AGAIN = "the chain's next start makes that commit again before it starts any session";
/** The blocks of the worktree's record of decisions, committed or not. */
const loose = (worktree: string) => readDecisionRecord(readFileSync(join(worktree, DECISIONS), "utf8"));
/** Installs a `commit-msg` hook that refuses each commit whose subject the pattern matches, until the function it gives is called. */
function refuses(worktree: string, subject: string): () => void {
  const hooks = git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "hooks").trim();
  const refusing = join(hooks, "refusing");
  writeFileSync(refusing, "");
  standIn(join(hooks, "commit-msg"), `if [ -e '${refusing}' ] && head -n 1 "$1" | grep -qx "${subject}"; then echo "the hook refuses" >&2; exit 1; fi\nexit 0`);
  return () => rmSync(refusing);
}

describe("a stage whose commit is refused", () => {
  it.each(Object.values(CUTS))("stops the chain with git's words, keeps what it wrote, and is committed once by the next start with no second session, for the stage $is (S16)", async (cut) => {
    const { adapter, started } = noted(roles(cut.given, { session: () => ({ id: "fake-1", model: "fake" }) }));
    const { c, runDir, worktree, starts } = await upTo(cut, { options: { roleAdapter: adapter } });
    refuseOnce(worktree, cut.subject);
    await starts();
    const stopped = await c.chain(1, "stopped");
    const failure = `${cut.record} was written and not committed: the hook refuses; ${AGAIN}`;
    const { kind, round } = stopped.stages.at(-1)!;
    expect([stopped.says, stopped.stages.at(-1)?.failure]).toEqual([`${kind === "round" ? "Review" : "The fix pass of"} round ${String(round)} failed: ${failure}.`, failure]);
    const kept = readsKept(runDir);
    expect(kept).toMatchObject({ refused: "the hook refuses" });
    // The record stands as Owlery wrote it, with the step the person is shown.
    const wrote = kept.texts.find(({ path }) => path === cut.record)?.after;
    expect([readFileSync(join(worktree, cut.record), "utf8"), loose(worktree).steps.map(({ does, state }) => [does, state]), under(worktree, cut.subject)]).toEqual([wrote, STEP(), []]);
    const before = started.length;

    expect(await c.startChain(1)).toBe("done");
    const chain = await ended(c);
    expect(started.slice(before).map(({ role }) => role?.role)).toEqual(cut.then);
    const commits = under(worktree, cut.subject);
    expect([commits.length, readsHead(worktree, cut.record, commits[0]), steps(worktree)]).toEqual([1, wrote, STEP()]);
    expect(chain.stages.find(({ startedAt, kind: of }) => of === kind && startedAt === kept.stage.startedAt)).toMatchObject({ state: "finished", failure: null });
    expect([existsSync(keptAt(runDir)), status(worktree)]).toEqual([false, []]);
  });

  it("keeps the person's word on its step, given while git's hook still ran, and the one mark of an edited `.env` file, which no commit of its own records meanwhile (S16)", async () => {
    const cut: Cut = { ...CUTS["fix-pass"], given: { crafter: leaving((cwd, prompt) => (write(cwd, ".env", "TOKEN=local\n"), fixes(cwd, prompt))) } };
    const { c, worktree, starts, runDir } = await upTo(cut, { before: (at) => writeFileSync(git(at, "rev-parse", "--path-format=absolute", "--git-path", "info/exclude").trim(), ".env\n") });
    const hook = holdsCommitOf(worktree, cut.subject);
    cleanups.push(async () => {
      hook.release();
      await hook.over();
    });
    await starts();
    await until(() => (hook.held().length === 2 ? true : undefined), "the hook that holds the commit");
    const step = loose(worktree).steps[0]!.id;
    const marked = c.asked({ type: "markStepTaken", requestId: 1, workItemId: 1, stepId: step });
    hook.release();
    expect(await marked).toMatchObject({ type: "done" });
    await c.chain(1, "stopped");
    expect(readsKept(runDir)).toMatchObject({ refused: expect.any(String) as string });

    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
    expect([steps(worktree), recorded(worktree).decisions.map(({ kind }) => kind), under(worktree, cut.subject).length]).toEqual([STEP("taken"), ["local"], 1]);
    expect(under(worktree, "chore: record what a failed stage changed on the machine")).toEqual([]);
    expect([existsSync(keptAt(runDir)), status(worktree)]).toEqual([false, []]);
  });

  it("stops the chain once more where the commit a daemon's end cut is refused, and runs the stage again, with why in the record and its step once, where it is refused a second time (S9, S16)", async () => {
    const cut = CUTS.round;
    const { worktree, runDir, from, next } = await cutAt(cut);
    const mended = refuses(worktree, cut.subject);
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).says).toBe(`Review round 1 failed: the commit of its record was refused: the hook refuses; ${AGAIN}.`);
    expect([started(), readsKept(runDir).refused]).toEqual([[], "the hook refuses"]);

    expect(await c.startChain(1)).toBe("done");
    // The second refusal runs the round again in the same start, whose own commit the hook refuses too.
    await until(() => (started().length === 1 && c.workItem(1)?.chain?.state === "stopped" ? true : undefined), "the round that ran again");
    expect(started()).toEqual(["proofer"]);
    mended();
    expect(await c.startChain(1)).toBe("done");
    await until(() => (c.workItem(1)?.chain?.state === "rested" ? true : undefined), "the chain's end");
    expect(started()).toEqual(["proofer", ...cut.then]);
    expect(steps(worktree)).toEqual(STEP());
    // The first run's step stands in the take-back's commit, so the round's own, which leaves the same act, changes no line of that record.
    expect(commitsAfterMain(worktree).filter(({ subject }) => [CUT_STAGE_SUBJECT, cut.subject].includes(subject)).map(({ subject, paths }) => [subject, paths])).toEqual([[CUT_STAGE_SUBJECT, [DECISIONS]], [cut.subject, [ROUND]]]);
    expect(recorded(worktree).decisions).toMatchObject([{ kind: "local", by: "owlery", decided: "Review round 1 runs again whole, since its first answer was not committed.", grounds: `Its commit was to be made on ${from.slice(0, 7)}. The commit was refused: the hook refuses. It was refused again: the hook refuses.` }]);
    // The window lists the decision too.
    expect(c.workItem(1)?.decisions).toMatchObject([{ says: "Review round 1 runs again whole, since its first answer was not committed." }]);
  });

  it("starts no session where git takes no commit at all, the decision that says why among them, and is committed once by the start after the hook was mended (S9)", async () => {
    const cut = CUTS["fix-pass"];
    const { worktree, runDir, from, next } = await cutAt(cut, { then: (_worktree, at) => writeFileSync(keptAt(at), JSON.stringify({ ...readsKept(at), refused: "the hook refuses" })) });
    const mended = refuses(worktree, ".*");
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    const chain = await ended(c);
    expect([chain.state, chain.says]).toEqual(["stopped", "The chain stopped: the decision that says why a stage runs again was not committed, so no session starts and the next start tries again: the hook refuses."]);
    expect([started(), head(worktree), existsSync(keptAt(runDir))]).toEqual([[], from, true]);
    mended();
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
    expect([started(), steps(worktree), under(worktree, cut.subject).length, under(worktree, CUT_STAGE_SUBJECT)]).toEqual([cut.then, STEP(), 1, []]);
  });
});

describe("a git that a daemon that ended left in the worktree", () => {
  const lockOf = (worktree: string): string => join(git(worktree, "rev-parse", "--path-format=absolute", "--git-dir").trim(), "index.lock");

  it("is waited for, which the chain says, and the kept commit is then made (S10)", async () => {
    const cut = CUTS.round;
    const { worktree, next } = await cutAt(cut);
    const lock = lockOf(worktree);
    writeFileSync(lock, "");
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    await c.until(() => (c.workItem(1)?.chain?.says.includes(lock) ? true : undefined));
    expect([c.workItem(1)?.chain?.state, started(), under(worktree, cut.subject)]).toEqual(["running", [], []]);
    rmSync(lock);
    expect((await ended(c)).state).toBe("rested");
    expect([started(), under(worktree, cut.subject).length, steps(worktree)]).toEqual([cut.then, 1, STEP()]);
  });

  it("stops the chain with the lock's path after the limit of one commit, with no session started, whether or not a stage's commit is kept (S10)", async () => {
    const says = (lock: string): string => `The chain stopped: another git still holds the worktree's index after 0.5 seconds, by the lock ${lock}; where no git runs there, remove that file and start the chain again.`;
    const none = await upTo(CUTS.round, { options: { commitLimitMs: 500 } });
    const from = head(none.worktree);
    writeFileSync(lockOf(none.worktree), "");
    expect(await none.c.startChain(1)).toBe("done");
    expect(await ended(none.c)).toMatchObject({ state: "stopped", says: says(lockOf(none.worktree)), stages: [] });
    expect([existsSync(lockOf(none.worktree)), head(none.worktree)]).toEqual([true, from]);

    const cut = await cutAt(CUTS.round);
    const kept = readsKept(cut.runDir);
    writeFileSync(lockOf(cut.worktree), "");
    const { adapter, started } = noted(roles(CUTS.round.given));
    const c = await client(await cut.start({ commitLimitMs: 500, roleAdapter: adapter }), cleanups);
    await c.message("ready");
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).says).toBe(says(lockOf(cut.worktree)));
    expect([started, readsKept(cut.runDir)]).toEqual([[], kept]);
  });
});

describe("the file of a kept commit", () => {
  it("is not kept where the run folder refuses the file: the stage commits as it would, and the log says why (S14)", async () => {
    const said = vi.spyOn(console, "error").mockImplementation(() => undefined);
    const cut = CUTS.round;
    const on = await upTo(cut);
    keepsNoCommit(on.runDir);
    await on.starts();
    expect(await ended(on.c)).toMatchObject({ state: "rested" });
    expect([under(on.worktree, cut.subject).length, steps(on.worktree)]).toEqual([1, STEP()]);
    expect(said.mock.calls.map(([line]) => String(line)).filter((line) => line.includes(cut.subject))).toEqual([expect.stringMatching(/is not kept until it stands, so an end of the daemon meanwhile runs its stage again: /u)]);
  });

  it("goes with its work item (S15)", async () => {
    const { runDir, next } = await cutAt(CUTS.round);
    const { c } = await next();
    const loss = await c.asked({ type: "readLoss", requestId: 1, id: 1 });
    const stamp = loss.type === "workItemLoss" ? loss.loss.stamp : "";
    expect(existsSync(keptAt(runDir))).toBe(true);
    expect((await c.asked({ type: "deleteWorkItem", requestId: 2, id: 1, stamp, force: true, running: { panes: [], headless: [] } })).type).toBe("done");
    expect(existsSync(keptAt(runDir))).toBe(false);
  });
});
