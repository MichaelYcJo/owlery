// layer: daemon
// A settlement, a weighing or a ruling on an inspector's question the daemon
// wrote into the work item's record of decisions and did not commit before it
// ended (#1807, #660): the chain's next run commits it once, with the steps
// it owes for the findings put off and with what the person wrote on either, and asks
// nothing again, unless a person rewrote a settlement or a weighing by hand to
// one the judgment could not have made that still leaves a finding to another
// value than `fix`, or an earlier build of Owlery wrote
// the ruling. One case ends a daemon in a
// process of its own (`cut-daemon-run.ts`) with `SIGKILL` while a
// signing program holds the commit. The others copy the work item's directory in the
// signing program, as the daemon left it when it asked git for the commit, let the
// program refuse, close the daemon, and put that copy back, which is the tree
// such an end leaves. Each then starts another daemon on the same run
// folder. The last cases stay on one daemon: the commit of a judgment waits
// its turn behind the person's push, the person writes a word on one of its
// blocks meanwhile, and the signing program then refuses that commit (#1942). Which blocks are taken for the judgment stands in
// `judgment-left.test.ts`. Every session runs on the fake adapter, and no
// case starts an agent.
import { cpSync, existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { INSPECTION_RULING_SUBJECT } from "../src/daemon/chain/record-names";
import { readDecisionRecord, withReversal, withStepTaken, withoutBlock } from "../src/daemon/decision-record-text";
import { opensReturned } from "../src/shared/returned-step";
import { REVIEW_ALONE, type Roles, WHOLE_TO_BRANCH, givenWeighing, judges, linedRecord, clean, noted, roles, round, rulingBlock, runSection, settlementBlock, settlesRoundOne } from "./chain-roles";
import { client, stageWorld, standing } from "./chain-run";
import { chainEnds } from "./chain-stages";
import { type Cleanups, DIRECTORY, commitAll, refuseOnce, status } from "./chain-work-item";
import { killedAt } from "./cut-daemon-run";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { until } from "./waits";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The work item `Cleared work` as `standing` builds it, under the review alone, built once for the file: a settlement's facts end with the rounds. */
const reviewWork = world(() => stageWorld("built", undefined, { route: REVIEW_ALONE }));
/** That work item under the whole chain up to the branch, where the orchestrator weighs a round that leaves a `should` alone open: on a route with no inspection Owlery puts it off itself. */
const wholeWork = world(() => stageWorld("built", undefined, { route: WHOLE_TO_BRANCH }));
/** That work item under that route with its review and its broad gate done, so its chain owes the inspection. */
const gatedWork = world(() => stageWorld("gated", undefined, { route: WHOLE_TO_BRANCH }));

const DECISIONS = `${DIRECTORY}/decisions.md`;
const RECORD = `${DIRECTORY}/trail/rounds/round-1.md`;
const SUBJECT = "chore: record the orchestrator's judgment after round 1";

const inWorktree = (worktree: string): string => readFileSync(join(worktree, DECISIONS), "utf8");
/** How many decisions and steps the worktree's record holds. */
const blocks = (worktree: string): number => {
  const { decisions, steps } = readDecisionRecord(existsSync(join(worktree, DECISIONS)) ? inWorktree(worktree) : "");
  return decisions.length + steps.length;
};
const atHead = (worktree: string, commit = "HEAD") => readDecisionRecord(git(worktree, "show", `${commit}:${DECISIONS}`));
const closesAt = (worktree: string) => round(1, git(worktree, "show", `HEAD:${RECORD}`)).findings.map(({ number, close }) => [number, close?.verdict ?? null, close?.home ?? null]);
/** The commits under a judgment's subject, the newest first. */
const judgments = (worktree: string, subject = SUBJECT): string[] => git(worktree, "log", "--format=%H", "--fixed-strings", `--grep=${subject}`).split("\n").filter((line) => line !== "");

type Client = Awaited<ReturnType<typeof client>>;
/** The chain once it runs no more. */
const ended = (c: Client, id: number) =>
  chainEnds(c, id);

/** Round 1's settlement as `settlesRoundOne` answers it, and how the round's record is then closed. */
const SETTLEMENT = "Round 1's open findings are settled: round-1#1 defer, round-1#2 reject and round-1#3 follow-up.";
const SETTLED_CLOSES = [[1, "deferred", "decision 1"], [2, "rejected", null], [3, "deferred", "decision 1"]];
const HEAVY = "Finding round-1#1 stands open in the merged code unless the person acts on it: neither the code nor a policy settles it.";

/** Roles whose round 1 holds the one `should` finding 1, which the orchestrator weighs `follow-up`. */
const WEIGHS: Roles = {
  proofer: (given) => (given.round === 1 ? linedRecord(given.heading, given.target, [1], { should: [1] }) : clean(given)),
  orchestrator: (prompt) => (givenWeighing(prompt) === null ? judges(prompt) : settlementBlock(1, "follow-up", "Its fix changes a stored file.")),
};
const WEIGHING = "Round 1's open `should` findings are weighed: round-1#1 follow-up.";
const STEP = (finding: number): string => `File one follow-up issue for each open \`should\` of round 1 that goes to one: round-1#${String(finding)}.`;

/**
 * Runs a chain of the review alone, or of the whole chain up to the branch
 * where `whole` is given, to the commit of its judgment after round 1, or, where
 * `ruling` is given, of the ruling on its inspector's question, in the work
 * item whose gate is done, whose record the refused commit leaves as an end
 * of the daemon there would, and leaves the worktree as an end of the daemon at that commit leaves it, with no daemon
 * running: `more` then changes that tree, as a person or an earlier cut
 * would. `next` starts another daemon on the same run folder, with a client
 * of it and the sessions its chain starts.
 */
async function cut(given: Roles, more: { ceiling?: number; whole?: true; ruling?: true; then?: (worktree: string) => void } = {}) {
  const options = more.ceiling === undefined ? {} : { roundsCeiling: more.ceiling };
  const subject = more.ruling ? INSPECTION_RULING_SUBJECT : SUBJECT;
  const first = noted(roles(given));
  const stood = await standing(cleanups, ["Cleared work"], { world: more.ruling ? gatedWork : more.whole ? wholeWork : reviewWork, roleAdapter: first.adapter, ...options });
  const a = stood.workItems[0]!;
  const kept = join(stood.made.base, "cut");
  refuseOnce(a.worktree, subject, `cp -R '${join(a.worktree, DIRECTORY)}' '${kept}'`);
  expect(await stood.c.startChain(a.id)).toBe("done");
  await stood.c.chain(a.id, "stopped");
  await stood.d.close();
  const refused = inWorktree(a.worktree);
  rmSync(join(a.worktree, DIRECTORY), { recursive: true });
  cpSync(kept, join(a.worktree, DIRECTORY), { recursive: true });
  expect(judgments(a.worktree, subject)).toEqual([]);
  expect(blocks(a.worktree)).toBeGreaterThan(0);
  expect(refused).toBe(inWorktree(a.worktree));
  more.then?.(a.worktree);
  const next = async () => {
    const { adapter, started } = noted(roles(given));
    const daemon = await stood.start({ roleAdapter: adapter, ...options });
    const c = await client(daemon, cleanups);
    await c.message("ready");
    return { c, orchestrators: () => started.filter(({ role }) => role?.role === "orchestrator").length };
  };
  return { worktree: a.worktree, id: a.id, next, orchestrated: first.started.filter(({ role }) => role?.role === "orchestrator").length };
}

/** Changes the text of the worktree's record of decisions, as a person's word or a cut leaves it. */
const rewrites = (change: (text: string) => string) => (worktree: string): void => writeFileSync(join(worktree, DECISIONS), change(inWorktree(worktree)));

describe("a settlement cut between its write and its commit", () => {
  it("is committed once by the next run with its grounds, its maker, its `heavy:` line and one filing step, closes the round's findings to it, and starts no session of the orchestrator (S1, S2)", async () => {
    const { worktree, id, next, orchestrated } = await cut(settlesRoundOne(), { ceiling: 1 });
    expect(orchestrated).toBe(1);
    const { c, orchestrators } = await next();
    expect(await c.startChain(id)).toBe("done");
    expect(await ended(c, id)).toMatchObject({ state: "rested" });
    expect(orchestrators()).toBe(0);
    const record = atHead(worktree);
    expect(record.decisions.map(({ id, decided, heavy, by }) => [id, decided, heavy, by])).toEqual([[1, SETTLEMENT, HEAVY, "orchestrator"]]);
    expect(record.decisions[0]?.grounds).toMatch(/^On round 1's record at blob [0-9a-f]{12}: round-1#1: No policy settles it\.; round-1#2: The line ends as it should\.; round-1#3: /u);
    expect(record.decisions[0]?.grounds).toContain(` at blob ${git(worktree, "rev-parse", `${judgments(worktree)[0] ?? ""}~1:${RECORD}`).slice(0, 12)}: `);
    expect(record.steps.map(({ id, does, state }) => [id, does, state])).toEqual([[2, STEP(3), "left"]]);
    expect(closesAt(worktree)).toEqual(SETTLED_CLOSES);
    expect(judgments(worktree)).toHaveLength(1);
    expect(status(worktree)).toEqual([]);
  });

  it("keeps the person's reversal of it, with no second decision, where the person reversed it before the chain ran again (S3)", async () => {
    const { worktree, id, next } = await cut(settlesRoundOne(), { ceiling: 1, then: rewrites((text) => withReversal(text, 1, "End the greeting now.")) });
    const { c, orchestrators } = await next();
    expect(await c.startChain(id)).toBe("done");
    await ended(c, id);
    const [commit = ""] = judgments(worktree);
    expect(atHead(worktree, commit).decisions.map(({ id, decided, state }) => [id, decided, state])).toEqual([[1, SETTLEMENT, { is: "reversed", message: "End the greeting now." }]]);
    expect(atHead(worktree).decisions.filter(({ decided }) => decided === SETTLEMENT)).toHaveLength(1);
    expect(atHead(worktree).steps).toHaveLength(1);
    expect(orchestrators()).toBe(0);
  });

  it("is asked again, with the earlier decision left as it stands and the filing step written once, where a person rewrote the decision by hand to a value the settlement does not offer for the finding (S9)", async () => {
    const byHand = SETTLEMENT.replace("round-1#2 reject", "round-1#2 follow-up");
    const { worktree, id, next } = await cut(settlesRoundOne(), { ceiling: 1, then: rewrites((text) => text.replace(SETTLEMENT, byHand)) });
    const { c, orchestrators } = await next();
    expect(await c.startChain(id)).toBe("done");
    expect(await ended(c, id)).toMatchObject({ state: "rested" });
    expect(orchestrators()).toBe(1);
    const record = atHead(worktree);
    expect([record.decisions.map(({ id, decided }) => [id, decided]), record.steps.map(({ id }) => id)]).toEqual([[[1, byHand], [3, SETTLEMENT]], [2]]);
    expect(closesAt(worktree)).toEqual([[1, "deferred", "decision 3"], [2, "rejected", null], [3, "deferred", "decision 3"]]);
  });

  it("settles no finding of a new round of the same number, where a person took the round's commit off the branch: the start is refused over the record that leaves loose (#2054), and once the person removed it the new findings are settled, and their follow-up issue takes a step of its own (#1807 round 1, finding 2)", async () => {
    let again = false;
    const base = settlesRoundOne();
    const given: Roles = {
      ...base,
      proofer: (at, prompt) => {
        const text = String(base.proofer?.(at, prompt));
        return again && at.round === 1 ? text.replaceAll("misses its full stop", "leaks the token to the log") : text;
      },
    };
    const { worktree, id, next } = await cut(given, { ceiling: 1, then: (at) => void git(at, "reset", "--quiet", "HEAD~1") });
    again = true;
    const { c, orchestrators } = await next();
    const record = `${DIRECTORY}/trail/rounds/round-1.md`;
    expect(await c.startChain(id)).toContain(`No commit holds the record ${record} as the worktree has it`);
    rmSync(join(worktree, record));
    expect(await c.startChain(id)).toBe("done");
    expect(await ended(c, id)).toMatchObject({ state: "rested" });
    expect(orchestrators()).toBe(1);
    expect(closesAt(worktree)).toEqual([[1, "deferred", "decision 3"], [2, "rejected", null], [3, "deferred", "decision 3"]]);
    const { decisions, steps } = atHead(worktree);
    expect([decisions.map(({ id, decided }) => [id, decided]), steps.map(({ id, how }) => [id, how.includes("leaks the token to the log")])]).toEqual([[[1, SETTLEMENT], [3, SETTLEMENT]], [[2, false], [4, true]]]);
  });

  it("is asked again where a person rewrote another finding to `defer` beside a deferred one, and the new `heavy:` line names each finding deferred (#1807 round 1, finding 1)", async () => {
    const { worktree, id, next } = await cut(settlesRoundOne(), { ceiling: 1, then: rewrites((text) => text.replace("round-1#2 reject", "round-1#2 defer")) });
    const { c, orchestrators } = await next();
    expect(await c.startChain(id)).toBe("done");
    expect(await ended(c, id)).toMatchObject({ state: "rested" });
    expect(orchestrators()).toBe(1);
    expect(closesAt(worktree)).toEqual([[1, "deferred", "decision 3"], [2, "rejected", null], [3, "deferred", "decision 3"]]);
    expect(atHead(worktree).decisions.at(-1)).toMatchObject({ id: 3, decided: SETTLEMENT, heavy: HEAVY });
  });

  it("is closed to the decision the head holds, with no second one, where the commit of the person's word carried the blocks there first (S5)", async () => {
    const { worktree, id, next } = await cut(settlesRoundOne(), { ceiling: 1 });
    const { c, orchestrators } = await next();
    expect(await c.asked({ type: "markStepTaken", requestId: 1, workItemId: id, stepId: 2 })).toMatchObject({ type: "done" });
    await until(() => (git(worktree, "log", "-1", "--format=%s").trim() === "chore: record that the person took step 2" ? true : undefined), "the commit of the person's word");
    expect([atHead(worktree).decisions.length, closesAt(worktree)]).toEqual([1, [[1, null, null], [2, null, null], [3, null, null]]]);
    expect(await c.startChain(id)).toBe("done");
    expect(await ended(c, id)).toMatchObject({ state: "rested" });
    expect(orchestrators()).toBe(0);
    expect([atHead(worktree).decisions.length, atHead(worktree).steps.map(({ id, state }) => [id, state]), closesAt(worktree)]).toEqual([1, [[2, "taken"]], SETTLED_CLOSES]);
  });

  it("is committed once by the next daemon where the first one's process was ended with SIGKILL while a signing program held the commit, which the signing program then refused (S10)", async () => {
    const stood = await standing(cleanups, ["Cleared work"], { world: reviewWork, roundsCeiling: 1 });
    await stood.d.close();
    const { worktree, id } = stood.workItems[0]!;
    await killedAt(cleanups, stood, { worktree, subject: SUBJECT, roles: "settles" });
    expect([judgments(worktree), closesAt(worktree).map(([, verdict]) => verdict)]).toEqual([[], [null, null, null]]);
    expect(readDecisionRecord(inWorktree(worktree)).decisions).toHaveLength(1);

    // The chain is stored as running, so the next daemon starts it again itself.
    const { adapter, started } = noted(roles(settlesRoundOne()));
    const c = await client(await stood.start({ roleAdapter: adapter }), cleanups);
    await c.chain(id, "rested");
    expect(started.map(({ role }) => role?.role)).toEqual(["proofer"]);
    const record = atHead(worktree);
    expect(record.decisions.map(({ id, decided, heavy, by }) => [id, decided, heavy, by])).toEqual([[1, SETTLEMENT, HEAVY, "orchestrator"]]);
    expect(record.steps.map(({ id, does }) => [id, does])).toEqual([[2, STEP(3)]]);
    expect([closesAt(worktree), judgments(worktree).length, status(worktree)]).toEqual([SETTLED_CLOSES, 1, []]);
  });
});

describe("a weighing cut between its write and its commit", () => {
  it("is committed once by the next run with the step the person marked taken, and no second decision or step (S2, S3)", async () => {
    const { worktree, id, next } = await cut(WEIGHS, { whole: true, then: rewrites((text) => withStepTaken(text, 2)) });
    const { c, orchestrators } = await next();
    expect(await c.startChain(id)).toBe("done");
    expect(await ended(c, id)).toMatchObject({ state: "rested" });
    expect(orchestrators()).toBe(0);
    const record = atHead(worktree);
    expect(record.decisions.map(({ id, decided, by }) => [id, decided, by])).toEqual([[1, WEIGHING, "orchestrator"]]);
    expect(record.steps.map(({ id, does, state }) => [id, does, state])).toEqual([[2, STEP(1), "taken"]]);
    expect(closesAt(worktree)).toEqual([[1, "deferred", "decision 1"]]);
    expect(judgments(worktree)).toHaveLength(1);
  });

  it("keeps its one step, with the person's word on it, where the person renamed the branch from the window before the chain ran again (#1807 round 2, finding 1)", async () => {
    const { worktree, id, next } = await cut(WEIGHS, { whole: true, then: rewrites((text) => withStepTaken(text, 2)) });
    const { c, orchestrators } = await next();
    expect(await c.asked({ type: "renameWorkItem", requestId: 1, id, title: "Second name", branch: true })).toMatchObject({ type: "done" });
    expect(git(worktree, "branch", "--show-current").trim()).toBe("owlery/second-name");
    expect(await c.startChain(id)).toBe("done");
    expect(await ended(c, id)).toMatchObject({ state: "rested" });
    const { decisions, steps } = atHead(worktree);
    expect([orchestrators(), decisions.map(({ id, decided }) => [id, decided]), steps.map(({ id, does, state }) => [id, does, state])]).toEqual([0, [[1, WEIGHING]], [[2, STEP(1), "taken"]]]);
  });

  it("is committed once where Owlery made it itself, with the cost it was answered, and asks nothing again (S2, #2015 S18)", async () => {
    const { worktree, id, next, orchestrated } = await cut(WEIGHS);
    // The one session is asked what the finding costs, and the next run asks nothing again.
    expect(orchestrated).toBe(1);
    const { c, orchestrators } = await next();
    expect(await c.startChain(id)).toBe("done");
    expect(await ended(c, id)).toMatchObject({ state: "rested" });
    const record = atHead(worktree);
    expect([record.decisions.map(({ id, decided, by }) => [id, decided, by]), record.steps.map(({ id }) => id), closesAt(worktree)]).toEqual([[[1, WEIGHING, "owlery"]], [2], [[1, "deferred", "decision 1"]]]);
    expect([orchestrators(), record.decisions[0]?.grounds.endsWith("costs a person: round-1#1 `stops`.")]).toEqual([0, true]);
  });

  it.each([
    ["whole", []],
    ["before the step that keeps", [3]],
    ["before the step that files", [3, 2]],
    ["with the step that files marked taken, before the one that keeps", [3], 2],
  ] as const)("is committed once with the step that files and the step that keeps, as the costs it was answered sort them, where the cut left it %s, and asks nothing again (#2015 S18)", async (_where, without, taken?: number) => {
    const both: Roles = {
      proofer: (given) => (given.round === 1 ? linedRecord(given.heading, given.target, [1, 2], { should: [1, 2] }) : clean(given)),
      orchestrator: (prompt) => (givenWeighing(prompt) === null ? judges(prompt) : `${settlementBlock(1, "follow-up", "Its fix changes a stored file.", "convenience")}\n${settlementBlock(2, "follow-up", "So does this.", "exposes")}`),
    };
    const { worktree, id, next } = await cut(both, { whole: true, then: rewrites((text) => without.reduce((held, step) => withoutBlock(held, "step", step), taken === undefined ? text : withStepTaken(text, taken))) });
    expect(readDecisionRecord(inWorktree(worktree)).steps).toHaveLength(2 - without.length);
    const { c, orchestrators } = await next();
    expect(await c.startChain(id)).toBe("done");
    expect(await ended(c, id)).toMatchObject({ state: "rested" });
    const record = atHead(worktree);
    expect(record.decisions.map(({ decided }) => decided)).toEqual(["Round 1's open `should` findings are weighed: round-1#1 follow-up and round-1#2 follow-up."]);
    expect(record.steps.map(({ does, state }) => [does, state])).toEqual([[STEP(2), taken === undefined ? "left" : "taken"], ["Kept in the list, each open `should` of round 1 that costs a convenience: round-1#1.", "left"]]);
    expect([orchestrators(), judgments(worktree).length, closesAt(worktree)]).toEqual([0, 1, [[1, "deferred", "decision 1"], [2, "deferred", "decision 1"]]]);
  });

  it("stands as the worktree holds it where it leaves every finding to fix: nothing is asked or committed for it, and the commit of the fix pass carries the decision (#1807 round 1, finding 3)", async () => {
    const fixes: Roles = { ...WEIGHS, orchestrator: (prompt) => (givenWeighing(prompt) === null ? judges(prompt) : settlementBlock(1, "fix", "One line.")) };
    const { worktree, id, next } = await cut(fixes, { whole: true });
    const { c, orchestrators } = await next();
    expect(await c.startChain(id)).toBe("done");
    await ended(c, id);
    expect([orchestrators(), judgments(worktree)]).toEqual([0, []]);
    expect(git(worktree, "log", "--reverse", "--format=%s", "--", DECISIONS).split("\n")[0]).toBe("chore: record the fix pass of round 1");
    expect(atHead(worktree).decisions.map(({ id, decided }) => [id, decided])).toEqual([[1, "Round 1's open `should` findings are weighed: round-1#1 fix."]]);
  });

  it("gains the step beside the decision where the cut came before the step was written; and where the commit fails, both stay for the next run, the decision with the person's word (S4, S8, #1942 S11)", async () => {
    const reversed = (text: string): string => withReversal(withoutBlock(text, "step", 2), 1, "Fix it now.");
    const { worktree, id, next } = await cut(WEIGHS, {
      whole: true,
      then: (at) => {
        rewrites(reversed)(at);
        git(at, "checkout", "--quiet", "HEAD", "--", RECORD);
      },
    });
    const { c, orchestrators } = await next();
    refuseOnce(worktree, SUBJECT);
    expect(await c.startChain(id)).toBe("done");
    expect(await ended(c, id)).toMatchObject({ state: "stopped", says: expect.stringContaining("was written and not committed") as string });
    const left = readDecisionRecord(inWorktree(worktree));
    expect([left.decisions.map(({ id, decided, state }) => [id, decided, state]), left.steps.map(({ does }) => does)]).toEqual([[[1, WEIGHING, { is: "reversed", message: "Fix it now." }]], [STEP(1)]]);
    c.messages.length = 0;
    expect(await c.startChain(id)).toBe("done");
    await ended(c, id);
    const [commit = ""] = judgments(worktree);
    const record = atHead(worktree, commit);
    expect([record.decisions.map(({ id, decided, state }) => [id, decided, state.is]), record.steps.map(({ does }) => does), closesAt(worktree)]).toEqual([[[1, WEIGHING, "reversed"]], [STEP(1)], [[1, "deferred", "decision 1"]]]);
    expect(orchestrators()).toBe(0);
  });
});

describe("a ruling on an inspector's question cut between its write and its commit", () => {
  const OPENS = /On the inspector's question of run 1, inspection\.md at blob [0-9a-f]{12}: /u;
  /** A ruling's grounds with the opening named, or as they stand where none opens them. */
  const named = (grounds: string): string => grounds.replace(OPENS, "OPENED ");
  /** Roles whose inspector asks a question in run 1 and clears run 2, on which the orchestrator rules once by `ruling`. */
  const asks = (ruling: string): Roles => ({ inspector: (given) => runSection(given, given.run === 1 ? "undecided question: May the greeting stand?" : "cleared"), orchestrator: () => ruling });
  const ANSWERS = asks(rulingBlock(1, "answered", "It may.", "The frame says so."));
  const LEAVES = asks(rulingBlock(1, "step", null, "A push leaves the machine.", { does: "Push the branch.", how: "`git push`" }));
  /** The verdicts of the inspection the head holds. */
  const verdicts = (worktree: string): string[] => [...git(worktree, "show", `HEAD:${DIRECTORY}/inspection.md`).matchAll(/^Verdict: (\w+)/gmu)].map(([, is = ""]) => is);
  const rulings = (worktree: string): string[] => judgments(worktree, INSPECTION_RULING_SUBJECT);

  it("is committed once by the next run under the ruling's subject, a decision or a step, with no session of the orchestrator, and the inspection runs again (S6)", async () => {
    for (const [given, held] of [[ANSWERS, [["It may.", "OPENED The frame says so."], []]], [LEAVES, [[], ["Push the branch.", "OPENED A push leaves the machine."]]]] as const) {
      const { worktree, id, next, orchestrated } = await cut(given, { ruling: true });
      expect(orchestrated).toBe(1);
      const { c, orchestrators } = await next();
      expect(await c.startChain(id)).toBe("done");
      expect(await ended(c, id)).toMatchObject({ state: "rested" });
      const record = atHead(worktree);
      expect([record.decisions.flatMap(({ decided, grounds }) => [decided, named(grounds)]), record.steps.flatMap(({ does, grounds }) => [does, named(grounds)])]).toEqual(held);
      expect([orchestrators(), rulings(worktree).length, verdicts(worktree), status(worktree)]).toEqual([0, 1, ["undecided", "cleared"], []]);
    }
  });

  it("is read as ruled on, with no commit of the ruling's subject, where the commit of the person's word carried the step to the head first (S7)", async () => {
    const { worktree, id, next } = await cut(LEAVES, { ruling: true });
    const { c, orchestrators } = await next();
    expect(await c.asked({ type: "markStepTaken", requestId: 1, workItemId: id, stepId: 1 })).toMatchObject({ type: "done" });
    await until(() => (git(worktree, "log", "-1", "--format=%s").trim() === "chore: record that the person took step 1" ? true : undefined), "the commit of the person's word");
    expect(await c.startChain(id)).toBe("done");
    expect(await ended(c, id)).toMatchObject({ state: "rested" });
    expect(atHead(worktree).steps.map(({ id, state }) => [id, state])).toEqual([[1, "taken"]]);
    expect([orchestrators(), rulings(worktree).length, verdicts(worktree)]).toEqual([0, 0, ["undecided", "cleared"]]);
  });

  it("stays in the worktree with the person's word where its commit fails again, and the run after that commits both (S8)", async () => {
    const { worktree, id, next } = await cut(LEAVES, { ruling: true, then: rewrites((text) => withStepTaken(text, 1)) });
    const { c, orchestrators } = await next();
    refuseOnce(worktree, INSPECTION_RULING_SUBJECT);
    expect(await c.startChain(id)).toBe("done");
    expect(await ended(c, id)).toMatchObject({ state: "stopped", says: expect.stringContaining("was written and not committed") as string });
    expect([rulings(worktree), readDecisionRecord(inWorktree(worktree)).steps.map(({ id, state }) => [id, state])]).toEqual([[], [[1, "taken"]]]);
    c.messages.length = 0;
    expect(await c.startChain(id)).toBe("done");
    expect(await ended(c, id)).toMatchObject({ state: "rested" });
    expect([orchestrators(), rulings(worktree).length, atHead(worktree).steps.map(({ id, state }) => [id, state])]).toEqual([0, 1, [[1, "taken"]]]);
  });

  it("answers no question of a new inspection's run of the same number, where a person took the verdict's commit off the branch and left the record: the new question is asked (#1807 round 1, finding 2)", async () => {
    let again = false;
    const given: Roles = {
      inspector: (at) => runSection(at, at.run === 1 ? `undecided question: ${again ? "May the token stand in the log?" : "May the greeting stand?"}` : "cleared"),
      orchestrator: () => rulingBlock(1, "answered", again ? "The token may not." : "The greeting may.", "The frame says so."),
    };
    const { worktree, id, next } = await cut(given, {
      ruling: true,
      then: (at) => {
        git(at, "reset", "--quiet", "HEAD~1");
        rmSync(join(at, DIRECTORY, "inspection.md"));
      },
    });
    again = true;
    const { c, orchestrators } = await next();
    expect(await c.startChain(id)).toBe("done");
    expect(await ended(c, id)).toMatchObject({ state: "rested" });
    expect([orchestrators(), atHead(worktree).decisions.map(({ decided }) => decided), rulings(worktree).length, verdicts(worktree)]).toEqual([1, ["The greeting may.", "The token may not."], 1, ["undecided", "cleared"]]);
  });

  it("of an earlier build, whose grounds name no run, is asked again beside the block that stands where it was not committed, and is ruled on by its commit's subject where it was (S9)", async () => {
    const unopened = rewrites((text) => text.replace(OPENS, ""));
    const uncommitted = await cut(ANSWERS, { ruling: true, then: unopened });
    const again = await uncommitted.next();
    expect(await again.c.startChain(uncommitted.id)).toBe("done");
    expect(await ended(again.c, uncommitted.id)).toMatchObject({ state: "rested" });
    expect(atHead(uncommitted.worktree).decisions.map(({ id, grounds }) => [id, named(grounds)])).toEqual([[1, "The frame says so."], [2, "OPENED The frame says so."]]);
    expect([again.orchestrators(), rulings(uncommitted.worktree).length]).toEqual([1, 1]);
    const committed = await cut(ANSWERS, {
      ruling: true,
      then: (worktree) => {
        unopened(worktree);
        commitAll(worktree, INSPECTION_RULING_SUBJECT);
      },
    });
    const { c, orchestrators } = await committed.next();
    expect(await c.startChain(committed.id)).toBe("done");
    expect(await ended(c, committed.id)).toMatchObject({ state: "rested" });
    expect(atHead(committed.worktree).decisions.map(({ grounds }) => grounds)).toEqual(["The frame says so."]);
    expect([orchestrators(), rulings(committed.worktree).length, verdicts(committed.worktree)]).toEqual([0, 1, ["undecided", "cleared"]]);
  });
});

describe("a judgment whose commit waits its turn while the person writes a word on it, and is then refused (#1942)", () => {
  /**
   * Runs a chain whose orchestrator, before it answers, has the person's
   * push take the worktree's turn, which a `pre-push` hook holds, so the
   * judgment's blocks stand and its commit waits. `word` is then sent and
   * answered, the push is let go, a signing program refuses the commit, and the chain
   * is started once more. It gives the record the refused commit left, and
   * how many sessions of the orchestrator started.
   */
  async function refusedAfter(given: Roles, word: { type: "markStepTaken"; stepId: number } | { type: "reverseDecision"; decisionId: number; message: string }, options: { world: typeof reviewWork; roundsCeiling?: number }) {
    let pushes = async (): Promise<void> => {};
    const { adapter, started } = noted(roles(given, { work: async (_cwd, _prompt, role) => (role?.role === "orchestrator" ? pushes() : undefined) }));
    const { c, workItems, made } = await standing(cleanups, ["Cleared work"], { roleAdapter: adapter, ...options });
    const { worktree, id } = workItems[0]!;
    const [arrived, released] = [join(made.base, "push-arrived"), join(made.base, "push-released")];
    refuseOnce(worktree, SUBJECT);
    standIn(join(git(worktree, "rev-parse", "--path-format=absolute", "--git-path", "hooks").trim(), "pre-push"), `touch '${arrived}'\nwhile [ ! -e '${released}' ] && [ -e "$0" ]; do sleep 0.02; done`);
    cleanups.push(() => writeFileSync(released, ""));
    pushes = async () => {
      c.send({ type: "pushWorkItem", requestId: 90, workItemId: id });
      await until(() => existsSync(arrived) || undefined, "the push that holds the worktree's turn");
    };
    expect(await c.startChain(id)).toBe("done");
    await c.until(() => blocks(worktree) === 2 || undefined);
    expect(await c.asked({ ...word, requestId: 91, workItemId: id })).toMatchObject({ type: "done" });
    expect(c.messages.some((message) => "requestId" in message && message.requestId === 90)).toBe(false);
    writeFileSync(released, "");
    expect(await c.message("pushed")).toMatchObject({ requestId: 90 });
    expect(await c.chain(id, "stopped")).toMatchObject({ says: expect.stringContaining("was written and not committed: error: the signer refuses") as string });
    const left = readDecisionRecord(inWorktree(worktree));
    c.messages.length = 0;
    expect(await c.startChain(id)).toBe("done");
    expect(await ended(c, id)).toMatchObject({ state: "rested" });
    return { worktree, left, orchestrators: started.filter(({ role }) => role?.role === "orchestrator").length };
  }

  it("keeps a weighing with its step marked taken, and the next run commits both once and asks nothing again (S10)", async () => {
    const { worktree, left, orchestrators } = await refusedAfter(WEIGHS, { type: "markStepTaken", stepId: 2 }, { world: wholeWork });
    const held = [[[1, WEIGHING]], [[2, STEP(1), "taken"]]];
    for (const { decisions, steps } of [left, atHead(worktree)]) expect([decisions.map(({ id, decided }) => [id, decided]), steps.map(({ id, does, state }) => [id, does, state])]).toEqual(held);
    expect([orchestrators, judgments(worktree).length, closesAt(worktree)]).toEqual([1, 1, [[1, "deferred", "decision 1"]]]);
  });

  it("keeps a settlement with the person's reversal, and the next run commits both once and asks nothing again (S10)", async () => {
    const { worktree, left, orchestrators } = await refusedAfter(settlesRoundOne(), { type: "reverseDecision", decisionId: 1, message: "End the greeting now." }, { world: reviewWork, roundsCeiling: 1 });
    const reversed = [[1, SETTLEMENT, { is: "reversed", message: "End the greeting now." }]];
    for (const { decisions } of [left, atHead(worktree, judgments(worktree)[0])]) expect(decisions.map(({ id, decided, state }) => [id, decided, state])).toEqual(reversed);
    expect(atHead(worktree).decisions.filter(({ decided }) => decided === SETTLEMENT)).toHaveLength(1);
    // The fix pass that got the reversal says nothing of it, so its step stands after the settlement's one (#2048).
    expect([orchestrators, judgments(worktree).length, atHead(worktree).steps.map(({ grounds }) => opensReturned(grounds)), closesAt(worktree)]).toEqual([1, 1, [false, true], SETTLED_CLOSES]);
  });
});
