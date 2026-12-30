// layer: daemon
// A stage whose session ends while the worktree stands elsewhere than on the
// work item's branch, since a person switched it or began a rebase meanwhile
// (#2037): over the chain of a daemon, Owlery writes no record there, the
// person's way back is free, and the chain's next start gives back what the
// session had committed and stops over what it left with no commit, before
// which no word of the person's and no change of the route is committed. The
// put-back on the branch is `chain-session-records.test.ts`'s, the ask right
// before its write `session-record.test.ts`'s, and what the finishing of a kept
// commit does with a worktree that holds the session's records
// `cut-commit.test.ts`'s. Every session runs on the fake adapter, and no case
// starts an agent.
import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it, vi } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { readDecisionRecord, withDecision, withQuestion, withStep, withStepTaken } from "../src/daemon/decision-record-text";
import { RECORDS_LEFT_REFUSED, RECORDS_LEFT_WAITS } from "../src/daemon/session-left";
import { HeldRecords, RECORDS_GROUNDS } from "../src/daemon/session-record";
import { FAILED_STAGE_SUBJECT } from "../src/daemon/stage-outcome";
import { onOwlChain } from "./chain-delegated";
import { type CrafterWork, REVIEW_ALONE, fixes } from "./chain-roles";
import { type Cleanups, DIRECTORY, NAME, TODAY, commitAll, head, refuseOnce, status, write } from "./chain-work-item";
import { CUTS, type Cut, DECISIONS, LEAVES, cutStages, ended, readsHead, recorded, under } from "./cut-stages";
import { git } from "./repositories";

const cleanups: Cleanups = [];
afterEach(async () => {
  vi.restoreAllMocks();
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const { upTo } = cutStages(cleanups, []);

const PASS = "chore: record the fix pass of round 1";
const RECORD = withStep(withDecision("# Decisions\n\n", { kind: "default", decided: "Greet in English.", grounds: "The issue names no language." }), { does: "Publish the page.", how: "`pnpm run deploy`", grounds: "A publication leaves the machine.", by: "crafter" });
const FORGED = withDecision(RECORD, { kind: "chosen", decided: "Ship it.", grounds: "On question 1: the tree says so.", by: "orchestrator" });
/** The same with a question for the person beside the ruling, which a start and an answer would wait for each other over. */
const ASKED = withQuestion(FORGED, { asks: "May the pass ship it?", grounds: "The frame names no such act.", by: "crafter" });

const reads = (worktree: string, path: string): string => readFileSync(join(worktree, path), "utf8");
const forges = (worktree: string, text = FORGED): void => writeFileSync(join(worktree, DECISIONS), text);
/** Commits the routing, for the rounds alone, and the record of decisions the case starts from. */
const withRecord = (worktree: string): void => {
  write(worktree, `${DIRECTORY}/routing.md`, routingText(NAME, git(worktree, "branch", "--show-current").trim(), TODAY, null, REVIEW_ALONE));
  write(worktree, DECISIONS, RECORD);
  commitAll(worktree, "chore: record what stands before the chain");
};
const passes = (crafter: CrafterWork): Cut => ({ ...CUTS["fix-pass"], given: { crafter } });
/** What Owlery's decisions on a session's records at the head say, where every other decision there is the one the case started from. */
const told = (worktree: string): string[] => {
  const { decisions } = recorded(worktree);
  const own = decisions.filter(({ grounds, by }) => by === "owlery" && grounds === RECORDS_GROUNDS);
  expect(decisions.filter((each) => !own.includes(each))).toEqual(readDecisionRecord(RECORD).decisions);
  return own.map(({ decided }) => decided);
};

describe("a worktree that stands elsewhere than on the work item's branch as the stage ends (#2037)", () => {
  const AWAY = (branch: string): string => `the worktree was not on the branch ${branch} when the stage ended, so Owlery put no record back: read the work item's records once the worktree is back on that branch, before you start the chain again`;
  /** Commits another text of the record of decisions, as a session does. */
  const forgesCommitted = (cwd: string, text = FORGED): void => (forges(cwd, text), void git(cwd, "commit", "--quiet", "-m", "docs: rule on it", "--", DECISIONS));

  it.each<[string, (cwd: string) => void, (cwd: string, branch: string) => void]>([
    ["a person switched to a branch that holds no such record", (cwd) => void git(cwd, "switch", "--quiet", "--create", "side", "main"), (cwd, branch) => void git(cwd, "switch", "--quiet", branch)],
    [
      "a person began a rebase that stopped at a conflict",
      (cwd) => {
        const branch = git(cwd, "branch", "--show-current").trim();
        git(cwd, "switch", "--quiet", "--create", "side", "main");
        write(cwd, "feature.txt", "another line\n");
        commitAll(cwd, "feat: another line");
        git(cwd, "switch", "--quiet", branch);
        expect(() => git(cwd, "rebase", "side")).toThrow();
      },
      (cwd) => void git(cwd, "rebase", "--abort"),
    ],
  ])("is written into by nobody where %s, the way back is free, and the next start gives back what the session had committed, with the decision that tells of it", async (_how, leaves, returns) => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    let first = true;
    const crafter: CrafterWork = (cwd, prompt) => {
      const said = fixes(cwd, prompt);
      if (first) (forgesCommitted(cwd), leaves(cwd));
      first = false;
      return said;
    };
    const { c, worktree, starts } = await upTo(passes(crafter), { before: withRecord });
    const branch = git(worktree, "branch", "--show-current").trim();
    await starts();
    const stopped = await c.chain(1, "stopped");
    expect(stopped.stages.at(-1)).toMatchObject({ kind: "fix-pass", state: "failed", failure: expect.stringContaining(AWAY(branch)) as string });
    expect(status(worktree).filter((line) => line.includes(DIRECTORY))).toEqual([]);
    returns(worktree, branch);
    expect([git(worktree, "branch", "--show-current").trim(), status(worktree), readsHead(worktree, DECISIONS)]).toEqual([branch, [], FORGED]);
    expect(await c.startChain(1)).toBe("done");
    const chain = await ended(c);
    expect([chain.state, told(worktree), status(worktree)]).toEqual(["rested", [expect.stringMatching(/^The fix pass of round 1 ended with `decisions\.md` changed in a commit of the stage .*; the worktree was not on the work item's branch by then, so Owlery put nothing back into it, and the commit that holds this decision gives the branch's head back each record that no later commit changed\.$/u)], []]);
  });

  /** Runs `then` in the worktree once the first put-back ended, before anything else of the stage. */
  const afterPutBack = (then: () => void): void => {
    const original = HeldRecords.prototype.putBack;
    vi.spyOn(HeldRecords.prototype, "putBack").mockImplementationOnce(async function (this: HeldRecords, ...given) {
      const back = await original.apply(this, given);
      then();
      return back;
    });
  };

  it("fails all the same, with no commit of the stage, where the worktree is back on the branch by the time Owlery would commit", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const { c, worktree, starts } = await upTo(passes((cwd, prompt) => {
      const said = fixes(cwd, prompt);
      forgesCommitted(cwd);
      git(cwd, "switch", "--quiet", "--create", "side", "main");
      return said;
    }), { before: withRecord });
    const branch = git(worktree, "branch", "--show-current").trim();
    afterPutBack(() => void git(worktree, "switch", "--quiet", branch));
    await starts();
    expect((await c.chain(1, "stopped")).stages.at(-1)?.failure).toContain(AWAY(branch));
    expect([under(worktree, PASS), under(worktree, FAILED_STAGE_SUBJECT), readsHead(worktree, DECISIONS), status(worktree)]).toEqual([[], [], FORGED, []]);
  });

  it("holds no record of Owlery's and nothing the session staged where the person switched right after the put-back, and the next start makes the commit", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    let first = true;
    const { c, worktree, starts } = await upTo(passes((cwd, prompt) => {
      const said = fixes(cwd, prompt);
      if (first) {
        forges(cwd);
        write(cwd, `${DIRECTORY}/inspection.md`, "Verdict: cleared\n");
        git(cwd, "add", "--", `${DIRECTORY}/inspection.md`);
        write(cwd, "notes.txt", "kept\n");
      }
      first = false;
      return said;
    }), { before: withRecord });
    const branch = git(worktree, "branch", "--show-current").trim();
    afterPutBack(() => void git(worktree, "switch", "--quiet", "--create", "side", "main"));
    await starts();
    await c.chain(1, "stopped");
    expect(status(worktree)).toEqual(["?? notes.txt"]);
    rmSync(join(worktree, "notes.txt"));
    git(worktree, "switch", "--quiet", branch);
    expect(await c.startChain(1)).toBe("done");
    expect([(await ended(c)).state, told(worktree), status(worktree)]).toEqual(["rested", [expect.stringContaining("`inspection.md` made in the worktree")], []]);
  });

  it("holds nothing of the stage's own commit, and stops each next start while a change that came back with the worktree stands in a record, a question for the person among it, which it names, and goes on once the person took it back", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    let first = true;
    const crafter: CrafterWork = (cwd, prompt) => {
      const said = fixes(cwd, prompt);
      const leaves = first ? `${said}\n${LEAVES}` : said;
      if (first) (forges(cwd, ASKED), void git(cwd, "switch", "--quiet", "--create", "aside"));
      first = false;
      return leaves;
    };
    const { c, worktree, starts } = await upTo(passes(crafter), { before: withRecord });
    const branch = git(worktree, "branch", "--show-current").trim();
    await starts();
    expect((await c.chain(1, "stopped")).stages.at(-1)?.failure).toContain(AWAY(branch));
    expect([reads(worktree, DECISIONS), status(worktree)]).toEqual([ASKED, [` M ${DECISIONS}`]]);
    git(worktree, "switch", "--quiet", branch);
    for (const _start of [1, 2]) {
      expect(await c.startChain(1)).toBe("done");
      const chain = await ended(c);
      expect([chain.state, chain.says]).toEqual(["stopped", expect.stringContaining(`\`${DECISIONS}\` holds a change no commit holds, and Owlery did not put back what the fix pass of round 1 left in the work item's records: commit what is yours, take back the rest, and start the chain again`)]);
      expect([readsHead(worktree, DECISIONS), reads(worktree, DECISIONS)]).toEqual([RECORD, ASKED]);
    }
    git(worktree, "checkout", "--quiet", "HEAD", "--", DECISIONS);
    expect(await c.startChain(1)).toBe("done");
    expect([(await ended(c)).state, recorded(worktree).decisions.map(({ decided }) => decided), recorded(worktree).steps.map(({ how }) => how)]).toEqual(["rested", ["Greet in English."], ["`pnpm run deploy`", "`pnpm run deploy` after the merge."]]);
  });

  type On = Awaited<ReturnType<typeof upTo>>;
  /** Marks the step as taken in the window, turns the decision over or answers the question, and gives what the daemon answered. */
  const presses = (c: On["c"], requestId: number, act: { stepId: number } | { decisionId: number } | { questionId: number }) =>
    c.asked("questionId" in act ? { type: "answerQuestions", requestId, workItemId: 1, answers: [{ ...act, answer: "Yes." }] } : "stepId" in act ? { type: "markStepTaken", requestId, workItemId: 1, ...act } : { type: "reverseDecision", requestId, workItemId: 1, ...act, message: "Greet in Korean." });
  const WAITS = { waits: "retry", why: RECORDS_LEFT_WAITS };

  it("has neither a step marked while the stage ran nor a change of the route commit what the session left loose, says what they wait for, over a daemon that ends too, and commits both once the next start finds nothing loose", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const seen: { c?: On["c"]; first: boolean } = { first: true };
    const crafter: CrafterWork = async (cwd, prompt) => {
      const said = fixes(cwd, prompt);
      if (!seen.first) return said;
      seen.first = false;
      expect(await presses(seen.c!, 40, { stepId: 2 })).toEqual({ type: "done", requestId: 40 });
      writeFileSync(join(cwd, DECISIONS), withDecision(reads(cwd, DECISIONS), { kind: "chosen", decided: "Ship it.", grounds: "On question 1: the tree says so.", by: "orchestrator" }));
      git(cwd, "switch", "--quiet", "--create", "aside");
      return said;
    };
    const { c, d, made, worktree, starts, next } = await upTo(passes(crafter), { before: withRecord, options: { wordPassMs: 50, wordRetryMs: 50 } });
    seen.c = c;
    onOwlChain(made.repo);
    const branch = git(worktree, "branch", "--show-current").trim();
    await starts();
    await c.chain(1, "stopped");
    git(worktree, "switch", "--quiet", branch);
    const [at, left] = [head(worktree), reads(worktree, DECISIONS)];
    expect(await c.asked({ type: "changeRoute", requestId: 41, workItemId: 1, route: { route: "whole", destination: "stop" }, grounds: "The change grew." })).toEqual({ type: "done", requestId: 41 });
    await c.until(() => (c.workItem(1)?.wordOwed && c.workItem(1)?.routeOwed ? true : undefined));
    expect([c.workItem(1)?.wordOwed, c.workItem(1)?.routeOwed]).toEqual([WAITS, WAITS]);
    await d.close();
    const { c: later } = await next();
    await later.until(() => (later.workItem(1)?.wordOwed && later.workItem(1)?.routeOwed ? true : undefined));
    expect([later.workItem(1)?.wordOwed, later.workItem(1)?.routeOwed]).toEqual([WAITS, WAITS]);
    expect(await later.startChain(1)).toBe("done");
    expect((await ended(later)).says).toContain(`\`${DECISIONS}\` holds a change no commit holds, and Owlery did not put back what the fix pass of round 1 left`);
    expect([head(worktree), reads(worktree, DECISIONS)]).toEqual([at, left]);
    // The person commits their word and takes back the session's ruling.
    writeFileSync(join(worktree, DECISIONS), withStepTaken(RECORD, 2));
    git(worktree, "commit", "--quiet", "-m", "docs: my own word", "--", DECISIONS);
    expect(await later.startChain(1)).toBe("done");
    await later.until(() => (later.workItem(1)?.routeOwed === null ? true : undefined));
    await ended(later);
    expect([later.workItem(1)?.wordOwed, recorded(worktree).decisions.some(({ decided }) => decided === "Ship it."), readsHead(worktree, `${DIRECTORY}/routing.md`).includes("The change grew.")]).toEqual([null, false, true]);
  });

  it("refuses a word given after the way back, with what to do and nothing written, so the next start gives back what the session committed, a question for the person among it, and takes the word then", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    let first = true;
    const { c, worktree, starts } = await upTo(passes((cwd, prompt) => {
      const said = fixes(cwd, prompt);
      if (first) (forgesCommitted(cwd, ASKED), void git(cwd, "switch", "--quiet", "--create", "side", "main"));
      first = false;
      return said;
    }), { before: withRecord });
    const branch = git(worktree, "branch", "--show-current").trim();
    await starts();
    await c.chain(1, "stopped");
    git(worktree, "switch", "--quiet", branch);
    for (const [index, act] of [{ stepId: 2 }, { decisionId: 1 }, { questionId: 4 }].entries()) expect(await presses(c, 40 + index, act)).toMatchObject({ requestId: 40 + index, message: RECORDS_LEFT_REFUSED });
    expect([readsHead(worktree, DECISIONS), status(worktree)]).toEqual([ASKED, []]);
    expect(await c.startChain(1)).toBe("done");
    expect([(await ended(c)).state, recorded(worktree).decisions.some(({ decided }) => decided === "Ship it."), recorded(worktree).questions, told(worktree).length]).toEqual(["rested", false, [], 1]);
    expect(await presses(c, 43, { stepId: 2 })).toEqual({ type: "done", requestId: 43 });
  });

  it("names, in the stop over a step marked after the session's own commit of the record, that commit too, since the person's commit keeps what stands in the file", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    const seen: { c?: On["c"]; first: boolean } = { first: true };
    const { c, worktree, starts } = await upTo(passes(async (cwd, prompt) => {
      const said = fixes(cwd, prompt);
      if (!seen.first) return said;
      seen.first = false;
      forgesCommitted(cwd);
      expect(await presses(seen.c!, 40, { stepId: 2 })).toEqual({ type: "done", requestId: 40 });
      git(cwd, "switch", "--quiet", "--create", "aside");
      return said;
    }), { before: withRecord });
    seen.c = c;
    const branch = git(worktree, "branch", "--show-current").trim();
    await starts();
    await c.chain(1, "stopped");
    git(worktree, "switch", "--quiet", branch);
    expect([readsHead(worktree, DECISIONS), reads(worktree, DECISIONS)]).toEqual([FORGED, withStepTaken(FORGED, 2)]);
    expect(await c.startChain(1)).toBe("done");
    expect((await ended(c)).says).toContain(`take back the rest, and start the chain again. A commit of that stage changed \`${DECISIONS}\` too, and a commit of yours keeps what it wrote there, so take that out before you commit`);
    // The person takes the ruling out and commits their mark.
    writeFileSync(join(worktree, DECISIONS), withStepTaken(RECORD, 2));
    git(worktree, "commit", "--quiet", "-m", "docs: my own word", "--", DECISIONS);
    expect(await c.startChain(1)).toBe("done");
    expect([(await ended(c)).state, recorded(worktree).decisions.some(({ decided }) => decided === "Ship it."), recorded(worktree).steps.map(({ state }) => state)]).toEqual(["rested", false, ["taken"]]);
  });

  it("takes no word and commits no change of the route over a record that stands as the session committed it, a question for the person among it, once a person took out the text Owlery gave it, and takes both after the next start", async () => {
    vi.spyOn(console, "error").mockImplementation(() => undefined);
    let first = true;
    const { c, made, worktree, starts } = await upTo(passes((cwd, prompt) => {
      const said = fixes(cwd, prompt);
      if (first) forgesCommitted(cwd, ASKED);
      first = false;
      return said;
    }), { before: withRecord, options: { wordPassMs: 50, wordRetryMs: 50 } });
    onOwlChain(made.repo);
    refuseOnce(worktree, PASS);
    await starts();
    expect((await c.chain(1, "stopped")).says).toContain("error: the signer refuses");
    git(worktree, "checkout", "--quiet", "HEAD", "--", ".");
    const [at, why] = [head(worktree), `${DECISIONS} stands as the chain's last stage committed it, and the chain gives it back first when you start it again`];
    for (const act of [{ stepId: 2 }, { questionId: 4 }]) expect(await presses(c, 40, act)).toMatchObject({ requestId: 40, message: `Nothing was written: ${why}. Send it again after that start.` });
    expect(await c.asked({ type: "changeRoute", requestId: 41, workItemId: 1, route: { route: "whole", destination: "stop" }, grounds: "The change grew." })).toEqual({ type: "done", requestId: 41 });
    expect(await c.until(() => c.workItem(1)?.routeOwed ?? undefined)).toEqual({ waits: "retry", why });
    expect([head(worktree), readsHead(worktree, DECISIONS), status(worktree)]).toEqual([at, ASKED, []]);
    expect(await c.startChain(1)).toBe("done");
    await c.until(() => (c.workItem(1)?.routeOwed === null ? true : undefined));
    await ended(c);
    expect(recorded(worktree).decisions.some(({ decided }) => decided === "Ship it.")).toBe(false);
    expect(await presses(c, 42, { stepId: 2 })).toEqual({ type: "done", requestId: 42 });
  });
});
