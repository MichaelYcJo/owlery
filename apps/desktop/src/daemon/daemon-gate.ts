// The gate, one subject of the daemon: the gate's stage of a work item's
// chain, which runs one check of its inspector module, the broad gate or
// another, its turn on the machine, its stop at a request, at its time
// limit and at the daemon's close, and what its command printed, kept and
// read. The root (`daemon.ts#Daemon`) builds it once, and passes it by name
// the state it reads that other subjects share and the acts of other
// subjects it calls (`GateUses`). What it alone reads and writes stands
// here.
import type { WebSocket } from "ws";
import { mkdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { ChainStage, GateRun } from "../shared/protocol-chain";
import type { LedgerEntry } from "../shared/protocol-ledger";
import { ChainStop, GATE_STOPPED_BEFORE_START, StageStopped, gateAgainSays, gateNotRunSays, gateRunningSays, gateStoppedSays, gateWaitsSays, twiceFailedWhy, withGateInput } from "./chain/says";
import type { ChainBase } from "./chain/standing";
import type { Standing } from "./chain/step";
import { CHAIN_STAGES_KEPT } from "./chain/store";
import type { ChainStageSubject } from "./daemon-chain-stage";
import { type ChainStartSubject, withoutPid } from "./daemon-chain-start";
import type { MachineSubject } from "./daemon-machine";
import type { PullRequestSubject } from "./daemon-pull-request";
import { cutText } from "./daemon-text";
import type { WorkItemsSubject } from "./daemon-work-items";
import { GATE_LIMIT_MS, GATE_NOTES_VARIABLE, GATE_OUTPUT_CHARS, GATE_OUTPUT_FOLDER, type GateNotes, type GateProcess, gateNotes, outputCut, startGate } from "./gate";
import { GATE_LIMIT_SAYS, gateOutcome } from "./gate-outcome";
import { watchMemory } from "./heavy-runs";
import type { Ledger } from "./ledger";
import type { Held, RepositoryStore } from "./repositories";
import { gateOwed, recordGate } from "./stage-records";
import { BROAD_GATE_CHECK } from "./workflow";
import type { GivenTurn } from "./turn-socket";
import { writeWholeFile } from "./whole-file";

/** A run of a check that asked for its turn on the machine: its process once the command started, what ends its ask before then, the wait for its time limit, and what stopped it before it ended by itself, once something did, with the second half of the sentence that says so. */
interface RunningGate {
  process: GateProcess | undefined;
  asking: AbortController;
  limit: NodeJS.Timeout | undefined;
  stopped: { by: "limit" | "request" | "daemon"; why: string } | null;
}

/** The options of the daemon the gate reads, each as `daemon.ts#DaemonOptions` states it. */
export interface GateOptions {
  runDir?: string;
  cores?: number;
  now?: () => number;
  gateLimitMs?: number;
  gateOutputChars?: number;
}

/** The state of the daemon the gate reads and writes that other subjects share, and the acts of other subjects it calls, each by name. */
export interface GateUses {
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** The cost ledger, which holds an entry for each run of a check that ended. */
  ledger: Pick<Ledger, "add">;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** The acts of other subjects the gate calls, by the name the root holds each subject under. */
  machine: Pick<MachineSubject, "turnGiver">;
  pullRequest: Pick<PullRequestSubject, "commandEnvironment">;
  workItems: Pick<WorkItemsSubject, "whyNoRun">;
  chainStart: Pick<ChainStartSubject, "chainSet">;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Where a work item's records are written (`daemon-chain-stage.ts#ChainStageSubject.placeOf`). */
  placeOf: ChainStageSubject["placeOf"];
  /** The turn of a work item's worktree, which a record's commit takes (`daemon-chain-stage.ts#ChainStageSubject.turnOf`). */
  turnOf: ChainStageSubject["turnOf"];
}

export class GateSubject {
  // The runs of checks that asked for their turn on the machine and have not ended, by their work items' ids: those that wait and those whose command runs. A work item's chain runs one stage at a time, so it holds one at most.
  readonly gates = new Map<number, RunningGate>();
  // What each work item's newest run of a check printed, by the work item's id, where the daemon was given no run folder to keep it in.
  private readonly gateOutputs = new Map<number, string>();

  private readonly store: GateUses["store"];
  private readonly ledger: GateUses["ledger"];
  private readonly isClosed: GateUses["isClosed"];
  private readonly machine: GateUses["machine"];
  private readonly pullRequest: GateUses["pullRequest"];
  private readonly workItems: GateUses["workItems"];
  private readonly chainStart: GateUses["chainStart"];
  private readonly send: GateUses["send"];
  private readonly placeOf: GateUses["placeOf"];
  private readonly turnOf: GateUses["turnOf"];

  constructor(private readonly options: GateOptions, uses: GateUses) {
    this.store = uses.store;
    this.ledger = uses.ledger;
    this.isClosed = uses.isClosed;
    this.machine = uses.machine;
    this.pullRequest = uses.pullRequest;
    this.workItems = uses.workItems;
    this.chainStart = uses.chainStart;
    this.send = uses.send;
    this.placeOf = uses.placeOf;
    this.turnOf = uses.turnOf;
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
   * gate's step of its chain owes (`chain/step.ts#checkOwed`): the command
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
   * run alone, so it waits until no other heavy command runs and, for
   * `CALM_WAIT_MS` at most, until the load is at the cores or under, and the
   * chain's sentence says so while it waits. Where it passes, its record
   * carries the sentence of the earlier run above its run block
   * (`chain/says.ts#earlierRunSays`); where it fails, whatever the load, the
   * chain's sentence names both runs (`chain/says.ts#twiceFailedWhy`).
   *
   * Only the exit of the daemon's own process counts. Where the command
   * exits with 0, and the head and the tree then stand as they stood, the
   * daemon appends one run block, `run: <head> against <base commit>`, with
   * a line `check: <name>` where the check is not the broad gate, to
   * `trail/gate.md` as the head holds the file (`inspection-records.ts#gateText`)
   * and commits it. Each run hands the command, in `OWLERY_GATE_NOTES`, a
   * file made for that run outside the worktree (`gate.ts#gateNotes`), and the
   * text a passing run left there stands directly above its run block; a
   * text the record's reader refuses fails the stage with the reader's
   * sentence, and the file and its folder are removed once the run ends,
   * whatever ended it. Every other end fails the stage and commits nothing: an
   * exit with another code, a signal, the time limit, a `stopGate`, an end
   * of the work item's sessions, a head that moved, and a change the
   * command left outside the work item's directory. What an earlier run of
   * the work item printed is removed before the command starts, and what
   * this one printed is kept once it has ended, whichever of those ends it
   * was. The run has one entry in the ledger, with no usage. A failed stage
   * throws a `StageStopped` with the chain's sentence. A daemon that closed
   * meanwhile has ended the command: it enters the run as stopped by the
   * daemon, keeps nothing the command printed and stores nothing of the
   * chain, so the stage stays stored as working with no output.
   */
  async runGate(held: Held, directory: string, standing: Standing, round: number, base: ChainBase, check: string): Promise<void> {
    const first = await this.gateRun(held, directory, standing, round, base, check, null);
    if (first === null) return;
    if (first.again === null) throw new StageStopped(gateStoppedSays(check, first.failure));
    const second = await this.gateRun(held, directory, standing, round, base, check, first.again);
    if (second !== null) throw new StageStopped(gateStoppedSays(check, twiceFailedWhy(first.failure, second.failure)));
  }

  /**
   * One run of the check, as `runGate` states it, listed as a stage of
   * its own with an entry of its own in the ledger and a line of its own in
   * the runs' file. It gives null where the run passed and was recorded, and
   * otherwise why it failed, with the sentence of the earlier run where it is
   * a first run whose command ended with a code or a signal while the machine
   * was over its load, so it runs once more. A second run, given that
   * sentence, asks to run alone, and its record carries the sentence.
   */
  private async gateRun(held: Held, directory: string, standing: Standing, round: number, base: ChainBase, check: string, earlier: string | null): Promise<{ failure: string; again: string | null } | null> {
    const { item, repository } = held;
    const { worktree } = item;
    const now = this.options.now ?? Date.now;
    const place = this.placeOf(item, directory);
    // The sentence of why the declaration of the check's input was not read, beside each of the chain's sentences of the run.
    const unread = check === BROAD_GATE_CHECK.name ? standing.gateInputUnread : (standing.beyond.find(({ name }) => name === check)?.inputUnread ?? null);
    let owed: Awaited<ReturnType<typeof gateOwed>>;
    try {
      owed = await gateOwed(place, standing, base, check);
    } catch (error) {
      throw new StageStopped(gateNotRunSays(error instanceof Error ? error.message : String(error), check));
    }
    const env = await this.pullRequest.commandEnvironment();
    // Nothing starts in a daemon that closed or in a work item that was archived, is being deleted or lost its folder while the shell was asked.
    if (this.closed) throw new ChainStop("the daemon closed");
    const gone = this.workItems.whyNoRun(item.id);
    if (gone !== null) throw new ChainStop(gone);
    const before = this.store.workItem(item.id)?.item.chain;
    if (!before) throw new ChainStop("the daemon no longer keeps the work item");
    // The gate is held from its ask on, so a stop that arrives while it waits for its turn finds it and ends the ask.
    const gate: RunningGate = { process: undefined, asking: new AbortController(), limit: undefined, stopped: null };
    this.gates.set(item.id, gate);
    let turn: GivenTurn | null = null;
    let notes: GateNotes | undefined;
    try {
      try {
        notes = gateNotes();
      } catch (error) {
        throw new StageStopped(gateNotRunSays(error instanceof Error ? error.message : String(error), check));
      }
      // A check takes its turn under its `config` name in the place of a broad gate, so a check of another work item that runs the same command waits for it.
      const asked = this.machine.turnGiver().ask({ folder: worktree, name: owed.check.command.config, place: "gate", alone: earlier !== null, gone: gate.asking.signal });
      const listed: ChainStage | undefined = asked.waits ? { kind: "gate", round, state: "working", failure: null, startedAt: now(), endedAt: null, headlessId: null, refusals: 0, gate: { command: cutText(owed.command), check, exitCode: null, output: false, waits: true } } : undefined;
      if (listed !== undefined) this.chainStart.chainSet(item.id, { ...before, says: withGateInput(earlier === null ? gateWaitsSays(check) : gateAgainSays(check), unread, check), stages: [...before.stages, listed].slice(-CHAIN_STAGES_KEPT) });
      /** Fails the stage that waited, which no command ran for, with why. */
      const unstarted = (failure: string): void => {
        const chain = this.store.workItem(item.id)?.item.chain;
        if (chain && listed !== undefined) this.chainStart.chainSet(item.id, { ...chain, stages: chain.stages.map((stage) => (stage === listed ? { ...listed, state: "failed", failure, endedAt: now(), gate: { command: cutText(owed.command), check, exitCode: null, output: false } } : stage)) });
      };
      // Read through a call, since a stop sets it while the gate waits.
      const stopped = (): boolean => gate.stopped !== null;
      turn = await asked.turn;
      if (listed !== undefined && turn !== null && !stopped()) {
        try {
          owed = await gateOwed(place, standing, base, check);
        } catch (error) {
          const why = error instanceof Error ? error.message : String(error);
          if (this.closed) throw new ChainStop("the daemon closed");
          unstarted(why.replace(/\.+$/u, ""));
          throw new StageStopped(gateNotRunSays(why, check));
        }
      }
      if (this.closed) throw new ChainStop("the daemon closed");
      if (turn === null || stopped()) {
        unstarted(GATE_STOPPED_BEFORE_START);
        throw new StageStopped(gateStoppedSays(check, GATE_STOPPED_BEFORE_START));
      }
      const { command } = owed;
      const listing = this.store.workItem(item.id)?.item.chain;
      if (!listing) throw new ChainStop("the daemon no longer keeps the work item");
      this.dropGateOutput(item.id);
      const startedAt = now();
      const started = startGate({ command, cwd: worktree, env: { ...env, [GATE_NOTES_VARIABLE]: notes.file }, outputChars: this.options.gateOutputChars });
      const memory = watchMemory(started.pid);
      gate.process = started;
      gate.limit = setTimeout(() => void this.stopGate(item.id, "limit", GATE_LIMIT_SAYS), this.options.gateLimitMs ?? GATE_LIMIT_MS);
      const run: GateRun = { command: cutText(command), check, exitCode: null, output: false };
      // The stage holds the id of the shell that leads the command's process group, which the next daemon reads where this one ends before the command does (`daemon-chain-start.ts#ChainStartSubject.resumeCut`).
      const working: ChainStage = { kind: "gate", round, state: "working", failure: null, startedAt, endedAt: null, headlessId: null, refusals: 0, gate: run, ...(started.pid === undefined ? {} : { pid: started.pid }) };
      // The stage that waited becomes the one that runs, and a gate whose turn came at once is listed as it starts.
      this.chainStart.chainSet(item.id, { ...listing, says: withGateInput(gateRunningSays(check), unread, check), stages: listed === undefined ? [...listing.stages, working].slice(-CHAIN_STAGES_KEPT) : listing.stages.map((stage) => (stage === listed ? working : stage)) });
      // The command's process has exited before anything else of the chain happens in the worktree.
      const end = await started.ended;
      const ran = this.machine.turnGiver().ran(asked, turn, { exitCode: end.exitCode, peakMemory: memory.stop() });
      clearTimeout(gate.limit);
      this.gates.delete(item.id);
      const endedAt = now();
      const enter = (state: LedgerEntry["state"], stopped: LedgerEntry["stopped"]): void => this.ledger.add({ workItemId: item.id, repo: repository.folder, branch: item.branch, stage: { role: null, stage: "gate" }, chain: { kind: "gate", round }, startedAt, endedAt, state, stopped, usage: null, account: null, model: null, head: owed.head, session: null, given: null });
      if (this.closed) {
        enter("failed", "daemon");
        throw new ChainStop("the daemon closed");
      }
      const output = this.keepGateOutput(item.id, end.output);
      // A first run that ended with a code or a signal while the machine was over its load runs once more, named by the outcome's `again`.
      const outcome = gateOutcome({ end, stop: gate.stopped?.why ?? null, first: earlier === null, over: ran.over, commit: owed.head, load: turn.load, cores: this.options.cores ?? null, beside: ran.beside });
      const { again } = outcome;
      let { failure } = outcome;
      if (failure === null) {
        try {
          await recordGate(place, { head: owed.head, base: owed.base, check, earlier, notes: notes.read() }, this.turnOf(item));
        } catch (error) {
          if (this.closed) throw error;
          failure = (error instanceof Error ? error.message : String(error)).replace(/\.+$/u, "");
        }
      }
      const done: ChainStage = { ...withoutPid(working), state: failure === null ? "finished" : "failed", failure, endedAt, gate: { ...run, exitCode: end.exitCode, output } };
      enter(done.state === "finished" ? "finished" : "failed", gate.stopped?.by ?? null);
      const chain = this.store.workItem(item.id)?.item.chain;
      if (chain) this.chainStart.chainSet(item.id, { ...chain, stages: chain.stages.map((stage) => (stage === working ? done : stage)) });
      return failure === null ? null : { failure, again };
    } finally {
      turn?.end();
      if (this.gates.get(item.id) === gate) this.gates.delete(item.id);
      notes?.remove();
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
    gate.stopped ??= { by, why };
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

  /** Removes what is kept of a work item's run of a check: before its next run starts, and where the work item leaves the lists or its id is given to a new one. */
  dropGateOutput(workItemId: number): void {
    this.gateOutputs.delete(workItemId);
    const file = this.gateOutputFile(workItemId);
    if (file === undefined) return;
    try {
      rmSync(file, { force: true });
    } catch (error) {
      console.error(`the output of the gate of work item ${String(workItemId)} was not removed: ${error instanceof Error ? error.message : String(error)}`);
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
