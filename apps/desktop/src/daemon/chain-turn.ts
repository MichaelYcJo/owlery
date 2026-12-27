// What a turn of a work item's chain does, decided from what the chain's run
// (`daemon-chain-run.ts#ChainRunSubject.runChain`) reads: at the top of each
// turn, whether the run ends, the chain stops, the chain waits for a session
// or a setup command of the work item, or the turn reads on; once the
// person's change of the route is committed, whether the run ends or the
// chain stops on where the worktree stands; and once the step is read under
// the skeleton, what the step owes: a rest and its sentence and marks, the
// accepted inspectors' guard, the judgment of the route and the rest after
// it, the batch's write, the rest on the request's hold, the start of the
// request's others, the pull request stage, the module's guard before the
// gate, the rest on the hold of the work a build is built after or the merge
// of the base it passed on, the merge of the base the run's start named, or
// the stage; and at the step `fix-pass`, which act the turn owes
// before the pass, or the pass. `turnOpens`, `waitSays` and `turnStands` take each read
// of the daemon's close, the store, the sessions and git as a function, and
// `stepAct` takes the accepted inspectors' guard, the batch's test and the
// reads of the request's hold and of the work a build is built after as
// functions, each called at the point and in the order the
// run took it before the decisions stood here, so a turn ended at a check
// takes no read that follows that check. `stepAct` takes the step, the
// stage the run runs alone, or none, whether it already asked the request's
// others to start, the work item's request and the base the run's start named
// as values the run already holds, and `judgedAct` and `fixPassAct` take only values: the judgment's outcome, whether
// the branch holds a build, the routing's `Planning` answer and whether the
// run is for the judgment alone; and the step, the stored stages, the
// ceiling of rounds, the run's state and the standing. None of them writes the store, commits, starts a
// session or a stage, or asks the request's others to start: the run keeps
// the commit of the route's change, the directory's declaration, the reads
// of the base and the standing, the batch's write, the merge of the base, the request's start, each
// stage, the rest's write of the store, the stop, the run's end and the
// run's state, and their order.
import type { Chain, ChainStage, WaitedIssue } from "../shared/protocol-chain";
import type { WorktreeSetup } from "../shared/protocol-work-item";
import { type OrchestratorRoute, routeJudgedSays } from "./chain/judgments";
import { PARKED_SAYS, PULL_REQUEST_NOT_OWED_SAYS, ROUTE_NOT_OWED_SAYS, clearedSays, framedSays, paneWorksSays, reviewedSays, unplannedSays } from "./chain/says";
import { type Fold, type Standing, type Step, gateBefore, passedBefore } from "./chain/step";
import { chainBranch } from "./daemon-chain-branch";
import type { TakenBase } from "./take-base";
import type { Stands } from "./worktree-stands";

/** A work item as a turn of its chain reads it, each member as `repositories.ts#StoredWorkItem` holds it. */
export interface TurnItem {
  worktree: string;
  branch: string | null;
  baseBranch: string | null;
  setup: Pick<WorktreeSetup, "state" | "command"> | null;
}

/** A work item with what the store holds beside it, as a turn of its chain reads it. */
export interface TurnHeld {
  item: TurnItem;
}

/** What the top of a turn reads, each where `turnOpens` asks for it, so a read follows every check before it as it did in the run. */
export interface OpenReads<H extends TurnHeld> {
  /** Whether the daemon closed (`ChainRunUses.isClosed`). */
  closed: () => boolean;
  /** Why nothing starts in the work item now, or null (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`). */
  whyNoRun: (id: number) => string | null;
  /** Whether a session of the work item, or an agent that a pane's session started, works (`daemon-work-items.ts#WorkItemsSubject.works`). */
  works: (id: number) => boolean;
  /** The work item of the id, with its repository, or undefined where the daemon keeps none (`repositories.ts#RepositoryStore.workItem`). */
  workItem: (id: number) => H | undefined;
}

/** What the top of a turn decides: the run ends and stores nothing, the chain stops with the sentence, the chain keeps running and waits for a session or a setup command of the work item, or the turn reads on with the work item as the store held it. */
export type Opened<H> = { is: "ends" } | { is: "stops"; says: string } | { is: "waits" } | { is: "reads on"; held: H };

/**
 * What the top of a turn of a work item's chain does. The first of these
 * that holds decides: the daemon closed, and the run ends; `whyNoRun` gives
 * a reason, the work item was archived, is being deleted, lost its folder or
 * is in a repository being removed since the last stage, and the chain stops
 * with it; a session of the work item, or an agent it started, works, or its worktree's setup command
 * runs in its pane, and the chain waits for it, running (`waitSays`); the store no longer holds the
 * work item, and the run ends. Otherwise the turn reads on with the work
 * item as the store held it. The store is read once, only where neither
 * works, and gives both the setup's state and the work item read on with:
 * no await stands between the two, so the run's two reads of it gave one
 * value.
 */
export function turnOpens<H extends TurnHeld>(workItemId: number, reads: OpenReads<H>): Opened<H> {
  if (reads.closed()) return { is: "ends" };
  const gone = reads.whyNoRun(workItemId);
  if (gone !== null) return { is: "stops", says: gone };
  if (reads.works(workItemId)) return { is: "waits" };
  const held = reads.workItem(workItemId);
  if (held?.item.setup?.state === "running") return { is: "waits" };
  if (held === undefined) return { is: "ends" };
  return { is: "reads on", held };
}

/**
 * The sentence a chain that waits says at each ask of its wait, so it
 * follows whichever still holds the chain: `chain/says.ts#paneWorksSays`,
 * with the setup's command where no session of the work item and no agent it started works, since a
 * person who handed the work over opened no pane and the wait lasts as long
 * as the command runs, and with none where one does. The setup is
 * read before the sessions, as the wait read them.
 */
export function waitSays<H extends TurnHeld>(workItemId: number, reads: Pick<OpenReads<H>, "workItem" | "works">): string {
  const setup = reads.workItem(workItemId)?.item.setup;
  return paneWorksSays(reads.works(workItemId) ? null : (setup?.command ?? null));
}

/** What a turn reads once the person's change of the route is committed, each where `turnStands` asks for it. */
export interface StandsReads<H extends TurnHeld> {
  /** Whether the daemon closed (`ChainRunUses.isClosed`). */
  closed: () => boolean;
  /** The work item of the id, with its repository, or undefined where the daemon keeps none (`repositories.ts#RepositoryStore.workItem`). */
  workItem: (id: number) => H | undefined;
  /** Where the worktree stands, with the commit of the base's name given (`worktree-stands.ts#standsAt`). */
  stands: (worktree: string, base: string | undefined) => Promise<Stands | null>;
  /** Why the worktree cannot take a commit on the branch, from where it stands (`worktree-stands.ts#whyNoCommitFrom`). */
  whyNoCommit: (worktree: string, branch: string, stands: Stands | null) => Promise<string | null>;
}

/** What a turn decides once the route's change is committed: the run ends, the chain stops with the sentence, or the turn reads on with the work item as the store held it, its branch and where its worktree stands. */
export type Stood<H> = { is: "ends" } | { is: "stops"; says: string } | { is: "reads on"; held: H; branch: string; stands: Stands | null };

/**
 * What a turn of a work item's chain does once the person's change of the
 * route is committed, a commit whose wait a daemon's close can end. The
 * first of these that holds decides: the daemon closed, and the run ends;
 * the store no longer holds the work item, and the run ends; the worktree
 * cannot take a commit on the work item's branch
 * (`worktree-stands.ts#whyNoCommitFrom`), and the chain stops with the
 * reason. Where the work item has no branch,
 * `daemon-chain-branch.ts#chainBranch` throws the stop before git is read.
 * Otherwise the turn reads on with the work item, its branch and where its
 * worktree stands, read with the stored base branch's name or none.
 */
export async function turnStands<H extends TurnHeld>(workItemId: number, reads: StandsReads<H>): Promise<Stood<H>> {
  if (reads.closed()) return { is: "ends" };
  const held = reads.workItem(workItemId);
  if (held === undefined) return { is: "ends" };
  const { worktree, baseBranch } = held.item;
  const branch = chainBranch(held.item);
  const stands = await reads.stands(worktree, baseBranch ?? undefined);
  const why = await reads.whyNoCommit(worktree, branch, stands);
  if (why !== null) return { is: "stops", says: why };
  return { is: "reads on", held, branch, stands };
}

/** The steps whose act is a stage of the chain, which the run starts once the act is decided. */
export type StagedStep = Extract<Step, { is: "ruling" | "frame" | "build" | "comments" | "round" | "fix-pass" | "gate" | "inspection" }>;

/** A rest of the chain: the state it rests in, its sentence, and the marks the rest sets (`Chain.atEnd`, `Chain.waits`, `Chain.waitsFor`). */
export interface Rest {
  is: "rests";
  state: "parked" | "rested";
  says: string;
  marks?: Pick<Chain, "atEnd" | "waits" | "waitsFor">;
}

/**
 * What the step a turn read owes. A rest; the orchestrator's judgment of the
 * route; the batch's write, after which the turn reads the records again;
 * the merge of the base, as the hold of the work a build is built after read
 * it or as the run's start named it, into the work item's branch, after which
 * the turn reads the records again; the pull request stage, after which the chain rests at the end of its
 * route with the stage's sentence, or `says` where the stage gives none; or
 * the stage of the step. `starts` is the request whose other work items
 * start before the act, or null, `hands` whether a merge of the base git
 * cannot make is left under way for the crafter's pass where the chain hands
 * one over (`daemon-merge-pass.ts`), which only the merge the run's start
 * named is, and `unchanged` whether the inspector module's unchanged guard is
 * read before the stage.
 */
export type Act =
  | Rest
  | { is: "judges"; step: Extract<Step, { is: "route" }> }
  | { is: "writes batch" }
  | { is: "takes base"; base: TakenBase; starts: number | null; hands: boolean }
  | { is: "pull request"; step: Extract<Step, { is: "cleared" }>; says: string; starts: number | null }
  | { is: "runs"; step: StagedStep; starts: number | null; unchanged: boolean };

/** What the hold of the work a build is built after owes at the head the step was read at: a rest with its sentence and the issues it waits for where it holds, the merge of the base where it passes and the head does not hold each merge commit it passed on, or the base's commit where a prerequisite it passed on names no merge commit, or nothing (`daemon-prerequisites.ts#PrerequisitesSubject.builtAfterAt`). */
export type BuiltAfter = { is: "waits"; says: string; waitsFor: WaitedIssue[] } | { is: "takes"; base: TakenBase } | null;

/** What the act of a step reads, each where `stepAct` asks for it. */
export interface ActReads {
  /** The accepted inspectors' guard at the head the step was read at, which throws the refusal and gives nothing (`daemon-chain-stage.ts#ChainStageSubject.inspectorAccepted`). */
  accepted: () => Promise<void>;
  /** Whether the work item of a request owes its batch before the step (`daemon-chain-start.ts#ChainStartSubject.batchOwedBeforeBuild`). */
  batchOwed: () => boolean;
  /** Why the work item waits for its request, or null (`daemon-chain-start.ts#ChainStartSubject.batchHeld`). */
  batchHeld: () => string | null;
  /** What the hold of the work the build is built after owes, read at the head; it throws a `ChainStop` where the plan's block does not read (`daemon-prerequisites.ts#PrerequisitesSubject.builtAfterAt`). */
  builtAfter: () => Promise<BuiltAfter>;
}

/** The stage a run for one stage alone runs: the orchestrator's judgment of the route, right after a creation (`daemon-chain-start.ts#ChainStartSubject.judgeRoute`), and the pull request stage, at a person's press of "Retry pull request" (`daemon-chain-start.ts#ChainStartSubject.startPullRequestStage`); null for a run of every step the records owe. */
export type Alone = "route" | "pull request" | null;

/** What the run holds when the step is read, as values: the stage it runs alone, or null, whether it already asked the request's others to start, the request the work item is in as the turn read it, and the base whose commit the run's start named for its merge into the branch (`daemon-chain-start.ts#ChainStartSubject.startBringUp`), or null where it named none or the run's first step was read. */
export interface ActGiven {
  alone: Alone;
  released: boolean;
  request: number | null;
  takes: TakenBase | null;
}

/** The steps that write the batch of a work item of a request first, rest on its hold and start its others before their act. */
const BUILDS = new Set<Step["is"]>(["build", "comments", "round", "fix-pass", "gate", "inspection", "cleared"]);

/**
 * What the step a turn read owes. The step `ruling` owes its stage, the
 * orchestrator's ruling on a stage's questions, and reads the accepted
 * inspectors' guard alone. The step `parked` rests `parked` with
 * `chain/says.ts#PARKED_SAYS`. A run for the judgment of the route alone
 * rests `rested` with `chain/says.ts#ROUTE_NOT_OWED_SAYS` at any other step,
 * since a picked branch's own routing, or an edit of it, can leave the
 * records owing another; and a run for the pull request stage alone rests
 * `rested` with `chain/says.ts#PULL_REQUEST_NOT_OWED_SAYS` at any step but
 * `cleared`, not at the end of its route, since a commit after the press can
 * lapse the inspection. Every other step but the rests `reviewed`,
 * `framed` and `unplanned`, which start nothing, reads the accepted
 * inspectors' guard first, whose refusal throws; `cleared` among them, even
 * where it opens no pull request. The step `cleared` of a run whose start
 * named a base to take (`ActGiven.takes`) then owes the merge of that base
 * into the branch, with no start of the request's others, which the turn
 * after the merge reads, and which a conflict hands to the crafter's pass
 * where the chain hands a merge over (`Act`'s `hands`). The step `route` owes the judgment
 * (`judgedAct` decides after it). The steps that build, a build, the pass of
 * the person's line comments, a round, a fix pass, the gate, the inspection
 * and `cleared`, then read whether the batch of a work item of a request is
 * owed, and owe its write where it is; otherwise they read the request's
 * hold, and rest `rested` on it with its sentence and the mark
 * `waits: "request"` where it holds; otherwise the first time in the run
 * that the hold passes for a work item of a request, they owe the start of
 * the request's others before their act. A build then reads the hold of the
 * work it is built after, whose refusal of the plan's block throws, and rests
 * `rested` on it with its sentence, the mark `waits: "prerequisites"` and the
 * issues it waits for where it holds, owing no start of the request's others, which the run's end
 * asks for, and owes the merge of the base where it passes and the head does
 * not hold the work it waited for, with the start of the request's others
 * before it, which a conflict takes back; no other step reads it. Then `cleared` owes the pull
 * request stage and the rest at the end of the route with its sentence or
 * `chain/says.ts#clearedSays`; `reviewed` the rest at the end of the route
 * with `chain/says.ts#reviewedSays`; `framed` and `unplanned` their rests;
 * and each other step its stage, the gate with the module's unchanged guard
 * first.
 */
export async function stepAct(step: Step, given: ActGiven, reads: ActReads): Promise<Act> {
  if (step.is === "parked") return { is: "rests", state: "parked", says: PARKED_SAYS };
  if (given.alone === "route" && step.is !== "route") return { is: "rests", state: "rested", says: ROUTE_NOT_OWED_SAYS };
  if (given.alone === "pull request" && step.is !== "cleared") return { is: "rests", state: "rested", says: PULL_REQUEST_NOT_OWED_SAYS };
  if (step.is !== "reviewed" && step.is !== "framed" && step.is !== "unplanned") await reads.accepted();
  if (step.is === "cleared" && given.takes !== null) return { is: "takes base", base: given.takes, starts: null, hands: true };
  if (step.is === "route") return { is: "judges", step };
  let starts: number | null = null;
  if (BUILDS.has(step.is)) {
    if (reads.batchOwed()) return { is: "writes batch" };
    const waits = reads.batchHeld();
    if (waits !== null) return { is: "rests", state: "rested", says: waits, marks: { waits: "request" } };
    if (!given.released) starts = given.request;
    const after = step.is === "build" ? await reads.builtAfter() : null;
    if (after?.is === "waits") return { is: "rests", state: "rested", says: after.says, marks: { waits: "prerequisites", waitsFor: after.waitsFor } };
    if (after?.is === "takes") return { is: "takes base", base: after.base, starts, hands: false };
  }
  if (step.is === "cleared") return { is: "pull request", step, says: clearedSays(step.round, step.at), starts };
  if (step.is === "reviewed") return { is: "rests", state: "rested", says: reviewedSays(step.round), marks: { atEnd: true } };
  if (step.is === "framed") return { is: "rests", state: "rested", says: framedSays() };
  if (step.is === "unplanned") return { is: "rests", state: "rested", says: unplannedSays() };
  return { is: "runs", step, starts, unchanged: step.is === "gate" };
}

/**
 * What the chain does after the orchestrator's judgment of a route, from the
 * judgment's outcome: it rests `parked` with
 * `chain/judgments.ts#routeJudgedSays` where the judgment's commit wrote the
 * route question of the batch, whether or not the branch holds a build; it
 * rests `rested` with it where the run is for the judgment alone, and where
 * nothing is built and the routing names no framer, since a round or a gate
 * would read records alone; and otherwise the turn ends and the next reads
 * the step the judged rows owe, the frame where the routing names a framer.
 */
export function judgedAct(judged: { route: OrchestratorRoute["route"]; asked: boolean }, built: boolean, planning: Standing["planning"], routeOnly: boolean): Rest | { is: "turns" } {
  if (judged.asked) return { is: "rests", state: "parked", says: routeJudgedSays(judged.route, built, true) };
  if (routeOnly || (!built && planning !== "framer")) return { is: "rests", state: "rested", says: routeJudgedSays(judged.route, built, false) };
  return { is: "turns" };
}

/**
 * What a turn at the step `fix-pass` owes, one act for each turn: the
 * weighing of the round's open `should` findings; the orchestrator's judgment
 * of convergence, with the round the run's `judged` takes where it answers yes; Owlery's decision that the rounds are not
 * converging (`chained`); the settlement; the fold; the reframe for the
 * round's fold the standing holds; the chain's stop where the standing holds
 * no such fold; or the fix pass, with whether a pass on the record already
 * finished, which makes this one the second.
 */
export type FixPassAct = { is: "weighing" } | { is: "judgment"; judged: number } | { is: "chained" } | { is: "settlement" } | { is: "fold" } | { is: "reframe"; fold: Fold } | { is: "stops"; says: string } | { is: "pass"; second: boolean };

/** The run's state the act at the step `fix-pass` reads: the round this run's judgment of convergence was answered yes after, or null, whether the step is the first of a start a person made, and the last round an earlier part of the work item ran, 0 where none did (`chain/part-bounds.ts#RoundBounds`). */
export interface PassRun {
  judged: number | null;
  first: boolean;
  earlier: number;
}

/**
 * What a turn at the step `fix-pass` owes, from `chain/step.ts#gateBefore`'s
 * answer for the daemon's chain, which settles where the rounds do not
 * converge or reach the ceiling, so its gate owes no stop at the ceiling:
 * the weighing, the judgment, `chained`, the settlement, the fold, or the reframe with the
 * round's fold, or the stop with the sentence that no fold of the round
 * stands to reframe for. Where the gate owes nothing it owes the pass, the
 * second on its record where a pass already finished on it
 * (`chain/step.ts#passedBefore`). The run's `judged` answers the judgment
 * only for its own round.
 */
export function fixPassAct(step: Extract<Step, { is: "fix-pass" }>, stages: readonly ChainStage[], ceiling: number, run: PassRun, standing: Pick<Standing, "planning" | "framed" | "folds" | "reframed" | "converged" | "unconverged" | "settlements" | "shoulds" | "weighings" | "atThird">): FixPassAct {
  const gate = gateBefore(step, stages, ceiling, { judged: run.judged === step.round, first: run.first, settles: true, earlier: run.earlier }, standing);
  if (gate === "judgment") return { is: "judgment", judged: step.round };
  if (gate === "weighing" || gate === "chained" || gate === "settlement" || gate === "fold") return { is: gate };
  if (gate === "reframe") {
    // The gate owes the reframe only where the record holds a fold of the round that folded findings.
    const fold = standing.folds.find((each) => each.round === step.round);
    return fold === undefined ? { is: "stops", says: `the record of decisions holds no fold of round ${String(step.round)} to reframe for` } : { is: "reframe", fold };
  }
  return { is: "pass", second: passedBefore(stages, step.round) };
}
