// The machine, one subject of the daemon: the caps a person sets on it, the
// measures of the agents' memory and of the worktrees, the turns of the heavy
// commands, the reading of the machine, and keeping the Mac awake. The root
// (`daemon.ts#Daemon`) builds it once, and passes it by name the state it
// reads that other subjects share and the acts of other subjects it calls
// (`MachineUses`). What it alone reads and writes stands here.
import type { WebSocket } from "ws";
import { basename } from "node:path";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import type { Cap, KeepAwake, Machine, MachineReading, PlanDisk } from "../shared/protocol-machine";
import type { HeadlessInfo, PaneKindInfo, SessionInfo } from "../shared/protocol-sessions";
import { agentsProposal, capRefusal, CHARS_PER_LINE, DISK_KEPT_FREE_DEFAULT, freeWords, heavyProposal, keptFreeBytes, panesProposal, SCROLLBACK_DEFAULT, USAGE_HOLD_DEFAULT, worktreesProposal } from "../shared/machine";
import { agentsKey } from "./agent-queue";
import { DiskReads, diskLow } from "./disk-hold";
import { addHeavyRun, heavyRan, readHeavyRuns } from "./heavy-runs";
import type { PaneAgents } from "./pane-agents";
import { type HoldAwake, KeepAwakeStore, type WakeDisplay, keepAwakeTaken, wantsAwake } from "./keep-awake";
import { AgentMemoryStore, CAPS, LimitsStore, type MachineReader } from "./machine";
import type { SetAside } from "./state-file";
import { LOAD_EVERY_MS, MachineTurns, NO_READING_LIMIT, loadTimerMove } from "./machine-turns";
import type { RepositoryStore } from "./repositories";
import { type HeavyRunTaken, type TurnGiver, turnGiver } from "./turn-socket";
import { worktreesRoot } from "./worktrees";

/** How often the daemon reads the memory of the agents while one lives. */
const MEASURE_MS = 60_000;

/** The options of the daemon the machine reads, each as `daemon.ts#DaemonOptions` states it. */
export interface MachineOptions {
  runDir?: string;
  paneKinds: readonly PaneKindInfo[];
  machine?: MachineReader;
  measureMs?: number;
  diskReadMs?: number;
  worktreesRoot?: string;
  holdAwake?: HoldAwake;
  wakeDisplay?: WakeDisplay;
  load?: () => number | null;
  loadEveryMs?: number;
  cores?: number;
  now?: () => number;
}

/** What the machine reads of a pane: whether it lives and of which kind, the process its memory is read by, and the buffer the scrollback sizes. */
export interface MachinePane {
  info: Pick<SessionInfo, "id" | "alive" | "kind">;
  /** The pane's process, or null for a pane listed again from its record, which has had none under this daemon. */
  terminal: { readonly pid: number } | null;
  output: { setLimit(limit: number): void };
}

/** What the machine reads of a headless session: whether it works, and the process of its run, where its adapter handed one over. */
export interface MachineHeadless {
  info: Pick<HeadlessInfo, "id" | "state">;
  run: { readonly pid?: number } | undefined;
}

/** The state of the daemon the machine reads that other subjects share, and the acts of other subjects it calls, each by name. */
export interface MachineUses {
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** The panes, by their ids. */
  sessions: ReadonlyMap<number, MachinePane>;
  /** Which panes work, an agent that a pane's session started among what works there. */
  paneAgents: Pick<PaneAgents, "paneWorks">;
  /** The headless sessions, by their ids. */
  headless: ReadonlyMap<number, MachineHeadless>;
  /** The work items whose chain is running, by their ids. */
  chains: ReadonlyMap<number, unknown>;
  /** Fired once the daemon's close has waited for the commits under way; a measure of a worktree under way is ended by it. */
  ending: { readonly signal: AbortSignal };
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Sends every client a message. */
  broadcast: (message: ServerMessage) => void;
  /** Sends every client the lists, after any change of a pane, a session or a work item. */
  broadcastInbox: () => void;
  /** The ids of the headless sessions that wait for the machine, for a place under the cap on agents or for the disk, in the order they start. */
  queueNow: () => number[];
  /** Starts the headless sessions that wait, while the cap on agents leaves a place and the disk holds none back. */
  drainQueue: () => void;
  /** Looks for the scratch folders an earlier daemon left, at each read of the disk while it holds a session back, since one of them may be what fills it (`scratch-folders.ts#ScratchFolders.look`). */
  lookForLeftFolders: () => void;
  /** The panes as a client is sent them. */
  sessionList: () => SessionInfo[];
  /** The headless sessions as a client is sent them. */
  headlessList: () => HeadlessInfo[];
  /** The folder as the work item whose worktree it is names it. */
  worktreeNamed: (folder: string) => string;
  /** Each repository's ready worktree, by its main checkout: whether one stands, and its last measured size in kilobytes (`ready-worktree.ts#ReadyKeeper.readyWorktrees`). */
  readyWorktrees: () => { repo: string; stands: boolean; kilobytes: number | null }[];
  /** The ready worktrees the keeper tried to remove and whose folder still stands, each with why (`ready-worktree.ts#ReadyKeeper.leftWorktrees`). */
  leftWorktrees: () => { folder: string; why: string }[];
}

export class MachineSubject {
  private readonly keepAwake: KeepAwakeStore;
  // The caps a person set on the machine, what the daemon last read of the machine, where it was given a reader, and the count of the agents that run, the queue and what of the disk holds it as every client was last told them.
  private readonly limits: LimitsStore;
  private reading: MachineReading | undefined;
  private agentsTold = agentsKey(0, [], null);
  // The reads of the disk while it holds a session back.
  private readonly diskReads: DiskReads;
  // What the daemon measured of the agents' memory, where it was given a reader, and the timer of its readings.
  private readonly memory: AgentMemoryStore | undefined;
  private measureTimer: NodeJS.Timeout | undefined;
  /** The measures of worktrees, one at a time: each waits for the one before it, and the close waits for the last. */
  private measuring: Promise<void> = Promise.resolve();
  // What is told of each change of the share of a usage limit at which a chain's next stage waits (`onUsageHold`).
  private readonly usageHoldTold: (() => void)[] = [];
  // The hold that stands now, where one does. The daemon holds one at most.
  private hold: { release(): void } | undefined;
  // Whether the hold that stands holds the display too.
  private holdsDisplay = false;
  // The turns on the machine, which every broad gate asks for before its command starts. The queue lives in memory alone.
  readonly turns: MachineTurns;
  private readonly giver: TurnGiver;
  private loadReads: NodeJS.Timeout | undefined;
  private readonly store: RepositoryStore;
  private readonly sessions: ReadonlyMap<number, MachinePane>;
  private readonly paneAgents: MachineUses["paneAgents"];
  private readonly headless: ReadonlyMap<number, MachineHeadless>;
  private readonly chains: ReadonlyMap<number, unknown>;
  private readonly ending: { readonly signal: AbortSignal };
  private readonly isClosed: () => boolean;
  private readonly send: (socket: WebSocket, message: ServerMessage) => void;
  private readonly broadcast: (message: ServerMessage) => void;
  private readonly broadcastInbox: () => void;
  private readonly queueNow: () => number[];
  private readonly drainQueue: () => void;
  private readonly lookForLeftFolders: () => void;
  private readonly sessionList: () => SessionInfo[];
  private readonly headlessList: () => HeadlessInfo[];
  private readonly worktreeNamed: (folder: string) => string;
  private readonly readyWorktrees: MachineUses["readyWorktrees"];
  private readonly leftWorktrees: MachineUses["leftWorktrees"];

  constructor(private readonly options: MachineOptions, uses: MachineUses) {
    this.store = uses.store;
    this.sessions = uses.sessions;
    this.paneAgents = uses.paneAgents;
    this.headless = uses.headless;
    this.chains = uses.chains;
    this.ending = uses.ending;
    this.isClosed = uses.isClosed;
    this.send = uses.send;
    this.broadcast = uses.broadcast;
    this.broadcastInbox = uses.broadcastInbox;
    this.queueNow = uses.queueNow;
    this.drainQueue = uses.drainQueue;
    this.lookForLeftFolders = uses.lookForLeftFolders;
    this.sessionList = uses.sessionList;
    this.headlessList = uses.headlessList;
    this.worktreeNamed = uses.worktreeNamed;
    this.readyWorktrees = uses.readyWorktrees;
    this.leftWorktrees = uses.leftWorktrees;
    this.keepAwake = new KeepAwakeStore(options.runDir, options.now);
    this.limits = new LimitsStore(options.runDir, options.now);
    this.memory = options.machine ? new AgentMemoryStore(options.runDir, options.now) : undefined;
    // The timer reads nothing while no agent lives (`measureAgents`), and holds no process open by itself.
    if (this.memory) this.measureTimer = setInterval(() => void this.measureAgents(), options.measureMs ?? MEASURE_MS).unref();
    this.diskReads = new DiskReads(() => this.readHeldDisk(), options.diskReadMs);
    this.reading = this.read();
    // A worktree that stood before the daemon measured worktrees, or whose measure gave none, is measured once now.
    for (const { item } of this.store.workItems()) if (item.worktreeSize === null) this.measureWorktree(item.id);
    // A change of the queue changes what a work item's `machineWait` says, and the queue of heavy commands the machine lists.
    this.turns = new MachineTurns({ limit: this.heavyLimit(), now: options.now, load: options.load });
    this.turns.watch(() => {
      if (this.closed) return;
      this.readLoadWhileAsked();
      this.broadcastInbox();
      this.broadcastMachine();
    });
    this.giver = turnGiver(this.turns, { cores: options.cores ?? null, now: options.now, folderOf: (folder) => this.worktreeNamed(folder), kept: (run) => this.keepHeavyRun(run), started: () => this.keepAwake.get() !== "never" && this.options.wakeDisplay?.() });
  }

  /** Whether the daemon closed (`MachineUses.isClosed`). */
  private get closed(): boolean {
    return this.isClosed();
  }

  /** What became of each file of the machine's stores that its store could not read at the daemon's start: the caps (`machine.ts#LimitsStore`), keep-awake's choice (`keep-awake.ts#KeepAwakeStore`) and the agents' memory (`machine.ts#AgentMemoryStore`), which a daemon given no reader of the machine does not read. */
  setAsides(): { limits: SetAside | null; keepAwake: SetAside | null; memory: SetAside | null } {
    return { limits: this.limits.setAside(), keepAwake: this.keepAwake.setAside(), memory: this.memory?.setAside() ?? null };
  }

  /**
   * What gives turns to the commands that ask on the turn socket
   * (`turn-socket.ts`), to the daemon's own broad gate and to a ready
   * worktree's setup (`ready-setup-run.ts`): the keeper's giver, which asks
   * the keeper with the folder named as the work item whose worktree it is
   * names it. git names a worktree's top by its real path, and the daemon
   * names a work item's worktree as it was given, which may run through a
   * link, so the work item finds the wait of its worktree
   * (`daemon-work-items.ts#WorkItemsSubject.workItemOf`) whichever name the
   * command asked with. The root hands it out (`daemon.ts#Daemon.turnGiver`).
   */
  turnGiver(): TurnGiver {
    return this.giver;
  }

  /** Ends the machine's timers at the daemon's close: the reads of the load and of the disk, and the measures of the agents' memory. */
  endTimers(): void {
    this.diskReads.end();
    clearInterval(this.loadReads);
    clearInterval(this.measureTimer);
  }

  /** Releases the hold of the Mac at the daemon's close, where one stands. */
  releaseHold(): void {
    this.hold?.release();
    this.hold = undefined;
  }

  /** The end of the last measure of a worktree, which the daemon's close waits for. */
  measured(): Promise<void> {
    return this.measuring;
  }

  /** Takes a client's choice of when to keep the Mac awake, its `setKeepAwake`. */
  takeKeepAwake(message: Extract<ClientMessage, { type: "setKeepAwake" }>): void {
    // A daemon that can hold nothing takes no choice, and a choice that already stands changes nothing.
    const taken = keepAwakeTaken(this.options.holdAwake !== undefined, message.choice, this.keepAwake.get());
    if (taken === null) return;
    try {
      this.keepAwake.set(taken);
    } catch (error) {
      // The message has no answer to carry an error, and the choice is held in memory whether or not it was written.
      console.error(`the choice of when to keep the Mac awake was not written: ${error instanceof Error ? error.message : String(error)}`);
    }
    // Where the choice moved the hold, the message that says so carries the choice too.
    if (!this.settleHold()) this.broadcastKeepAwake();
  }

  /** Takes the caps a client set on the machine, its `setCaps`, and answers it. */
  takeCaps(socket: WebSocket, message: Extract<ClientMessage, { type: "setCaps" }>): void {
    if (!this.options.machine) {
      this.send(socket, { type: "error", requestId: message.requestId, message: "This daemon keeps no cap on the machine." });
      return;
    }
    // Every value is read before any is taken, so a refusal changes nothing.
    const changes: Partial<Record<Cap, number | null>> = {};
    const before = this.limits.get();
    for (const cap of CAPS) {
      const value: unknown = message[cap];
      if (value === undefined) continue;
      const refusal = value === null ? null : capRefusal(cap, value, this.reading?.cores);
      if (refusal !== null) {
        this.send(socket, { type: "error", requestId: message.requestId, message: refusal });
        return;
      }
      if (value !== before[cap]) changes[cap] = value as number | null;
    }
    if (Object.keys(changes).length > 0) {
      try {
        this.limits.set(changes);
      } catch (error) {
        // The caps are held in memory whether or not they were written.
        console.error(`the caps on the machine were not written: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    this.send(socket, { type: "done", requestId: message.requestId });
    if (Object.keys(changes).length > 0) {
      // A changed scrollback moves the size of every pane's buffer, and a smaller one drops the older output at once.
      if (changes.scrollback !== undefined) for (const session of this.sessions.values()) session.output.setLimit(this.outputLimit());
      // A cap that rose, and a lower number of what is kept free, start the sessions that waited for it first, so the machine every client is told holds them as running.
      this.drainQueue();
      this.settleDiskReads();
      // A changed limit on heavy commands gives the next turns at once where it rose, and the keeper's watcher then tells every client the machine.
      if (changes.heavyCommands !== undefined) this.turns.setLimit(this.heavyLimit());
      else this.broadcastMachine();
      // A changed share of the usage limit reads again each chain that rests on its account's limit.
      if (changes.usageHold !== undefined) for (const tell of this.usageHoldTold) tell();
    }
  }

  /** Answers a client's `readHeavyRuns` with what each heavy command took. */
  sendHeavyRuns(socket: WebSocket): void {
    if (!this.options.machine) return;
    const runs = this.options.runDir === undefined ? [] : readHeavyRuns(this.options.runDir);
    this.send(socket, { type: "heavyRuns", runs: heavyRan(runs, (repo, folder) => this.repositoryName(repo, folder)) });
  }

  /** Answers a client's `readMachine` with the machine read anew. */
  sendMachine(socket: WebSocket): void {
    this.readMachineNow();
    const machine = this.machineNow();
    if (machine) this.send(socket, { type: "machine", machine });
  }

  /**
   * Measures a work item's worktree with the reader's `sizeOf`, after the
   * measures asked before it, where the daemon was given a reader and the
   * work item has no size, and keeps the size with the work item and tells
   * every client the machine. A measure that gives none keeps none, and the
   * next daemon measures the worktree again. A daemon that closed measures
   * and keeps nothing, and its close ends a measure under way through the
   * signal `sizeOf` is given. The store holds the size whether or not its file was
   * written: a measure has no request to answer with the error.
   */
  measureWorktree(workItemId: number): void {
    const { machine } = this.options;
    if (!machine) return;
    this.measuring = this.measuring
      .then(async () => {
        const held = this.store.workItem(workItemId);
        if (this.closed || !held || held.item.worktreeSize !== null) return;
        // The close ends the measure's `du`, which then gives no size.
        const kilobytes = await machine.sizeOf(held.item.worktree, this.ending.signal);
        if (this.closed || kilobytes === null) return;
        try {
          this.store.setWorkItem(workItemId, { worktreeSize: { kilobytes, measuredAt: (this.options.now ?? Date.now)() } });
        } catch (error) {
          console.error(`the size of a worktree was not written: ${error instanceof Error ? error.message : String(error)}`);
        }
        this.broadcastMachine();
      })
      .catch((error: unknown) => console.error(`a worktree was not measured: ${error instanceof Error ? error.message : String(error)}`));
  }

  /**
   * Measures a folder with the reader's `sizeOf`, after the measures asked
   * before it, where the daemon was given a reader, hands `keep` its size and
   * tells every client the machine. A measure that gives none, and one of a
   * daemon that closed, keeps nothing. The keeper of ready worktrees measures
   * its worktrees so (`ready-worktree.ts#ReadyKeeper`).
   */
  measureFolder(folder: string, keep: (kilobytes: number) => void): void {
    const { machine } = this.options;
    if (!machine) return;
    this.measuring = this.measuring
      .then(async () => {
        if (this.closed) return;
        const kilobytes = await machine.sizeOf(folder, this.ending.signal);
        if (this.closed || kilobytes === null) return;
        keep(kilobytes);
        this.broadcastMachine();
      })
      .catch((error: unknown) => console.error(`a folder was not measured: ${error instanceof Error ? error.message : String(error)}`));
  }

  /** Tells every client the machine, after a ready worktree came to stand or was removed, which the worktrees that stand count. */
  worktreesCounted(): void {
    this.broadcastMachine();
  }

  /** The largest worktree measured, in bytes, of the repository whose main checkout is `folder`, or of every repository where none is named, a ready worktree's last measure among them; null where none is measured. */
  private largestWorktree(folder?: string): number | null {
    const sizes = this.store.workItems().flatMap(({ repository, item }) => (item.worktreeSize === null || (folder !== undefined && repository.folder !== folder) ? [] : [item.worktreeSize.kilobytes * 1024]));
    const ready = this.readyWorktrees().flatMap(({ repo, kilobytes }) => (kilobytes === null || (folder !== undefined && repo !== folder) ? [] : [kilobytes * 1024]));
    const all = [...sizes, ...ready];
    return all.length === 0 ? null : Math.max(...all);
  }

  /** What a plan in the repository whose main checkout is `repo` carries of the room its worktree would take, with the disk read anew; none where the daemon was given no reader or read no disk. */
  planDisk(repo: string | null): PlanDisk | undefined {
    this.readMachineNow();
    const machine = this.machineNow();
    if (!machine?.reading.disk) return undefined;
    const { standing, set, proposed, keepFreeBytes } = machine.worktrees;
    return { freeBytes: machine.reading.disk.freeBytes, keepFreeBytes, needsBytes: repo === null ? null : this.largestWorktree(repo), standing, cap: set ?? proposed };
  }

  /**
   * Reads the load every `loadEveryMs` while a heavy command holds or waits
   * for a turn, so the highest load of each turn is kept, and stops at the
   * end of the last: a daemon reads the load only while one runs or waits.
   * A daemon given no reading of the load reads nothing.
   */
  private readLoadWhileAsked(): void {
    const move = loadTimerMove(this.turns.queue().length > 0, this.loadReads !== undefined, this.options.load !== undefined);
    if (move === "start") {
      this.loadReads = setInterval(() => this.turns.sample(), this.options.loadEveryMs ?? LOAD_EVERY_MS);
      this.loadReads.unref();
    } else if (move === "stop") {
      clearInterval(this.loadReads);
      this.loadReads = undefined;
    }
  }

  /** Keeps a run's line in the runs' file of the run folder, with the repository and the work item whose worktree the folder is, or with the repository the ask named and no work item, as a ready worktree's setup names its main checkout. */
  private keepHeavyRun({ repo, ...run }: HeavyRunTaken): void {
    const held = this.store.workItems().find(({ item }) => item.worktree === run.folder);
    addHeavyRun(this.options.runDir, { repo: held?.repository.folder ?? repo ?? null, workItemId: held?.item.id ?? null, ...run });
  }

  keepAwakeNow(): KeepAwake {
    return { choice: this.keepAwake.get(), held: this.hold !== undefined };
  }

  private broadcastKeepAwake(): void {
    this.broadcast({ type: "keepAwake", keepAwake: this.keepAwakeNow() });
  }

  /** What the reader gives of the machine, the disk of the worktrees' folder among it, or nothing where the daemon was given none. */
  private read(): MachineReading | undefined {
    return this.options.machine?.read(this.options.worktreesRoot ?? worktreesRoot(process.env));
  }

  /** Reads the machine. Where a session waits for it, the queue is asked again with that reading once the caller has done what it read it for, so what a client is told and what waits agree. */
  readMachineNow(): void {
    this.reading = this.read();
    if (this.reading !== undefined && this.queueNow().length > 0) queueMicrotask(() => this.closed || this.agentsCounted());
  }

  /** Whether the disk, read now, holds every headless session back (`disk-hold.ts#diskLow`), which the queue asks before each start. A read that throws holds none back, and the disk then stands as not read. */
  diskHolds(): boolean {
    try {
      this.reading = this.read();
    } catch (error) {
      console.error(`the worktrees' disk was not read, so it holds no session back: ${error instanceof Error ? error.message : String(error)}`);
      if (this.reading !== undefined) this.reading = { ...this.reading, disk: null };
    }
    return this.reading !== undefined && diskLow(this.reading.disk, this.keepFreeBytes());
  }

  /** The disk kept free in bytes: the number a person set, or else its default. */
  private keepFreeBytes(): number {
    return keptFreeBytes(this.limits.get().diskKeptFree ?? DISK_KEPT_FREE_DEFAULT);
  }

  /** Whether a headless session waits and the last read of the disk found less free than is kept free, so all that wait are held by the disk, whatever the cap on agents leaves. */
  private heldByDisk(): boolean {
    return diskLow(this.reading?.disk ?? null, this.keepFreeBytes()) && this.queueNow().length > 0;
  }

  /** Starts or ends the reads of the disk by whether it holds a session back now. */
  private settleDiskReads(): void {
    this.diskReads.settle(!this.closed && this.heldByDisk());
  }

  /** A read of the disk while it holds a session back: it looks for the scratch folders an earlier daemon left, and asks the queue again. */
  private readHeldDisk(): void {
    this.lookForLeftFolders();
    this.diskHolds();
    this.agentsCounted();
  }

  /** What every client is told of the agents and of their queue, in one text: the free disk is part of it while it holds the queue, to the place the window shows. */
  private agentsKeyNow(): string {
    const disk = this.reading?.disk ?? null;
    return agentsKey(this.agentsRunning(), this.queueNow(), disk !== null && this.heldByDisk() ? freeWords(disk.freeBytes) : null);
  }

  /** The agents that run: the live panes of a kind that reports its state, and the headless sessions that are working. */
  agentsRunning(): number {
    const reports = (kind: string): boolean => this.options.paneKinds.some((offered) => offered.kind === kind && offered.reportsState);
    return [...this.sessions.values()].filter(({ info }) => info.alive && reports(info.kind)).length + [...this.headless.values()].filter(({ info }) => info.state === "working").length;
  }

  /** The measures of the agents' memory the proposal reads, in bytes. */
  private measuredBytes(): number[] {
    return (this.memory?.kilobytes() ?? []).map((kilobytes) => kilobytes * 1024);
  }

  /** The cap on agents: the one a person set, or else its proposal, and none where the daemon was given no reader. */
  agentsCap(): number | null {
    const reading = this.reading;
    if (reading === undefined) return null;
    return this.limits.get().agents ?? agentsProposal(reading, this.measuredBytes()).proposed;
  }

  /** The share of a window of an account's usage limit, as a whole percent, at which a chain's next stage waits (`usage-hold.ts#usageHold`): the one a person set, or else `USAGE_HOLD_DEFAULT`, whether or not the daemon was given a reader of the machine. */
  usageHold(): number {
    return this.limits.get().usageHold ?? USAGE_HOLD_DEFAULT;
  }

  /** Tells `listener` of each change a person made of the share `usageHold` gives, after the change is taken. */
  onUsageHold(listener: () => void): void {
    this.usageHoldTold.push(listener);
  }

  /** The limit on heavy commands that hold a turn at once: the one a person set, where it is no more than the cores, or else its proposal, and `NO_READING_LIMIT` where the daemon was given no reader. */
  private heavyLimit(): number {
    const reading = this.reading;
    if (reading === undefined) return NO_READING_LIMIT;
    return this.heavySet(reading) ?? heavyProposal(reading).proposed;
  }

  /** The limit on heavy commands a person set, or null where none is set or it is over the machine's cores, which reads as none. */
  private heavySet(reading: MachineReading): number | null {
    const set = this.limits.get().heavyCommands;
    return set !== null && set <= reading.cores ? set : null;
  }

  /** The name a repository's folder is shown by, its own or the last part of its folder, and the last part of the folder a heavy command ran in where no repository is named. */
  private repositoryName(repo: string | null, folder: string): string {
    const repository = repo === null ? undefined : this.store.repositories().find((stored) => stored.folder === repo);
    return repository?.name ?? basename(repo ?? folder);
  }

  /**
   * Reads the memory of each agent's own process, with what macOS compressed
   * of it, in one call of the reader for all of them: a live pane of a kind
   * that reports its state, by its process, and a working headless session
   * whose adapter handed over its process. The store forgets every agent that no longer
   * lives. Where no agent lives it reads nothing. The store keeps each agent's highest. Where
   * the measures changed, every client is told the machine, and a proposal
   * that rose starts the sessions that waited for it.
   */
  private async measureAgents(): Promise<void> {
    const reader = this.options.machine;
    const memory = this.memory;
    if (!reader || !memory) return;
    const reports = (kind: string): boolean => this.options.paneKinds.some((offered) => offered.kind === kind && offered.reportsState);
    const agents = new Map<number, string>();
    for (const { info, terminal } of this.sessions.values()) if (info.alive && terminal !== null && reports(info.kind)) agents.set(terminal.pid, `pane-${String(info.id)}`);
    for (const { info, run } of this.headless.values()) if (info.state === "working" && run?.pid !== undefined) agents.set(run.pid, `headless-${String(info.id)}`);
    // The agents that no longer live are forgotten before the early return, so the last one is forgotten once none lives.
    memory.keepLiving(new Set(agents.values()));
    if (agents.size === 0) return;
    let read: Map<number, number>;
    try {
      read = await reader.memoryOf([...agents.keys()]);
    } catch (error) {
      console.error(`the agents' memory was not read: ${error instanceof Error ? error.message : String(error)}`);
      return;
    }
    if (this.closed) return;
    let changed = false;
    for (const [pid, kilobytes] of read) {
      const agent = agents.get(pid);
      if (agent === undefined || kilobytes <= 0) continue;
      try {
        if (memory.note(agent, kilobytes)) changed = true;
      } catch (error) {
        // The measure is held in memory whether or not it was written.
        changed = true;
        console.error(`the agents' memory was not written: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    if (!changed) return;
    this.broadcastMachine();
    this.agentsCounted();
  }

  /**
   * The machine as the daemon last read it, with each cap's proposal and the
   * value a person set, or nothing where the daemon was given no reader. A
   * worktree stands for each work item the daemon keeps, the archived among
   * them, whose folder an archive leaves in place, and for each ready
   * worktree that stands. The worktrees' `left` lists the ready worktrees the
   * keeper could not remove, empty where there are none.
   */
  machineNow(): Machine | undefined {
    const reading = this.reading;
    if (reading === undefined) return undefined;
    const set = this.limits.get();
    const standing = this.store.workItems().length + this.readyWorktrees().filter(({ stands }) => stands).length;
    const perWorktreeBytes = this.largestWorktree();
    const keepFreeBytes = this.keepFreeBytes();
    return {
      reading,
      agents: { ...agentsProposal(reading, this.measuredBytes()), countsCompressed: true, set: set.agents, running: this.agentsRunning(), queue: this.queueNow() },
      worktrees: { proposed: worktreesProposal(reading, standing, perWorktreeBytes, keepFreeBytes), set: set.worktrees, standing, perWorktreeBytes, keepFreeBytes, left: this.leftWorktrees() },
      panes: { proposed: panesProposal(reading), set: set.panes },
      heavy: { ...heavyProposal(reading), set: this.heavySet(reading), queue: this.turns.queue().map(({ folder, name, place, state, since }) => ({ workItemId: this.store.workItems().find(({ item }) => item.worktree === folder)?.item.id ?? null, folder, name, place, state, since })) },
      scrollback: { proposed: SCROLLBACK_DEFAULT, set: set.scrollback },
      diskKeptFree: { proposed: DISK_KEPT_FREE_DEFAULT, set: set.diskKeptFree, holds: this.heldByDisk() },
      usageHold: { proposed: USAGE_HOLD_DEFAULT, set: set.usageHold },
    };
  }

  /** The characters each pane's buffer keeps: `CHARS_PER_LINE` for each line of the scrollback a person set, or of its default. A daemon given no reader of the machine keeps the default. */
  outputLimit(): number {
    return CHARS_PER_LINE * (this.limits.get().scrollback ?? SCROLLBACK_DEFAULT);
  }

  private broadcastMachine(): void {
    const machine = this.machineNow();
    if (!machine) return;
    this.agentsTold = this.agentsKeyNow();
    this.broadcast({ type: "machine", machine });
  }

  /**
   * After the agents that run or wait may have changed: starts the sessions
   * the cap now has a place for and the disk does not hold back, starts or ends the reads of the disk,
   * and tells every client the machine where the count of the agents that
   * run, the queue, or what of the disk holds it is not what they were last told.
   */
  agentsCounted(): void {
    if (this.reading === undefined) return;
    this.drainQueue();
    this.settleDiskReads();
    if (this.agentsKeyNow() !== this.agentsTold) this.broadcastMachine();
  }

  /**
   * Starts the hold where the daemon wants the Mac awake and holds nothing,
   * and releases it where it holds and no longer wants to, and then tells
   * every client; it answers whether it did either. A hold that ends by
   * itself is told to every client too, and the next call that still wants
   * the Mac awake starts another. While a heavy command holds a turn the
   * hold holds the display too: a hold that stands is replaced by one that
   * holds the display, or by one that does not once the last heavy command
   * has ended, and the clients are told nothing of that, since the Mac
   * stays held. A daemon that closed, or was given no holder, holds nothing.
   */
  settleHold(): boolean {
    const { holdAwake } = this.options;
    if (!holdAwake) return false;
    const choice = this.keepAwake.get();
    const heavy = this.turns.queue().some((queued) => queued.state === "running");
    const wanted = !this.closed && wantsAwake(choice, this.sessionList(), this.paneAgents, this.headlessList(), this.chains.size > 0, heavy);
    // A held Mac holds its display too while a heavy command holds a turn: a case that waits on what a page draws fails on a display that sleeps.
    const display = wanted && heavy;
    const held = this.hold !== undefined;
    if (wanted === held && (!wanted || display === this.holdsDisplay)) return false;
    if (this.hold) {
      this.hold.release();
      this.hold = undefined;
    }
    if (wanted) {
      let over = false;
      let standing: { release(): void } | undefined;
      const hold = holdAwake(() => {
        over = true;
        // A hold lost before the holder returned never stood, and one the daemon released is no longer the daemon's.
        if (standing === undefined || this.hold !== standing) return;
        this.hold = undefined;
        this.broadcastKeepAwake();
      }, display);
      // No client is told of a hold that never stood.
      if (over) {
        if (held) this.broadcastKeepAwake();
        return held;
      }
      standing = hold;
      this.hold = hold;
      this.holdsDisplay = display;
    }
    if (held === (this.hold !== undefined)) return false;
    this.broadcastKeepAwake();
    return true;
  }
}
