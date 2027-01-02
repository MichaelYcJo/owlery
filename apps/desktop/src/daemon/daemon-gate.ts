// The gate, one subject of the daemon: the gate's stage of a work item's
// chain, which runs one check of its inspector module, the broad gate or
// another, its turn on the machine, its stop at a request, at its time
// limit and at the daemon's close, and what its command printed, kept and
// read. The root (`daemon.ts#Daemon`) builds it once, and passes it by name
// the state it reads that other subjects share and the acts of other
// subjects it calls (`GateUses`). What it alone reads and writes stands
// here, and what it decides from those values stands in `gate-stage.ts`.
import type { WebSocket } from "ws";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { ChainStage, GateRun } from "../shared/protocol-chain";
import type { LedgerEntry } from "../shared/protocol-ledger";
import type { SkeletonName } from "../shared/protocol-skeletons";
import { afterFailure, gateAt, newestFailureOf, rejectedAt } from "./chain/failed-gate";
import { ChainStop, StageStopped, gateNotRunSays, withRunnerUnread } from "./chain/says";
import type { ChainBase } from "./chain/standing";
import type { FailureStanding, Standing } from "./chain/step";
import { withNewestStage, withStageReplaced } from "./chain/store";
import type { ChainStageSubject } from "./daemon-chain-stage";
import { type ChainStartSubject, withoutLive } from "./daemon-chain-start";
import type { MachineSubject } from "./daemon-machine";
import type { PullRequestSubject } from "./daemon-pull-request";
import type { RecordSubject } from "./daemon-record";
import { cutText } from "./daemon-text";
import type { WorkItemsSubject } from "./daemon-work-items";
import { GATE_BRANCH_VARIABLE, GATE_LIMIT_MS, GATE_OUTPUT_CHARS, GATE_OUTPUT_FOLDER, type GateEnd, type GateProcess, outputCut, startGate } from "./gate";
import { type FailedRunText, type KeptFailure, keptRunOf } from "./gate-failure-stages";
import { type GateFolder, gateFolder } from "./gate-folder";
import { removeLeftFolders } from "./gate-folders-left";
import { type EarlierLeftovers, type Leftovers, type ReadProcesses, earlierLeftWords, leftParagraph, withEarlierClause, withLeftClause } from "./gate-leftovers";
import { type Again, GATE_LIMIT_SAYS, gateOutcome } from "./gate-outcome";
import { type GateFailed, type GateStop, gateEnded, gateFailedSays, gateInputUnread, gateRereadOwed, gateRereadRefused, gateRunsSays, gateUnstarted, gateUnstartedStage, gateWaiting, lastFailedWhy, rejectedNoteSays, runnerUnread, stopKept, stopRead } from "./gate-stage";
import { ignoredSays, ranWhere } from "./gate-where";
import { watchMemory } from "./heavy-runs";
import { type IgnoredReads, writingStages } from "./ignored-reads";
import type { Ledger } from "./ledger";
import { endRunLeftovers } from "./leftover-ends";
import { inspectionRowsStop } from "./memo-hold";
import type { Held, RepositoryStore } from "./repositories";
import { gateOwed, recordFailed, recordGate } from "./stage-records";
import type { GivenTurn } from "./turn-socket";
import { writeWholeFile } from "./whole-file";

/** A run of a check that asked for its turn on the machine: its process once the command started, what ends its ask before then, the wait for its time limit, and what stopped it before it ended by itself, once something did, with the second half of the sentence that says so. */
interface RunningGate {
  process: GateProcess | undefined;
  asking: AbortController;
  limit: NodeJS.Timeout | undefined;
  stopped: GateStop | null;
}

/** A run of a check that failed: how, with the sentence of a run owed once more (`gate-stage.ts#GateFailed`), how its command ended and what stopped it, the commit it ran on, what it printed and the notes it left, and the processes it left once its command had ended. */
interface FailedRun extends GateFailed {
  end: GateEnd;
  stop: string | null;
  head: string;
  ran: FailedRunText;
  left: Leftovers;
}

/** How the daemon's chain runs the gate's step beyond the check: the skeleton of the work item's workflow at the head the order was read at, and the number of the round the ceiling of rounds falls on (`chain/part-bounds.ts#roundBounds`). */
export interface GateChain {
  skeleton: SkeletonName;
  ceiling: number;
}

/** The pass on a failure that the gate's step owes in place of a run (`chain/failed-gate.ts#gateAt`): the failure record, and what the run it names left on the machine. */
export interface GatePass {
  failure: FailureStanding;
  ran: FailedRunText;
}

/** The options of the daemon the gate reads, each as `daemon.ts#DaemonOptions` states it. */
export interface GateOptions {
  runDir?: string;
  cores?: number;
  now?: () => number;
  gateLimitMs?: number;
  gateOutputChars?: number;
  gateFolderParent?: string;
  readProcesses?: ReadProcesses;
}

/** The state of the daemon the gate reads and writes that other subjects share, and the acts of other subjects it calls, each by name. */
export interface GateUses {
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** The cost ledger, which holds an entry for each run of a check that ended. */
  ledger: Pick<Ledger, "add" | "addLater">;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** The acts of other subjects the gate calls, by the name the root holds each subject under. */
  machine: Pick<MachineSubject, "turnGiver">;
  pullRequest: Pick<PullRequestSubject, "commandEnvironment" | "mergedMeanwhile">;
  workItems: Pick<WorkItemsSubject, "whyNoRun">;
  chainStart: Pick<ChainStartSubject, "chainSet">;
  record: Pick<RecordSubject, "readRecord" | "flushTimes">;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Where a work item's records are written (`daemon-chain-stage.ts#ChainStageSubject.placeOf`). */
  placeOf: ChainStageSubject["placeOf"];
  /** The turn of a work item's worktree, which a record's commit takes (`daemon-chain-stage.ts#ChainStageSubject.turnOf`). */
  turnOf: ChainStageSubject["turnOf"];
  /** What the reads of the files git ignores came to (`ignored-reads.ts#IgnoredReads`). */
  ignored: Pick<IgnoredReads, "said">;
}

export class GateSubject {
  // The runs of checks that asked for their turn on the machine and have not ended, by their work items' ids: those that wait and those whose command runs. A work item's chain runs one stage at a time, so it holds one at most.
  readonly gates = new Map<number, RunningGate>();
  // What each work item's newest run of a check printed, by the work item's id, where the daemon was given no run folder to keep it in.
  private readonly gateOutputs = new Map<number, string>();
  // What the failed run each work item's failure record names left, by the work item's id, as its file holds it, where the daemon was given no run folder to keep it in.
  private readonly failedRuns = new Map<number, unknown>();

  private readonly store: GateUses["store"];
  private readonly ledger: GateUses["ledger"];
  private readonly isClosed: GateUses["isClosed"];
  private readonly machine: GateUses["machine"];
  private readonly pullRequest: GateUses["pullRequest"];
  private readonly workItems: GateUses["workItems"];
  private readonly chainStart: GateUses["chainStart"];
  private readonly record: GateUses["record"];
  private readonly send: GateUses["send"];
  private readonly placeOf: GateUses["placeOf"];
  private readonly turnOf: GateUses["turnOf"];
  private readonly ignored: GateUses["ignored"];

  constructor(private readonly options: GateOptions, uses: GateUses) {
    this.store = uses.store;
    this.ledger = uses.ledger;
    this.isClosed = uses.isClosed;
    this.machine = uses.machine;
    this.pullRequest = uses.pullRequest;
    this.workItems = uses.workItems;
    this.chainStart = uses.chainStart;
    this.record = uses.record;
    this.send = uses.send;
    this.placeOf = uses.placeOf;
    this.turnOf = uses.turnOf;
    this.ignored = uses.ignored;
  }

  /** Whether the daemon closed (`GateUses.isClosed`). */
  private get closed(): boolean {
    return this.isClosed();
  }

  /** Stops the run of a check of a work item at a client's request, its `stopGate`, and answers it. */
  stopAtRequest(socket: WebSocket, message: Extract<ClientMessage, { type: "stopGate" }>): void {
    const { workItemId } = message as { workItemId: unknown };
    if (typeof workItemId !== "number" || !this.gates.has(workItemId)) {
      this.send(socket, { type: "error", requestId: message.requestId, message: `No broad gate of work item ${String(workItemId)} is running.` });
      return;
    }
    // The answer first, so the client that asked knows its request was carried out when the inbox carries the stopped chain.
    this.send(socket, { type: "done", requestId: message.requestId });
    void this.stopGate(workItemId, "request", "the command was stopped at a request before it ended");
  }

  /** Sends a client what is kept of a work item's newest run of a check, at its `readGateOutput`. */
  readGateOutput(socket: WebSocket, message: Extract<ClientMessage, { type: "readGateOutput" }>): void {
    const held = this.store.workItem(message.workItemId);
    if (!held) {
      this.send(socket, { type: "error", requestId: message.requestId, message: `no work item ${String(message.workItemId)}` });
      return;
    }
    const text = this.gateOutput(held.item.id);
    if (text === null) {
      this.send(socket, { type: "error", requestId: message.requestId, message: `Owlery keeps no output of a broad gate of work item ${String(held.item.id)}.` });
      return;
    }
    this.send(socket, { type: "gateOutput", requestId: message.requestId, workItemId: held.item.id, text, cut: outputCut(text, this.options.gateOutputChars ?? GATE_OUTPUT_CHARS) });
  }

  /**
   * Runs the check `check` of the work item's inspector module, which the
   * gate's step of its chain owes (`chain/step.ts#checkOwed`), so the broad
   * gate only where the work item's base names no check in `Test runner` that
   * runs it: the command
   * its key of the records root's `config.json` holds in the worktree, the
   * `Broad gate` key for the broad gate and its entry of `Heavy commands`
   * for another check (`gate-checks.ts#checkCommandOf`), handed whole to
   * `/bin/sh -c` there with no terminal (`gate.ts#startGate`), listed with
   * the chain as its newest stage. It is no session, so it starts through no
   * adapter and answers no permission request. Each sentence of the chain
   * the run sets names the check (`chain/says.ts#gateName`): the broad gate
   * by the words a chain has always given it.
   *
   * Before the command starts, the worktree's head is the one the order was
   * read at and the worktree holds no change outside the work item's
   * directory, so the command the daemon then reads is the one the head
   * commit holds and the tree it runs on is that commit's. Where one of
   * those does not hold, where the key of any check of the module holds no
   * command and where the work item records no base commit, nothing starts
   * and the chain stops with a sentence that says so.
   *
   * The gate then asks for its turn on the machine (`machine-turns.ts`), in
   * the place of a broad gate under the check's `config` name, and its
   * command starts once the turn is
   * given. Where the turn does not come at once, the gate is listed with the
   * chain as its newest stage, one that waits (`GateRun.waits`), the chain's
   * sentence says so, and once the turn comes the head and the tree are read
   * as above again, so the command still runs on the commit the order was
   * read at. A stop that arrives before the command starts ends the ask,
   * starts no command and enters no run in the ledger, and the stage fails.
   * The turn ends once the command's process has exited, and the run's line
   * is kept in the runs' file (`heavy-runs.ts`), with the peak memory of
   * the command's process and its descendants.
   *
   * A run whose command exited with a code other than 0, or was ended by a
   * signal the daemon did not send, while the machine was over its load
   * (`machine-turns.ts#overLoad`: another heavy command held a turn during
   * any part of it, or the load the daemon read at its start was above the
   * cores) runs once more, as a stage of its own. That second run asks to
   * run alone, so it waits until no other heavy command runs and starts then,
   * whatever the load, and the chain's sentence says so while it waits and
   * while it runs (`chain/says.ts#gateAgainSays`). Where it passes, its record
   * carries the sentence of the earlier run above its run block
   * (`chain/says.ts#earlierRunSays`), with the paragraph of the processes the
   * earlier run left directly below it; where it fails, whatever the load, it is
   * the run read last, and a sentence of the chain's stop names both runs
   * (`chain/says.ts#twiceFailedWhy`). Each of those sentences names, inside
   * it, the processes earlier runs left that the reading at the first run's
   * end found (`gate-leftovers.ts#earlierLeftoversOf`, `#earlierLeftWords`).
   * Before the second run asks for its turn, the daemon ends those that are
   * shown to come from a run that has ended
   * (`leftover-ends.ts#EndedReading.endEarlier`), and the sentences say which
   * it ended. Where it signalled one, the first run's stage says so in its
   * failure too (`gate-leftovers.ts#withEarlierClause`).
   *
   * Only the exit of the daemon's own process counts. Where the command
   * exits with 0, and the head and the tree then stand as they stood, the
   * daemon appends one run block, `run: <head> against <base commit>`, with
   * a line `check: <name>` where the check is not the broad gate, to
   * `trail/gate.md` as the head holds the file (`inspection-records.ts#gateText`)
   * and commits it. Each run is given a folder of its own outside the
   * worktree, made before it asks for its turn (`gate-folder.ts#gateFolder`):
   * the command is handed its file `notes.md` in `OWLERY_GATE_NOTES` and its
   * folder `tmp` in `TMPDIR`, beside the work item's branch in
   * `OWLERY_GATE_BRANCH` (`gate.ts#GATE_BRANCH_VARIABLE`). The text a passing run left in the notes file
   * stands above its run block; a text the record's reader refuses fails the
   * stage with the reader's sentence. A folder that cannot be made fails the
   * stage before the run asks for its turn. Once the command has ended, and
   * before the folder is removed, the daemon reads the machine's processes
   * and lists each the run left, one still in the group the command's shell
   * led or one whose arguments name the run's folder, ends each that is shown
   * to come from the run, and leaves every other running
   * (`leftover-ends.ts#endRunLeftovers`): a passing run's record names them,
   * with what became of each, in a paragraph above its run block,
   * below its notes, and a failed run's failure names them so in a clause
   * (`gate-leftovers.ts#leftParagraph`, `gate-leftovers.ts#withLeftClause`).
   * Every passing run's record says directly above its run block that the
   * check ran in the work item's worktree, and the failure of a command that
   * failed there says so right behind how it ended (`gate-where.ts`).
   * A run the daemon's close ended lists nothing. The run is held as running
   * while the processes are read and ended, those of earlier runs before a
   * second run among them, so a stop or the daemon's close that comes then
   * commits nothing and runs nothing once more: a stop lets the ending finish
   * and fails the stage (`gate-stage.ts#stopRead`), and a close sends no
   * further signal and ends the chain as a close does below, the stage stored
   * as working. Where the daemon had signalled one of them by then, it logs
   * what became of each, as it does where it closes later, before the record
   * of a passed run is committed. The folder is removed
   * with all it holds once the run ends, whatever ended it, before the stage
   * gives its result; a run the daemon's close ended removes it after its
   * command has ended, and the close does not wait for that removal, so a
   * daemon that exits first leaves what the removal had not reached. Each
   * making of a folder begins the removal of the folders earlier runs left in
   * the same place, which nothing waits for and which logs each folder it
   * removed (`gate-folders-left.ts#removeLeftFolders`), and so does the
   * daemon's start, which takes such a folder of a daemon that exited first. Every
   * other end fails the run's stage and commits no run block: an exit with another code, a signal, the time limit, a
   * `stopGate`, an end of the work item's sessions, a head that moved, and a
   * change the command left outside the work item's directory. What an earlier run of
   * the work item printed is removed before the command starts, and what
   * this one printed is kept once it has ended, whichever of those ends it
   * was. The run has one entry in the ledger, with no usage. A daemon that
   * closed meanwhile has ended the command: it enters the run as stopped by
   * the daemon, keeps nothing the command printed and stores nothing of the
   * chain, so the stage stays stored as working with no output.
   *
   * Where the run read last failed, the daemon's chain decides from values
   * what follows (`chain/failed-gate.ts#afterFailure`, `chain`): where the
   * chain hands the failure to a crafter's pass, it commits the next failure
   * record (`stage-records.ts#recordFailed`), keeps what the run printed and
   * the notes it left tied to that record, and gives no stop, so the chain's
   * next turn owes the pass; where the run stood in for the lost output of an
   * open record that holds, it keeps them tied to that record, commits
   * nothing, and gives that record with that run, the pass the chain's run
   * then runs; and otherwise the stage throws a `StageStopped` with the
   * chain's sentence (`gate-stage.ts#gateFailedSays`), the one it stopped
   * with before failure records stood where no failure is handed over, and
   * otherwise with what stops the hand-over: a repeat of the cases the last
   * pass named, a failure the last pass rejected, an open record that no
   * longer holds, or the ceiling of rounds. A failure record that is not
   * committed stops the chain with why. Before any run, where the newest
   * failure record of the check is open, holds and is newer than every
   * passed run, and the daemon keeps what its run left
   * (`chain/failed-gate.ts#gateAt`), no command runs and the stage gives that
   * record with that text, the pass the chain's run then runs in place of the
   * check (`daemon-chain-run.ts#ChainRunSubject.runFailurePass`). Where a run
   * is owed and the memo the head holds has an open row the inspection cannot
   * clear, no command runs, no stage is listed, and the chain stops with the
   * sentence that names the row (`memo-hold.ts#inspectionRowsStop`). What a
   * failed run left is kept until the next run of a check of the work item
   * starts, with what the newest run printed, in a file of the run folder,
   * so a daemon started again owes the same pass. Where that file was not
   * written or does not read, the next turn runs the check once in its place
   * and hands that run to the pass, and the daemon holds no copy in memory
   * while the work item waits. A passed run of a
   * check whose newest failure record was closed `rejected` and still holds
   * carries the note of that record above its block
   * (`chain/failed-gate.ts#rejectedAt`, `gate-stage.ts#rejectedNoteSays`).
   */
  async runGate(held: Held, directory: string, standing: Standing, round: number, base: ChainBase, check: string, chain: GateChain): Promise<GatePass | null> {
    const { item } = held;
    const newest = newestFailureOf(standing.failures, check);
    const kept = newest === undefined ? null : this.keptFailure(item.id, newest);
    const at = gateAt(check, standing, { settles: true, skeleton: chain.skeleton, kept: kept !== null });
    if (at.is === "pass" && kept !== null) return { failure: at.failure, ran: kept };
    // The pass above comes first: its crafter mends the memo at no cost to the person.
    const stops = await inspectionRowsStop({ worktree: item.worktree, directory, head: standing.head });
    if (stops !== null) throw new ChainStop(stops);
    const rejected = rejectedAt(check, standing);
    const note = rejected === undefined ? null : rejectedNoteSays(rejected);
    const first = await this.gateRun(held, directory, standing, round, base, check, null, note);
    if (first === null) return null;
    let second: FailedRun | null = null;
    if (first.again !== null) {
      second = await this.gateRun(held, directory, standing, round, base, check, { again: first.again, paragraph: leftParagraph(first.left, "earlier") }, note);
      if (second === null) return null;
    }
    const last = second ?? first;
    const failed = lastFailedWhy(first, second);
    const after = afterFailure({ check, end: last.end, stop: last.stop, texts: [last.ran.output, last.ran.notes ?? ""] }, standing, { settles: true, skeleton: chain.skeleton, round, ceiling: chain.ceiling });
    if (after.is === "stops") throw new StageStopped(gateFailedSays(check, failed, after.why));
    if (after.is === "pass") {
      // The run committed nothing, so the standing still holds the record, and the pass is handed the run in hand: a kept file that cannot be written or read costs this one run and no other.
      this.keepFailedRun(item.id, { number: after.failure.number, check, head: after.failure.head, ran: last.ran });
      return { failure: after.failure, ran: last.ran };
    }
    const failure = { number: after.failure, check, head: last.head, exit: last.end.exitCode ?? 0 };
    // What the run left is kept before its record is committed, so a daemon that closes once the commit landed still owes the pass and no run.
    this.keepFailedRun(item.id, { ...failure, ran: last.ran });
    try {
      await recordFailed(this.placeOf(item, directory), failure, this.turnOf(item));
    } catch (error) {
      if (this.closed) throw error;
      throw new StageStopped(gateFailedSays(check, `${failed}, and its failure record was not committed: ${error instanceof Error ? error.message : String(error)}`, { is: "as before" }));
    }
    return null;
  }

  /**
   * One run of the check, as `runGate` states it, listed as a stage of
   * its own with an entry of its own in the ledger and a line of its own in
   * the runs' file. It gives null where the run passed and was recorded, and
   * otherwise why it failed, with the sentence of the earlier run where it is
   * a first run whose command ended with a code or a signal while the machine
   * was over its load, so it runs once more, with how the command ended,
   * what stopped it, the commit it ran on, what it printed and the notes it
   * left, and the processes it left once its command had ended. A second run,
   * given what the first handed it with the paragraph of what the earlier run
   * left (`earlier`), asks to run alone, its chain's sentences name what
   * earlier runs left, and its record carries the earlier run's sentence and
   * that paragraph. A passed run's record carries `note` above it where one is
   * given. Before anything else a second run has the work item's pull request
   * read again, since the first was a stage of the same turn, and a run lists no
   * stage and throws a `ChainStop` where the stored pull request merged
   * (`merged-meanwhile.ts#MergedMeanwhile`).
   */
  private async gateRun(held: Held, directory: string, standing: Standing, round: number, base: ChainBase, check: string, earlier: { again: Again; paragraph: string | null } | null, note: string | null): Promise<FailedRun | null> {
    const { item, repository } = held;
    const { worktree } = item;
    await this.pullRequest.mergedMeanwhile.atTurn(item.id, "stage");
    this.pullRequest.mergedMeanwhile.stopsMerged(item.id);
    const now = this.options.now ?? Date.now;
    const place = this.placeOf(item, directory);
    // The sentence of why the declaration of the check's input was not read, beside each of the chain's sentences of the run.
    const unread = gateInputUnread(standing, check);
    // The sentence of why the base's `Test runner` did not read, which stands after those.
    const runner = runnerUnread(standing, check);
    let owed: Awaited<ReturnType<typeof gateOwed>>;
    try {
      owed = await gateOwed(place, standing, base, check);
    } catch (error) {
      throw new StageStopped(gateNotRunSays(error instanceof Error ? error.message : String(error), check));
    }
    const env = await this.pullRequest.commandEnvironment();
    // Before the command starts, since a read an earlier daemon left standing is compared here, and what the command writes is no stage's.
    const ignoredCame = ignoredSays(await this.ignored.said({ id: item.id, createdAt: item.createdAt, worktree }, writingStages(this.store.workItem(item.id)?.item.chain?.stages ?? [])), worktree);
    // Nothing starts in a daemon that closed or in a work item that was archived, is being deleted, lost its folder or is in a repository being removed while the shell was asked.
    if (this.closed) throw new ChainStop("the daemon closed");
    const gone = this.workItems.whyNoRun(item.id);
    if (gone !== null) throw new ChainStop(gone);
    const before = this.store.workItem(item.id)?.item.chain;
    if (!before) throw new ChainStop("the daemon no longer keeps the work item");
    // The gate is held from its ask on, so a stop that arrives while it waits for its turn finds it and ends the ask.
    const gate: RunningGate = { process: undefined, asking: new AbortController(), limit: undefined, stopped: null };
    this.gates.set(item.id, gate);
    let turn: GivenTurn | null = null;
    let folder: GateFolder | undefined;
    try {
      try {
        folder = gateFolder(this.options.gateFolderParent);
      } catch (error) {
        throw new StageStopped(gateNotRunSays(error instanceof Error ? error.message : String(error), check));
      }
      void removeLeftFolders(this.options.gateFolderParent);
      // A check takes its turn under its `config` name in the place of a broad gate, so a check of another work item that runs the same command waits for it.
      const asked = this.machine.turnGiver().ask({ folder: worktree, name: owed.check.command.config, place: "gate", alone: earlier !== null, gone: gate.asking.signal });
      const waiting = gateWaiting(asked.waits, { round, command: owed.command, check, startedAt: now(), earlierLeft: earlier?.again.left ?? null, unread });
      const listed = waiting?.stage;
      if (waiting !== null) this.chainStart.chainSet(item.id, { ...before, says: withRunnerUnread(waiting.says, runner), stages: withNewestStage(before.stages, waiting.stage) });
      /** Fails the stage that waited, which no command ran for, with why. */
      const unstarted = (failure: string): void => {
        const chain = this.store.workItem(item.id)?.item.chain;
        if (chain && listed !== undefined) this.chainStart.chainSet(item.id, { ...chain, stages: withStageReplaced(chain.stages, listed, gateUnstartedStage(listed, failure, now(), owed.command, check)) });
      };
      // Read through a call, since a stop sets it while the gate waits.
      const stopped = (): boolean => gate.stopped !== null;
      turn = await asked.turn;
      if (gateRereadOwed(listed !== undefined, turn !== null, stopped())) {
        try {
          owed = await gateOwed(place, standing, base, check);
        } catch (error) {
          const refused = gateRereadRefused(error instanceof Error ? error.message : String(error), check);
          if (this.closed) throw new ChainStop("the daemon closed");
          unstarted(refused.failure);
          throw new StageStopped(refused.says);
        }
      }
      if (this.closed) throw new ChainStop("the daemon closed");
      const ended = gateUnstarted(turn, stopped(), check);
      if (!("turn" in ended)) {
        unstarted(ended.failure);
        throw new StageStopped(ended.says);
      }
      const given = ended.turn;
      const { command } = owed;
      const listing = this.store.workItem(item.id)?.item.chain;
      if (!listing) throw new ChainStop("the daemon no longer keeps the work item");
      this.dropGateOutput(item.id);
      const startedAt = now();
      const started = startGate({ command, cwd: worktree, env: { ...env, ...folder.variables, ...(item.branch === null ? {} : { [GATE_BRANCH_VARIABLE]: item.branch }) }, outputChars: this.options.gateOutputChars });
      const memory = watchMemory(started.pid);
      gate.process = started;
      gate.limit = setTimeout(() => void this.stopGate(item.id, "limit", GATE_LIMIT_SAYS), this.options.gateLimitMs ?? GATE_LIMIT_MS);
      const run: GateRun = { command: cutText(command), check, exitCode: null, output: false };
      // The stage holds the id of the shell that leads the command's process group, which the next daemon reads where this one ends before the command does (`daemon-chain-start.ts#ChainStartSubject.resumeCut`).
      const working: ChainStage = { kind: "gate", round, state: "working", failure: null, startedAt, endedAt: null, headlessId: null, refusals: 0, gate: run, ...(started.pid === undefined ? {} : { pid: started.pid }) };
      // The stage that waited becomes the one that runs, and a gate whose turn came at once is listed as it starts.
      this.chainStart.chainSet(item.id, { ...listing, says: withRunnerUnread(gateRunsSays(check, earlier?.again.left ?? null, unread), runner), stages: listed === undefined ? withNewestStage(listing.stages, working) : withStageReplaced(listing.stages, listed, working) });
      // The command's process has exited before anything else of the chain happens in the worktree.
      const end = await started.ended;
      const ran = this.machine.turnGiver().ran(asked, given, { exitCode: end.exitCode, peakMemory: memory.stop() });
      clearTimeout(gate.limit);
      const endedAt = now();
      /** Enters the run in the ledger. A daemon that closed since the command started reads the ledger again right before the append (`ledger.ts#Ledger.addLater`), since the next daemon may have entered the run meanwhile. One that has not closed is the only writer. */
      const enter = async (state: LedgerEntry["state"], stopped: LedgerEntry["stopped"]): Promise<void> => {
        const entry: LedgerEntry = { workItemId: item.id, repo: repository.folder, branch: item.branch, stage: { role: null, stage: "gate" }, chain: { kind: "gate", round }, startedAt, endedAt, state, stopped, usage: null, account: null, model: null, head: owed.head, session: null, given: null };
        if (this.closed) await this.ledger.addLater(item.id, Promise.resolve(entry));
        else this.ledger.add(entry);
      };
      if (this.closed) {
        await enter("failed", "daemon");
        throw new ChainStop("the daemon closed");
      }
      const stoppedAtEnd = gate.stopped;
      // What the command left still running is read, and ended where it is shown to come from the run, before the run's folder is removed; a command that did not start left nothing. The gate is held until what earlier runs left is ended too, so a stop or the daemon's close then finds it, and a daemon that closed sends no further signal.
      let signalled = false;
      const signal = (pid: number, name: NodeJS.Signals | 0): void => {
        process.kill(pid, name);
        if (name !== 0) signalled = true;
      };
      const reading = await endRunLeftovers({ group: end.error === null ? started.pid : undefined, folder: folder.folder }, { read: this.options.readProcesses, signal, stopped: () => this.closed });
      const stopNow = (): string | null => stopRead(stoppedAtEnd, gate.stopped);
      let earlierEnded: EarlierLeftovers = { left: [] };
      const earlierLeft = async (): Promise<string> => earlierLeftWords((earlierEnded = await reading.endEarlier()));
      // A first run that ended with a code or a signal while the machine was over its load runs once more, named by the outcome's `again`, with what earlier runs left in the same reading, which is ended first where it may be.
      const outcome = await gateOutcome({ end, stop: stopNow, first: earlier === null, over: ran.over, commit: owed.head, load: given.load, cores: this.options.cores ?? null, beside: ran.beside, earlierLeft });
      this.gates.delete(item.id);
      /** Logs what the run left and what became of it, and of what earlier runs left, where Owlery sent one of them a signal: a daemon that closed stores nothing of the chain, so its log is what names each process it ended. */
      const logEnded = (): void => {
        if (signalled) console.error(withEarlierClause(withLeftClause(`the daemon closed before the run of the check ${check} of work item ${String(item.id)} was recorded`, reading.left), earlierEnded));
      };
      if (this.closed) {
        logEnded();
        await enter("failed", "daemon");
        throw new ChainStop("the daemon closed");
      }
      const { left } = reading;
      const stop = stopNow();
      const output = this.keepGateOutput(item.id, end.output);
      const { again } = outcome;
      let { failure } = outcome;
      if (failure === null) {
        try {
          await recordGate(place, { head: owed.head, base: owed.base, check, note, earlier: earlier?.again.says ?? null, earlierLeft: earlier?.paragraph ?? null, notes: folder.notes(), left: leftParagraph(left, "below"), where: ranWhere(ignoredCame) }, this.turnOf(item));
        } catch (error) {
          if (this.closed) {
            logEnded();
            throw error;
          }
          failure = (error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "");
        }
      }
      // The decision the run's record can hold (`stage-records.ts#recordGate`) is read here, so the lists sent with the stage's end carry it, and the chain's end never comes before it.
      if (failure === null && !this.closed) {
        this.record.readRecord(held);
        this.record.flushTimes();
      }
      // A run that failed names what it left in its failure, which its stage, the chain's sentence of a stop and the sentence of two failed runs (`bare`) carry.
      const bare = failure === null ? null : withLeftClause(failure, left);
      // The stage also says where the command ran, right behind how it ended, and keeps what Owlery ended of earlier runs', which the sentence of two failed runs names by itself and a chain stopped before its second run names nowhere else.
      const { where } = outcome;
      const kept = failure === null ? null : withEarlierClause(withLeftClause(`${failure}${where}`, left), earlierEnded);
      const done = gateEnded(withoutLive(working), run, kept, endedAt, end.exitCode, output, gate.stopped);
      // The daemon may have closed while the run's record was committed.
      await enter(done.state, done.stopped);
      const chain = this.store.workItem(item.id)?.item.chain;
      if (chain) this.chainStart.chainSet(item.id, { ...chain, stages: withStageReplaced(chain.stages, working, done.stage) });
      if (bare === null || kept === null) return null;
      const chars = this.options.gateOutputChars ?? GATE_OUTPUT_CHARS;
      return { failure: kept, bare, where, again, end, stop, head: owed.head, ran: { output: end.output, cut: outputCut(end.output, chars), notes: folder.notes(), ignored: ignoredCame }, left };
    } finally {
      turn?.end();
      if (this.gates.get(item.id) === gate) this.gates.delete(item.id);
      await folder?.remove();
    }
  }

  /**
   * Ends the command of the check that runs for a work item: it
   * signals the command's process group and kills it where the command has
   * not exited after the wait (`gate.ts#startGate`). The gate's stage then
   * fails with `why`, the first one given where two stops arrive, and its
   * entry of the ledger says what stopped it. A gate whose command has not
   * started yet, as one that waits for its turn on the machine, has its ask
   * ended, and its stage fails with `GATE_STOPPED_BEFORE_START`. It gives
   * the promise of the command's end, at once where no command started, and
   * nothing where no gate of the work item asked for its turn.
   */
  stopGate(workItemId: number, by: "limit" | "request" | "daemon", why: string): Promise<void> | undefined {
    const gate = this.gates.get(workItemId);
    if (gate === undefined) return undefined;
    gate.stopped = stopKept(gate.stopped, { by, why });
    if (gate.process === undefined) {
      gate.asking.abort();
      return Promise.resolve();
    }
    return gate.process.stop();
  }

  /** The file of the run folder that holds what a work item's newest run of a check printed, or nothing for a daemon given no run folder. */
  private gateOutputFile(workItemId: number): string | undefined {
    return this.options.runDir === undefined ? undefined : join(this.options.runDir, GATE_OUTPUT_FOLDER, `${String(workItemId)}.txt`);
  }

  /**
   * Keeps what a work item's run of a check printed, and gives whether a text
   * is kept: in its file of the run folder, readable by the user alone and
   * written whole, so a reader after the daemon's end finds it, and in
   * memory for a daemon given no run folder. A command that printed nothing
   * leaves nothing kept. A write that fails is logged, and nothing is kept.
   */
  private keepGateOutput(workItemId: number, text: string): boolean {
    if (text === "") return false;
    const file = this.gateOutputFile(workItemId);
    if (file === undefined) {
      this.gateOutputs.set(workItemId, text);
      return true;
    }
    try {
      mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
      writeWholeFile(file, text);
      return true;
    } catch (error) {
      console.error(`the output of the gate of work item ${String(workItemId)} was not written: ${error instanceof Error ? error.message : String(error)}`);
      return false;
    }
  }

  /** Removes what is kept of a work item's run of a check, and what the failed run its failure record names left (`dropFailedRun`): before its next run starts, and where the work item leaves the lists or its id is given to a new one. */
  dropGateOutput(workItemId: number): void {
    this.dropFailedRun(workItemId);
    this.gateOutputs.delete(workItemId);
    const file = this.gateOutputFile(workItemId);
    if (file === undefined) return;
    try {
      rmSync(file, { force: true });
    } catch (error) {
      console.error(`the output of the gate of work item ${String(workItemId)} was not removed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /** The file of the run folder that holds what the failed run a work item's failure record names left, or nothing for a daemon given no run folder. */
  private failedRunFile(workItemId: number): string | undefined {
    return this.options.runDir === undefined ? undefined : join(this.options.runDir, GATE_OUTPUT_FOLDER, `${String(workItemId)}-failure.json`);
  }

  /** Keeps what a failed run left, tied to the failure record that names it, in place of any kept before: in its file of the run folder, readable by the user alone and written whole, and in memory for a daemon given no run folder. A write that fails is logged, and the pass on the record is then handed a run of the check in its place (`runGate`). */
  private keepFailedRun(workItemId: number, kept: KeptFailure): void {
    const file = this.failedRunFile(workItemId);
    const held = { number: kept.number, check: kept.check, head: kept.head, ...kept.ran };
    if (file === undefined) {
      this.failedRuns.set(workItemId, held);
      return;
    }
    try {
      mkdirSync(dirname(file), { recursive: true, mode: 0o700 });
      writeWholeFile(file, JSON.stringify(held));
    } catch (error) {
      console.error(`what the failed run of work item ${String(workItemId)} printed was not written: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /** Removes what a failed run of a work item left. */
  private dropFailedRun(workItemId: number): void {
    this.failedRuns.delete(workItemId);
    const file = this.failedRunFile(workItemId);
    if (file === undefined) return;
    try {
      rmSync(file, { force: true });
    } catch (error) {
      console.error(`what the failed run of work item ${String(workItemId)} printed was not removed: ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  /** What the failed run the failure record `failure` names left, where the daemon keeps it tied to that record (`gate-failure-stages.ts#keptRunOf`): in its file, which a daemon started again reads, or in memory for a daemon given no run folder; or null where it keeps none, keeps another record's, or its file does not read. */
  private keptFailure(workItemId: number, failure: Pick<FailureStanding, "number" | "check" | "head">): FailedRunText | null {
    const file = this.failedRunFile(workItemId);
    if (file === undefined) return keptRunOf(this.failedRuns.get(workItemId), failure);
    try {
      return keptRunOf(JSON.parse(readFileSync(file, "utf8")), failure);
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.error(`what the failed run of work item ${String(workItemId)} printed was not read: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }

  /** What is kept of a work item's newest run of a check, or null where nothing is. */
  private gateOutput(workItemId: number): string | null {
    const file = this.gateOutputFile(workItemId);
    if (file === undefined) return this.gateOutputs.get(workItemId) ?? null;
    try {
      return readFileSync(file, "utf8");
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== "ENOENT") console.error(`the output of the gate of work item ${String(workItemId)} was not read: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }
}
