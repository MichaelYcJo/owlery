// layer: daemon
// The commit of a stage's record that the daemon's end cut (#1940), where the
// chain's next run finds another worktree or branch than the one the commit
// was made for: some of what Owlery wrote missing, the commit made already, a
// word the person gave meanwhile, or a commit the branch gained. It holds
// each step, decision and mark once. The cut itself, by stage and by how the
// daemon ended, stands in `chain-stage-cut.test.ts`, one that cannot be
// finished in `cut-commit.test.ts`, and the runs these cases take in
// `cut-stages.ts#cutStages`. Every session runs on the fake adapter, and no
// case starts an agent.
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { CUT_STAGE_SUBJECT } from "../src/daemon/chain/record-names";
import { routingText } from "../src/daemon/chain/routing";
import { readDecisionRecord, withDecision, withReversal, withStepTaken } from "../src/daemon/decision-record-text";
import { clean, fixes, givenReversals, leavesBlock } from "./chain-roles";
import { type Cleanups, DIRECTORY, NAME, TODAY, TRAILER, commitAll, head, refuseOnce, status, write } from "./chain-work-item";
import { holdsCommitOf } from "./cut-daemon-run";
import { CUTS, type Cut, DECISIONS, ENV_MADE, LEAVES, ROUND, STEP, cutStages, ended, keptAt, leaving, nothingWritten, readsHead, readsKept, recorded, refusedCalls, rewrites, steps, under } from "./cut-stages";
import { git } from "./repositories";
import { until } from "./waits";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { cutAt } = cutStages(cleanups);

describe("a stage cut in its commit, over a worktree or a branch that changed since", () => {
  const reversedFirst = (worktree: string): void => {
    write(worktree, `${DIRECTORY}/routing.md`, routingText(NAME, git(worktree, "branch", "--show-current").trim(), TODAY));
    write(worktree, DECISIONS, withReversal(withDecision("", { kind: "default", decided: "Start from main.", grounds: "The default base.", by: "orchestrator" }), 1, "Start from the release."));
    commitAll(worktree, "chore: declare the work item's routing");
    writeFileSync(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "info/exclude").trim(), ".env\n");
  };
  const writesEnv: Cut = { ...CUTS["fix-pass"], given: { crafter: leaving((cwd, prompt) => (write(cwd, ".env", "TOKEN=local\n"), fixes(cwd, prompt))) } };
  /** A pass that first says it did not carry the reversal out, and in its next run that it did, whose prompts' reversals go on `named`. */
  const returnsReversal = (named: number[][]): Cut => ({
    ...CUTS["fix-pass"],
    given: {
      crafter: (cwd, prompt) => {
        named.push(givenReversals(prompt));
        const answer = fixes(cwd, prompt);
        return named.length > 1 ? answer : answer.replace(/reversal: 1\nverdict: applied .*/u, "reversal: 1\nverdict: returned\nanswer: No release stands.");
      },
    },
  });
  it.each([
    ["none", nothingWritten],
    ["the pass's record alone", (worktree: string) => (git(worktree, "checkout", "--quiet", "HEAD", "--", DECISIONS), rmSync(join(worktree, DIRECTORY, "trail", "refusals.md")))],
    ["each", () => undefined],
  ])("holds the record, the step, the mark of an edited `.env` file, the row of a refused call and the reversal it took in once each, and once the line of the check that ran after it, which names that file, where %s of its writes was done (S2)", async (_which, then) => {
    // No read on the timer comes while the chain runs, so the lists hold what the chain's own acts read (#2281).
    const { worktree, next, from } = await cutAt(writesEnv, { before: reversedFirst, refusing: true, then, options: { commitPollMs: 600_000 } });
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    await ended(c);
    expect(started()).not.toContain("crafter");
    const { decisions } = recorded(worktree);
    const [mark, line] = ENV_MADE;
    expect(decisions.map(({ kind, decided, state }) => [kind, decided, state])).toEqual([["default", "Start from main.", { is: "applied", commit: from, message: "Start from the release." }], ["local", mark, { is: "decided" }], ["local", line, { is: "decided" }]]);
    expect(steps(worktree)).toEqual(STEP());
    expect(refusedCalls(worktree)).toBe(1);
    expect(readsHead(worktree, ROUND).match(/^verdict: fixed /gmu)).toHaveLength(1);
    expect(c.workItem(1)?.decisions).toMatchObject([{ id: 1, state: "applied" }, { id: 3, says: mark }, { id: 4, says: line }]);
    expect([under(worktree, writesEnv.subject).length, status(worktree)]).toEqual([1, []]);
  });

  it("says once that the pass did not carry a reversal out, with its step, and starts no pass again (#2048 S6)", async () => {
    const { worktree, next } = await cutAt(returnsReversal([]), { before: reversedFirst, then: nothingWritten, options: { commitPollMs: 600_000 } });
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    await ended(c);
    // The lists hold the answer while the chain still runs, by the read of the pass's commit and not the one at the chain's end.
    const running = c.messages.flatMap((m) => (m.type === "inbox" ? m.workItems.filter(({ id, chain }) => id === 1 && chain?.state === "running") : []));
    expect(running.at(-1)?.decisions).toMatchObject([{ id: 1, state: "returned", why: "No release stands." }]);
    expect(started()).not.toContain("crafter");
    expect([recorded(worktree).decisions.map(({ state }) => state), steps(worktree)]).toEqual([[{ is: "returned", message: "Start from the release.", why: "No release stands." }], [[expect.stringContaining("your reversal of decision 1"), "left"]]]);
    expect(c.workItem(1)?.decisions).toMatchObject([{ id: 1, state: "returned", why: "No release stands." }]);
    expect(status(worktree)).toEqual([]);
  });

  it("gives the reversal to the pass that runs again where the cut one's commit is taken back, and the record holds that pass's word alone (#2048 S6)", async () => {
    const named: number[][] = [];
    const { worktree, next } = await cutAt(returnsReversal(named), { before: reversedFirst, then: (at) => writeFileSync(join(at, ROUND), `${readFileSync(join(at, ROUND), "utf8")}A person's line.\n`) });
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
    expect([started()[0], named]).toEqual(["crafter", [[1], [1]]]);
    const taken = under(worktree, CUT_STAGE_SUBJECT).map((commit) => readDecisionRecord(readsHead(worktree, DECISIONS, commit)));
    expect(taken.map((record) => [record.decisions[0]?.state, record.steps])).toEqual([[{ is: "reversed", message: "Start from the release." }, []]]);
    const [commit] = under(worktree, "fix: end the greeting");
    expect([recorded(worktree).decisions[0]?.state, steps(worktree)]).toEqual([{ is: "applied", message: "Start from the release.", commit }, []]);
  });

  it("is committed no second time where its commit had landed before the daemon ended, though a later commit changed its record, and the chain goes on (S3)", async () => {
    const cut = CUTS.round;
    const { worktree, runDir, next } = await cutAt(cut, { then: (at) => (git(at, "add", DIRECTORY), git(at, "commit", "--quiet", "-m", `${cut.subject}\n\n${TRAILER}`), writeFileSync(join(at, ROUND), `${readFileSync(join(at, ROUND), "utf8")}Read again by a person.\n`), commitAll(at, "docs: note a second reading")) });
    const landed = under(worktree, cut.subject);
    const { c } = await next();
    expect(await c.startChain(1)).toBe("done");
    const chain = await ended(c);
    expect([under(worktree, cut.subject), steps(worktree), existsSync(keptAt(runDir))]).toEqual([landed, STEP(), false]);
    expect(chain.stages[0]).toMatchObject({ kind: "round", state: "finished", failure: null });
  });

  it("keeps the person's word on its step, once, where they marked it taken before the chain ran, in the worktree alone or in a commit that carried the record first (S5)", async () => {
    const cut = CUTS.round;
    const loose = await cutAt(cut, { then: rewrites((text) => withStepTaken(text, 1)) });
    const first = await loose.next();
    expect(await first.c.startChain(1)).toBe("done");
    await ended(first.c);
    expect([steps(loose.worktree), first.started(), under(loose.worktree, cut.subject).length]).toEqual([STEP("taken"), cut.then, 1]);

    const carried = await cutAt(cut);
    const second = await carried.next();
    expect(await second.c.asked({ type: "markStepTaken", requestId: 1, workItemId: 1, stepId: 1 })).toMatchObject({ type: "done" });
    await until(() => (git(carried.worktree, "log", "-1", "--format=%s").trim() === "chore: record that the person took step 1" ? true : undefined), "the commit of the person's word");
    expect(await second.c.startChain(1)).toBe("done");
    await ended(second.c);
    expect([steps(carried.worktree), second.started(), under(carried.worktree, cut.subject).length, existsSync(keptAt(carried.runDir)), status(carried.worktree)]).toEqual([STEP("taken"), cut.then, 1, false, []]);
  });

  it.each([CUTS.round, CUTS["fix-pass"]])("keeps a copy of the text a person wrote at its record, which the stage that runs again writes over, and names the copy in the decision that says why, for the stage $is (S8)", async (cut) => {
    let wrote = "";
    const { worktree, runDir, next } = await cutAt(cut, { then: (at) => writeFileSync(join(at, ROUND), (wrote = `${readFileSync(join(at, ROUND), "utf8")}A person's line.\n`)) });
    const { c, started } = await next();
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).state).toBe("rested");
    expect(started()).toEqual([cut.role ?? "crafter", ...cut.then]);
    expect(readsHead(worktree, ROUND)).not.toContain("A person's line.");
    const copy = `taken-back/1/1/files/${ROUND}`;
    expect(readFileSync(join(runDir, copy), "utf8")).toBe(wrote);
    const said = recorded(worktree).decisions.filter(({ kind }) => kind === "local").map(({ grounds }) => grounds);
    expect(said).toEqual([expect.stringContaining(`What stood at \`${ROUND}\` is kept in \`${copy}\` of Owlery's run folder.`)]);
    expect([under(worktree, cut.subject).length, steps(worktree), status(worktree)]).toEqual([1, STEP(), []]);
  });

  it("leaves each of its steps once where a word of the person's on one of them was committed between two refusals, the one marked taken beside the one the stage leaves again, and the one the head holds left where it stands (S9, H4)", async () => {
    const cut: Cut = { ...CUTS.round, given: { proofer: (given) => `${LEAVES}\n${leavesBlock("Tell the readers.", "By mail.", "It leaves the machine.")}\n${clean(given)}` } };
    const { worktree, next } = await cutAt(cut, { then: (_at, dir) => writeFileSync(keptAt(dir), JSON.stringify({ ...readsKept(dir), refused: "error: the signer refuses" })) });
    const { c } = await next();
    expect(await c.asked({ type: "markStepTaken", requestId: 1, workItemId: 1, stepId: 1 })).toMatchObject({ type: "done" });
    await until(() => (git(worktree, "log", "-1", "--format=%s").trim() === "chore: record that the person took step 1" ? true : undefined), "the commit of the person's word");
    refuseOnce(worktree, cut.subject);
    expect(await c.startChain(1)).toBe("done");
    await ended(c);
    expect(steps(worktree)).toEqual([["Publish the page.", "taken"], ["Tell the readers.", "left"], ["Publish the page.", "left"]]);
  });

  it("is committed on the head as it stands where the branch gained a commit, with its step once under the next id where another block took its own, though a daemon closed as it finished it (S6)", async () => {
    const cut = CUTS.round;
    const { worktree, next } = await cutAt(cut, {
      options: { commitCloseWaitMs: 0 },
      then: (at) => {
        nothingWritten(at);
        write(at, DECISIONS, withDecision("", { kind: "default", decided: "Start from main.", grounds: "The default base.", by: "person" }));
        commitAll(at, "docs: decide the base");
      },
    });
    const moved = head(worktree);
    const hold = holdsCommitOf(worktree, cut.subject);
    cleanups.push(async () => {
      hold.release();
      await hold.over();
    });
    const closing = await next();
    expect(await closing.c.startChain(1)).toBe("done");
    await until(() => (hold.held().length === 2 ? true : undefined), "the signing program that holds the finished commit");
    await closing.d.close();
    await hold.over();
    hold.release();
    const { c, started } = await next();
    // The chain is stored as running, so this daemon starts it again itself.
    await c.chain(1, "rested");
    const [commit = ""] = under(worktree, cut.subject);
    expect(git(worktree, "rev-parse", `${commit}~1`).trim()).toBe(moved);
    const { decisions, steps: left } = recorded(worktree);
    expect([decisions.map(({ id }) => id), left.map(({ id, does }) => [id, does])]).toEqual([[1], [[2, "Publish the page."]]]);
    expect(started()[0]).not.toBe("proofer");
  });
});
