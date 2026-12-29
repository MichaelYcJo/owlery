// layer: logic
// What a turn of a work item's chain does, decided from what the chain's run
// reads (`src/daemon/chain-turn.ts`): whether the run ends, the chain stops
// or waits at the top of a turn and once the route's change is committed,
// the sentence of the wait, what a step owes, the rest after the judgment of
// the route, and the act a turn owes at the step `fix-pass`. Each case gives the functions what the run reads,
// notes each read a function asks for, and reads what they answer and which
// reads they took; none starts a command. Cases that run a turn end to end
// through a daemon, the order of its reads, commits, starts and rests among
// them, stand in `chain-start.test.ts`, `chain-start-stopped.test.ts`,
// `chain-workflow.test.ts`, `chain-handover.test.ts`,
// `chain-handover-models.test.ts`, `chain-handover-pane.test.ts` and
// `chain-pull-request.test.ts`, among other daemon files.
import { describe, expect, it } from "vitest";
import { routeJudgedSays } from "../src/daemon/chain/judgments";
import { ChainStop, PARKED_SAYS, PULL_REQUEST_NOT_OWED_SAYS, ROUTE_NOT_OWED_SAYS, clearedSays, framedSays, paneWorksSays, reviewedSays, unplannedSays } from "../src/daemon/chain/says";
import type { Fold, Standing, Step } from "../src/daemon/chain/step";
import { type ActGiven, type ActReads, type BuiltAfter, type OpenReads, type StandsReads, type TurnHeld, type TurnItem, fixPassAct, judgedAct, stepAct, turnOpens, turnStands, waitSays } from "../src/daemon/chain-turn";
import { NO_BRANCH_FOR_CHAIN } from "../src/daemon/daemon-chain-branch";
import type { Stands } from "../src/daemon/worktree-stands";
import type { ChainStage } from "../src/shared/protocol-chain";

const ID = 7;
const WORKTREE = "/worktrees/turned";
const BRANCH = "owlery/turned";
const HEAD = "a".repeat(40);
const ITEM: TurnItem = { worktree: WORKTREE, branch: BRANCH, baseBranch: "main", setup: null };
const STANDS: Stands = { head: HEAD, full: `refs/heads/${BRANCH}`, short: BRANCH, under: null, base: "b".repeat(40) };
const COMMAND = "pnpm install";

type OpenGiven = { closed?: boolean; gone?: string | null; works?: boolean; held?: TurnHeld | null };

/** What the top of a turn reads, with each read it asks for noted in `read` by its name, and the values each was handed in `handed`. */
const openReads = (read: string[], given: OpenGiven = {}, handed: Record<string, unknown[]> = {}): OpenReads<TurnHeld> => {
  const note = <T>(name: string, value: T, ...args: unknown[]): T => {
    read.push(name);
    handed[name] = args;
    return value;
  };
  return {
    closed: () => note("closed", given.closed ?? false),
    whyNoRun: (id) => note("whyNoRun", given.gone ?? null, id),
    works: (id) => note("works", given.works ?? false, id),
    workItem: (id) => note("workItem", given.held === null ? undefined : (given.held ?? { item: ITEM }), id),
  };
};

/** What the top of a turn decides with what is given, and the reads it took. */
const opened = (given: OpenGiven = {}): [ReturnType<typeof turnOpens>, string[]] => {
  const read: string[] = [];
  return [turnOpens(ID, openReads(read, given)), read];
};

/** A work item whose worktree's setup stands in the state given, with the command given. */
const withSetup = (state: "running" | "succeeded" | "failed", command: string | null = COMMAND): TurnHeld => ({ item: { ...ITEM, setup: { state, command } } });

describe("the top of a turn of a work item's chain", () => {
  it("reads on with the work item as the store held it, with each read once, in the order of its checks, each handed the work item's id", () => {
    const read: string[] = [];
    const handed: Record<string, unknown[]> = {};
    const held = { item: ITEM };
    const turned = turnOpens(ID, openReads(read, { held }, handed));
    expect(turned).toEqual({ is: "reads on", held });
    expect(turned.is === "reads on" && turned.held).toBe(held);
    expect(read).toEqual(["closed", "whyNoRun", "works", "workItem"]);
    expect(handed).toEqual({ closed: [], whyNoRun: [ID], works: [ID], workItem: [ID] });
  });

  it("ends the run where the daemon closed, before any later read", () => {
    expect(opened({ closed: true, gone: "archived", works: true })).toEqual([{ is: "ends" }, ["closed"]]);
  });

  it("stops the chain with the reason `whyNoRun` gives, before it reads the sessions or the store", () => {
    const gone = "work item 7 is archived, restore it first";
    expect(opened({ gone, works: true })).toEqual([{ is: "stops", says: gone }, ["closed", "whyNoRun"]]);
  });

  it("waits where a session of the work item works, before it reads the store", () => {
    expect(opened({ works: true, held: withSetup("succeeded") })).toEqual([{ is: "waits" }, ["closed", "whyNoRun", "works"]]);
  });

  it("waits where the worktree's setup command runs and no session works, and reads on where the setup ended or none stands", () => {
    expect(opened({ held: withSetup("running") })).toEqual([{ is: "waits" }, ["closed", "whyNoRun", "works", "workItem"]]);
    for (const held of [withSetup("succeeded"), withSetup("failed"), { item: ITEM }]) {
      expect(opened({ held })[0]).toEqual({ is: "reads on", held });
    }
  });

  it("ends the run where the store no longer holds the work item", () => {
    expect(opened({ held: null })).toEqual([{ is: "ends" }, ["closed", "whyNoRun", "works", "workItem"]]);
  });
});

describe("the sentence of a chain that waits", () => {
  /** The sentence at one ask of the wait, and the reads it took. */
  const said = (works: boolean, held: TurnHeld | null): [string, string[]] => {
    const read: string[] = [];
    const handed: Record<string, unknown[]> = {};
    const { workItem, works: worksRead } = openReads(read, { works, held }, handed);
    const says = waitSays(ID, { workItem, works: worksRead });
    expect(handed).toEqual({ workItem: [ID], works: [ID] });
    return [says, read];
  };

  it("names the setup's command where the setup alone holds the chain, reading the setup before the sessions", () => {
    expect(said(false, withSetup("running"))).toEqual([paneWorksSays(COMMAND), ["workItem", "works"]]);
    expect(paneWorksSays(COMMAND)).toContain(COMMAND);
  });

  it("names no command where a session works, whatever the setup, and where the setup names none or the store holds no work item", () => {
    expect(said(true, withSetup("running"))).toEqual([paneWorksSays(), ["workItem", "works"]]);
    expect(said(false, withSetup("running", null))[0]).toBe(paneWorksSays());
    expect(said(false, null)[0]).toBe(paneWorksSays());
    expect(paneWorksSays()).not.toBe(paneWorksSays(COMMAND));
  });
});

type StandsGiven = { closed?: boolean; held?: TurnHeld | null; stands?: Stands | null; why?: string | null };

/** What a turn reads once the route's change is committed, with each read noted in `read` by its name, and the values each was handed in `handed`. */
const standsReads = (read: string[], given: StandsGiven = {}, handed: Record<string, unknown[]> = {}): StandsReads<TurnHeld> => {
  const note = <T>(name: string, value: T, ...args: unknown[]): T => {
    read.push(name);
    handed[name] = args;
    return value;
  };
  return {
    closed: () => note("closed", given.closed ?? false),
    workItem: (id) => note("workItem", given.held === null ? undefined : (given.held ?? { item: ITEM }), id),
    stands: (worktree, base) => Promise.resolve(note("stands", given.stands === undefined ? STANDS : given.stands, worktree, base)),
    whyNoCommit: (worktree, branch, stands) => Promise.resolve(note("whyNoCommit", given.why ?? null, worktree, branch, stands)),
  };
};

/** What a turn decides once the route's change is committed with what is given, and the reads it took. */
const stood = async (given: StandsGiven = {}): Promise<[Awaited<ReturnType<typeof turnStands>>, string[]]> => {
  const read: string[] = [];
  return [await turnStands(ID, standsReads(read, given)), read];
};

describe("a turn once the person's change of the route is committed", () => {
  it("reads on with the work item, its branch and where its worktree stands, with each read once, in the order of its checks, each handed what the reads before it gave", async () => {
    const read: string[] = [];
    const handed: Record<string, unknown[]> = {};
    const held = { item: ITEM };
    expect(await turnStands(ID, standsReads(read, { held }, handed))).toEqual({ is: "reads on", held, branch: BRANCH, stands: STANDS });
    expect(read).toEqual(["closed", "workItem", "stands", "whyNoCommit"]);
    expect(handed).toEqual({ closed: [], workItem: [ID], stands: [WORKTREE, "main"], whyNoCommit: [WORKTREE, BRANCH, STANDS] });
  });

  it("reads where the worktree stands with no base where the work item stores none, and hands on a worktree that stands nowhere", async () => {
    const read: string[] = [];
    const handed: Record<string, unknown[]> = {};
    const held = { item: { ...ITEM, baseBranch: null } };
    expect(await turnStands(ID, standsReads(read, { held, stands: null }, handed))).toEqual({ is: "reads on", held, branch: BRANCH, stands: null });
    expect([handed.stands, handed.whyNoCommit]).toEqual([[WORKTREE, undefined], [WORKTREE, BRANCH, null]]);
  });

  it("ends the run where the daemon closed during the commit, before any later read, and where the store no longer holds the work item, before git", async () => {
    expect(await stood({ closed: true })).toEqual([{ is: "ends" }, ["closed"]]);
    expect(await stood({ held: null })).toEqual([{ is: "ends" }, ["closed", "workItem"]]);
  });

  it("stops the chain with the reason the worktree cannot take a commit", async () => {
    const why = `the worktree is not on the branch ${BRANCH}`;
    expect(await stood({ why })).toEqual([{ is: "stops", says: why }, ["closed", "workItem", "stands", "whyNoCommit"]]);
  });

  it("throws the stop of a work item with no branch before it reads git", async () => {
    const read: string[] = [];
    const thrown = await turnStands(ID, standsReads(read, { held: { item: { ...ITEM, branch: null } } })).catch((error: unknown) => error);
    expect([thrown instanceof ChainStop, (thrown as Error).message]).toEqual([true, NO_BRANCH_FOR_CHAIN]);
    expect(read).toEqual(["closed", "workItem"]);
  });
});

/** A step of each kind, as `chain/step.ts#stepOwed` gives it. */
const STEPS = {
  ruling: { is: "ruling", at: { stage: "build", number: 1 }, asks: [] },
  parked: { is: "parked" },
  route: { is: "route", built: false },
  frame: { is: "frame" },
  framed: { is: "framed" },
  comments: { is: "comments", batch: 1, open: [1] },
  build: { is: "build", phase: 1, of: 2, last: false },
  unplanned: { is: "unplanned" },
  round: { is: "round", round: 1, target: HEAD, from: null },
  "fix-pass": { is: "fix-pass", round: 1, open: [1], reversals: [] },
  gate: { is: "gate", round: 2, head: HEAD, check: "owl-chain" },
  inspection: { is: "inspection", round: 2, commit: HEAD, run: 1, owed: [] },
  cleared: { is: "cleared", round: 2, at: "c".repeat(40) },
  reviewed: { is: "reviewed", round: 2 },
} satisfies Record<Step["is"], Step>;
/** The steps that write a request's batch first, rest on its hold and start its others before their act. */
const BUILDING = ["build", "comments", "round", "fix-pass", "gate", "inspection", "cleared"] as const;
/** The steps whose act is a stage. */
const STAGED = ["ruling", "frame", "build", "comments", "round", "fix-pass", "gate", "inspection"] as const;

type ActWith = { accepted?: Error; owed?: boolean; held?: string | null; after?: BuiltAfter | Error };
const GIVEN: ActGiven = { alone: null, released: false, request: null, takes: null };

/** What a step's act reads, with each read noted in `read`. */
const actReads = (read: string[], given: ActWith = {}): ActReads => ({
  accepted: () => {
    read.push("accepted");
    return given.accepted === undefined ? Promise.resolve() : Promise.reject(given.accepted);
  },
  batchOwed: () => (read.push("batchOwed"), given.owed ?? false),
  batchHeld: () => (read.push("batchHeld"), given.held ?? null),
  builtAfter: () => {
    read.push("builtAfter");
    return given.after instanceof Error ? Promise.reject(given.after) : Promise.resolve(given.after ?? null);
  },
});

/** The reads a step that builds takes once the request's hold passed: the hold of the work it is built after at the step `build` alone. */
const passedReads = (step: string): string[] => ["accepted", "batchOwed", "batchHeld", ...(step === "build" ? ["builtAfter"] : [])];

/** The act of the step given, and the reads it took. */
const acted = async (step: Step, given: Partial<ActGiven> = {}, reads: ActWith = {}): Promise<[Awaited<ReturnType<typeof stepAct>>, string[]]> => {
  const read: string[] = [];
  return [await stepAct(step, { ...GIVEN, ...given }, actReads(read, reads)), read];
};

describe("what the step a turn read owes", () => {
  it("rests parked with the sentence of open questions before any read, a run for one stage alone among them", async () => {
    for (const alone of [null, "route", "pull request"] as const) expect(await acted(STEPS.parked, { alone }), String(alone)).toEqual([{ is: "rests", state: "parked", says: PARKED_SAYS }, []]);
  });

  it("rests a run for the judgment of the route alone at every other step but `route`, with no read", async () => {
    for (const step of Object.values(STEPS).filter(({ is }) => is !== "parked" && is !== "route")) {
      expect(await acted(step, { alone: "route" }), step.is).toEqual([{ is: "rests", state: "rested", says: ROUTE_NOT_OWED_SAYS }, []]);
    }
  });

  it("rests a run for the pull request stage alone at every other step but `cleared`, not at the end of its route, with no read, so it starts no stage, no session and no gate (#1374 S5)", async () => {
    for (const step of Object.values(STEPS).filter(({ is }) => is !== "parked" && is !== "cleared")) {
      expect(await acted(step, { alone: "pull request", request: 4 }), step.is).toEqual([{ is: "rests", state: "rested", says: PULL_REQUEST_NOT_OWED_SAYS }, []]);
    }
  });

  it("owes at `cleared` the pull request stage in a run for that stage alone, after the guard, the batch and the hold, as in a run of every step (#1374 S1)", async () => {
    expect(await acted(STEPS.cleared, { alone: "pull request", request: 4 })).toEqual([{ is: "pull request", step: STEPS.cleared, says: clearedSays(2, "c".repeat(40)), starts: 4 }, ["accepted", "batchOwed", "batchHeld"]]);
  });

  it("owes the judgment of the route after the accepted inspectors' guard, in a run for the judgment alone too, and reads neither the batch nor the hold", async () => {
    for (const alone of [null, "route"] as const) {
      expect(await acted(STEPS.route, { alone, request: 4 })).toEqual([{ is: "judges", step: STEPS.route }, ["accepted"]]);
    }
  });

  it("rests at `reviewed` at the end of the route, and at `framed` and `unplanned` with no mark, each with its sentence and with no read of the guard, the batch or the hold", async () => {
    const given = { request: 4 };
    expect(await acted(STEPS.reviewed, given)).toEqual([{ is: "rests", state: "rested", says: reviewedSays(2), marks: { atEnd: true } }, []]);
    expect(await acted(STEPS.framed, given)).toEqual([{ is: "rests", state: "rested", says: framedSays() }, []]);
    expect(await acted(STEPS.unplanned, given)).toEqual([{ is: "rests", state: "rested", says: unplannedSays() }, []]);
  });

  it("throws the accepted inspectors' refusal at every step that reads the guard, before it reads the batch or the hold", async () => {
    const refusal = new ChainStop("The list of accepted inspectors leaves m out.");
    for (const step of Object.values(STEPS).filter(({ is }) => is !== "parked" && is !== "reviewed" && is !== "framed" && is !== "unplanned")) {
      const read: string[] = [];
      await expect(stepAct(step, { ...GIVEN, request: 4 }, actReads(read, { accepted: refusal, owed: true })), step.is).rejects.toBe(refusal);
      expect(read, step.is).toEqual(["accepted"]);
    }
  });

  it("owes the batch's write at each step that builds where the batch is owed, after the guard and before the hold", async () => {
    for (const step of BUILDING) expect(await acted(STEPS[step], { request: 4 }, { owed: true, held: "held" }), step).toEqual([{ is: "writes batch" }, ["accepted", "batchOwed"]]);
  });

  it("rests at each step that builds on the request's hold with the hold's sentence and the mark of the request, and starts no other", async () => {
    const held = "The work item waits for its request's other work items to be framed: Second.";
    for (const step of BUILDING) {
      expect(await acted(STEPS[step], { request: 4 }, { held }), step).toEqual([{ is: "rests", state: "rested", says: held, marks: { waits: "request" } }, ["accepted", "batchOwed", "batchHeld"]]);
    }
  });

  it("starts the request's others at the first pass of its hold in the run, and none once the run asked, or for a work item of no request", async () => {
    for (const step of BUILDING) {
      const [first, read] = await acted(STEPS[step], { request: 4 });
      expect([first.is === "runs" || first.is === "pull request" ? first.starts : "no act", read], step).toEqual([4, passedReads(step)]);
      const [again] = await acted(STEPS[step], { request: 4, released: true });
      const [alone] = await acted(STEPS[step], { request: null });
      expect([again, alone].map((act) => (act.is === "runs" || act.is === "pull request" ? act.starts : "no act")), step).toEqual([null, null]);
    }
  });

  it("owes at `cleared` the pull request stage, with the sentence of the inspector's clear for a stage that gives none", async () => {
    expect(await acted(STEPS.cleared)).toEqual([{ is: "pull request", step: STEPS.cleared, says: clearedSays(2, "c".repeat(40)), starts: null }, ["accepted", "batchOwed", "batchHeld"]]);
  });

  it("owes the stage of each other step, the gate's with the module's unchanged guard first, and reads the batch and the hold only at a step that builds", async () => {
    for (const step of STAGED) {
      expect(await acted(STEPS[step], { request: 4 }), step).toEqual([{ is: "runs", step: STEPS[step], starts: step === "ruling" || step === "frame" ? null : 4, unchanged: step === "gate" }, step === "ruling" || step === "frame" ? ["accepted"] : passedReads(step)]);
    }
  });

  it("rests a build on the hold of the work it is built after with its sentence, the mark of the prerequisites and the issues it waits for, after the request's hold passed, and owes no start of the request's others, which the run's end asks for (#917, P3)", async () => {
    const says = "The build waits for the work it is built after: #12 (Login) has not merged into `main`.";
    const waitsFor = [{ issue: 12, says: "#12 (Login) has not merged into `main`" }];
    const after: BuiltAfter = { is: "waits", says, waitsFor };
    for (const request of [4, null]) {
      expect(await acted(STEPS.build, { request }, { after }), String(request)).toEqual([{ is: "rests", state: "rested", says, marks: { waits: "prerequisites", waitsFor } }, ["accepted", "batchOwed", "batchHeld", "builtAfter"]]);
    }
    // The request's hold is read first, so a build its request holds rests on that hold and reads nothing of the work it is built after.
    expect(await acted(STEPS.build, { request: 4 }, { held: "held", after })).toEqual([{ is: "rests", state: "rested", says: "held", marks: { waits: "request" } }, ["accepted", "batchOwed", "batchHeld"]]);
  });

  it("owes at the build the merge of the base the hold passed on, with the start of the request's others the first time the request's hold passes in the run, and hands no merge git cannot make over (#917, P4, #920's Q1)", async () => {
    const base = { name: "origin/main", commit: "b".repeat(40) };
    for (const [given, starts] of [[{ request: 4 }, 4], [{ request: 4, released: true }, null], [{ request: null }, null]] as const) {
      expect(await acted(STEPS.build, given, { after: { is: "takes", base } }), JSON.stringify(given)).toEqual([{ is: "takes base", base, starts, hands: false }, ["accepted", "batchOwed", "batchHeld", "builtAfter"]]);
    }
  });

  it("owes at `cleared` the merge of the base the run's start named, after the guard alone, with no start of the request's others and a merge git cannot make handed over where the route hands it, and at each other step what it owes where no base is named (#683 H3, #920's A1)", async () => {
    const takes = { name: "origin/release/x", commit: "b".repeat(40) };
    expect(await acted(STEPS.cleared, { request: 4, takes })).toEqual([{ is: "takes base", base: takes, starts: null, hands: true }, ["accepted"]]);
    for (const step of Object.values(STEPS).filter(({ is }) => is !== "cleared")) {
      expect(await acted(step, { request: 4, takes }), step.is).toEqual(await acted(step, { request: 4 }));
    }
  });

  it("reads the hold of the work a build is built after at no step but the build, so a round, a fix pass, the gate, the inspection, `cleared` and the pass of line comments go on whatever it says (#917, P13)", async () => {
    for (const step of BUILDING.filter((each) => each !== "build")) {
      const [act, read] = await acted(STEPS[step], { request: 4 }, { after: { is: "waits", says: "waits", waitsFor: [] } });
      expect([act.is, read], step).toEqual([step === "cleared" ? "pull request" : "runs", ["accepted", "batchOwed", "batchHeld"]]);
    }
  });

  it("throws the hold's refusal of the plan's block at the build, so the chain stops before it (#917, P10)", async () => {
    const refusal = new ChainStop("agentory/threads/1-login/frame/plan.md does not name the work its build waits for: line 9: an issue named twice");
    const read: string[] = [];
    await expect(stepAct(STEPS.build, GIVEN, actReads(read, { after: refusal }))).rejects.toBe(refusal);
    expect(read).toEqual(["accepted", "batchOwed", "batchHeld", "builtAfter"]);
  });
});

describe("what the chain does after the judgment of a route", () => {
  it("parks with the route asked where the judgment's commit wrote the route question, built or not, in a run for the judgment alone too", () => {
    for (const built of [false, true]) {
      for (const routeOnly of [false, true]) {
        expect(judgedAct({ route: "whole", asked: true }, built, "framer", routeOnly)).toEqual({ is: "rests", state: "parked", says: routeJudgedSays("whole", built, true) });
      }
    }
  });

  it("rests after a run for the judgment alone, and where nothing is built and the routing names no framer, with the route judged", () => {
    expect(judgedAct({ route: "review", asked: false }, true, "framer", true)).toEqual({ is: "rests", state: "rested", says: routeJudgedSays("review", true, false) });
    for (const planning of ["the session", null] as const) {
      expect(judgedAct({ route: "inspection", asked: false }, false, planning, false)).toEqual({ is: "rests", state: "rested", says: routeJudgedSays("inspection", false, false) });
    }
  });

  it("turns on to the step the judged rows owe where the routing names a framer, and where the branch holds a build", () => {
    expect(judgedAct({ route: "whole", asked: false }, false, "framer", false)).toEqual({ is: "turns" });
    for (const planning of ["framer", "the session", null] as const) expect(judgedAct({ route: "direct", asked: false }, true, planning, false)).toEqual({ is: "turns" });
  });
});

describe("the act a turn owes at the step `fix-pass`", () => {
  const stage = (kind: ChainStage["kind"], round: number, state: ChainStage["state"] = "finished"): ChainStage => ({ kind, round, state, failure: null, startedAt: 1, endedAt: 2, headlessId: null, refusals: 0, gate: null });
  const pass = (round: number, open: number[] = [1]): Extract<Step, { is: "fix-pass" }> => ({ is: "fix-pass", round, open, reversals: [] });
  /** The records of a framed work item whose routing names a framer, with no judgment, settlement or fold. */
  const FRAMED: Pick<Standing, "planning" | "framed" | "folds" | "reframed" | "converged" | "unconverged" | "settlements" | "shoulds" | "weighings" | "atThird"> = { planning: "framer", framed: true, folds: [], reframed: [], converged: [], unconverged: [], settlements: [], shoulds: [], weighings: [], atThird: [] };
  const RUN = { judged: null, first: false, earlier: 0 };
  const FOLD: Fold = { round: 2, findings: [1], grounds: "It asks for a second store." };
  const SETTLED = { id: 4, round: 2, settled: [{ finding: 1, settles: "fix" as const, grounds: "The code says so." }] };

  it("owes the judgment after round 2 and gives the round the run's `judged` takes where it answers yes, and owes it no more once that run's yes answers it, nor for another round's", () => {
    expect(fixPassAct(pass(2), [stage("round", 2)], 6, RUN, FRAMED)).toEqual({ is: "judgment", judged: 2 });
    expect(fixPassAct(pass(3), [stage("round", 3)], 6, RUN, FRAMED)).toEqual({ is: "judgment", judged: 3 });
    expect(fixPassAct(pass(2), [stage("round", 2)], 6, { ...RUN, judged: 2 }, FRAMED)).toEqual({ is: "fold" });
    expect(fixPassAct(pass(3), [stage("round", 3)], 6, { ...RUN, judged: 2 }, FRAMED)).toEqual({ is: "judgment", judged: 3 });
  });

  it("owes the weighing of the round's open `should` findings before the judgment and the fold (#1790)", () => {
    expect(fixPassAct(pass(1), [stage("round", 1)], 6, RUN, { ...FRAMED, shoulds: [1] })).toEqual({ is: "weighing" });
    expect(fixPassAct(pass(2), [stage("round", 2)], 6, RUN, { ...FRAMED, shoulds: [1] })).toEqual({ is: "weighing" });
  });

  it("owes Owlery's decision where an open finding is at a chain's third finding, the settlement once the rounds do not converge or reach the ceiling, whatever a person's start says, since the daemon's chain settles", () => {
    const chains = [{ finding: 1, findings: ["round-1#1", "round-2#1", "round-3#1"], counts: 3 }];
    expect(fixPassAct(pass(3), [stage("round", 3)], 6, RUN, { ...FRAMED, atThird: chains })).toEqual({ is: "chained" });
    expect(fixPassAct(pass(2), [stage("round", 2)], 6, RUN, { ...FRAMED, unconverged: [2] })).toEqual({ is: "settlement" });
    expect(fixPassAct(pass(6), [stage("round", 6)], 6, RUN, FRAMED)).toEqual({ is: "settlement" });
    expect(fixPassAct(pass(6), [stage("round", 6)], 6, { ...RUN, first: true }, FRAMED)).toEqual({ is: "settlement" });
    expect(fixPassAct(pass(6), [stage("round", 6)], 7, RUN, FRAMED)).toEqual({ is: "judgment", judged: 6 });
  });

  it("owes the settlement after a round before it that settled, and none where that round is an earlier part's (#2010)", () => {
    const settled = { ...FRAMED, settlements: [SETTLED] };
    expect(fixPassAct(pass(3), [stage("round", 3)], 6, RUN, settled)).toEqual({ is: "settlement" });
    expect(fixPassAct(pass(3), [stage("round", 3)], 8, { ...RUN, earlier: 2 }, settled)).toEqual({ is: "judgment", judged: 3 });
  });

  it("owes the fold on a framed work item, then the reframe for the round's fold that folded findings, and the stop where the standing holds no fold of the round to reframe for", () => {
    expect(fixPassAct(pass(1), [stage("round", 1)], 6, RUN, FRAMED)).toEqual({ is: "fold" });
    expect(fixPassAct(pass(2), [stage("round", 2)], 6, RUN, { ...FRAMED, folds: [FOLD] })).toEqual({ is: "reframe", fold: FOLD });
    expect(fixPassAct(pass(2), [stage("round", 2)], 6, RUN, { ...FRAMED, folds: [FOLD], reframed: [2] })).toEqual({ is: "pass", second: false });
    // The gate reads a fold of the round in the folds it is handed; the act reads the same list, so the stop holds only where the two would read apart.
    const folds = [FOLD];
    let reads = 0;
    const once = new Proxy(folds, { get: (target, key, receiver) => (key === "find" ? (...args: Parameters<Fold[]["find"]>) => (reads += 1) === 1 ? target.find(...args) : undefined : Reflect.get(target, key, receiver)) });
    expect(fixPassAct(pass(2), [stage("round", 2)], 6, RUN, { ...FRAMED, folds: once })).toEqual({ is: "stops", says: "the record of decisions holds no fold of round 2 to reframe for" });
  });

  it("owes the pass where the gate owes nothing, the second on its record where a pass already finished on it, and the first where the earlier pass failed or followed another round", () => {
    const unframed = { ...FRAMED, planning: null, framed: false };
    expect(fixPassAct(pass(1), [stage("round", 1)], 6, RUN, unframed)).toEqual({ is: "pass", second: false });
    expect(fixPassAct(pass(2), [stage("round", 2)], 6, RUN, { ...unframed, settlements: [SETTLED] })).toEqual({ is: "pass", second: false });
    expect(fixPassAct(pass(1, []), [stage("round", 1), stage("fix-pass", 1), stage("ruling", 1)], 6, RUN, unframed)).toEqual({ is: "pass", second: true });
    expect(fixPassAct(pass(1), [stage("round", 1), stage("fix-pass", 1), stage("ruling", 1)], 6, RUN, unframed)).toEqual({ is: "pass", second: true });
    expect(fixPassAct(pass(1), [stage("round", 1), stage("fix-pass", 1, "failed")], 6, RUN, unframed)).toEqual({ is: "pass", second: false });
    // A pass that finished on the record owes the gate nothing more: no judgment and no fold is asked before the second.
    expect(fixPassAct(pass(2), [stage("round", 2), stage("fix-pass", 2)], 6, RUN, FRAMED)).toEqual({ is: "pass", second: true });
    expect(fixPassAct(pass(2), [stage("round", 1), stage("fix-pass", 1), stage("round", 2)], 6, { ...RUN, judged: 2 }, unframed)).toEqual({ is: "pass", second: false });
  });
});
