// The panes, one subject of the daemon: a pane's start and its process, the
// change of a running pane's account, which ends that process and starts
// another, the start of an ended pane's agent again on its conversation, the
// setup of a new worktree in a pane, the session log of a pane's agent, and
// the events and the state of that agent, whose turn's start and end it
// hands the bounds of the turns (`turn-bounds.ts`). The root
// (`daemon.ts#Daemon`) builds it once, and passes it by name the state it
// reads that other subjects share and the acts of other subjects it calls
// (`PanesUses`). What it alone reads and writes stands here.
import type { WebSocket } from "ws";
import { join, relative } from "node:path";
import type { ClientMessage, ServerMessage } from "../shared/protocol";
import { accountFor } from "../shared/protocol-accounts";
import type { WorkItemIssue } from "../shared/protocol-github";
import type { RouteChoice } from "../shared/protocol-route";
import { type AgentEvent, PANE_NAME_CHARS, type PaneKind, type PaneKindInfo, type SessionInfo, TAB_COLOURS, type TabColour } from "../shared/protocol-sessions";
import type { WorkItemPorts, WorktreeSetup } from "../shared/protocol-work-item";
import type { AccountStore } from "./accounts";
import { agentEventFor, agentSaid, isInterruptionEntry } from "./agent-events";
import { agentStateAfter } from "./agent-state";
import { OutputBuffer } from "./buffer";
import { dayOf } from "./chain/routing";
import { roundBase } from "./chain/standing";
import type { AccountsSubject } from "./daemon-accounts";
import type { MachineSubject } from "./daemon-machine";
import type { ResumedFrom, ResumeSubject } from "./daemon-resume";
import { cutText } from "./daemon-text";
import { workItemDirectory } from "./decision-record";
import { setupPaneCommand, withoutPaneVariables } from "./hooks";
import type { PaneRecord } from "./pane-records";
import { ISSUE_FILE } from "./issue-record";
import { TerminalSession } from "./pty";
import type { RepositoryStore } from "./repositories";
import { SessionLogWatch } from "./session-log";
import type { TurnBounds } from "./turn-bounds";
import { INCLUDE_FILE, PANE_ENDED, SETUP_FILE, beginSetup, endedSetup, signalEnded } from "./worktree-setup";

/** The text of a session's state where the person interrupted its turn. */
const INTERRUPTED_TEXT = "The turn was interrupted, and the agent waits for what to do next.";

/** The setup command a creation or a run again carries, the one its client showed the person: none where it carries no text, so no command runs that nobody was shown. */
export function shownCommand(message: { setupCommand?: unknown }): string | null {
  return typeof message.setupCommand === "string" ? message.setupCommand : null;
}

/** How long a pane's silent start lasts where the options name no time. */
const SILENT_START_MS = 10_000;

/**
 * How long the daemon waits for the processes of the panes it ended to exit,
 * where the options name no time. A shell exits well inside it: the case
 * that removes a repository with a running `/bin/sh` pane is answered in
 * less than two seconds, which it asserts. A person who confirmed a dialog
 * waits on the answer, so the wait is no longer than this. The same wait
 * holds for the headless runs that were stopped. Claude Code 2.1.330 run
 * headless exited 389 ms after the signal while it waited for its first
 * message (probed 2026-11-21), and the adapter kills a CLI that has not
 * exited 2 seconds after the signal. Its exit during a turn was not measured.
 */
export const END_WAIT_MS = 3000;

export interface PaneCommand {
  command: string;
  args: string[];
  env: Record<string, string>;
}

/** What a pane's command is made from, beside its kind and its id: whether the pane starts on the latest conversation of its folder, the folder it opens in, which is its work item's worktree, the base the work item's chain reads the branch against, as round 1's target would name it (`chain/standing.ts#roundBase`), or null where the work item records none, and the config folder of the pane's account, or null where the account has none, as System default has none. */
export interface PaneStart {
  continueLatest: boolean;
  folder: string;
  base: string | null;
  accountDir: string | null;
  /** The config folder the pane's agent then reads: the account's, or under System default the default login's as the adapter last found it (`daemon-accounts.ts#AccountsSubject`, its `foldersOf`). Present only where it is known, so a start that names none reads as a folder not known yet. */
  configDir?: string;
  /** The id of the conversation a pane resumes, given only where a pane's account is changed or an ended pane is resumed, and its hook events carried one. */
  resume?: string;
  /** The person's answer on the work item's route, in the "New work item" form or the work item's view or, with `in` `pane`, in a Claude Code pane, with the day it was given on the person's clock, `YYYY-MM-DD`, or null where the work item stores none (`paneRoute`). Absent where the start names no work item's route at all, which reads as null. */
  route?: (RouteChoice & { answered: string; in?: "pane" }) | null;
  /** The issue the work item was made from and the path of its record, `issue.md`, relative to the worktree the pane opens in (`paneIssue`). Present only where the daemon's last read of the record named an issue, so the start of a work item with no issue holds no such field. */
  issueRecord?: { number: number; path: string };
  /** The ports the work item holds (`worktree-ports.ts`), or null where it holds none. Absent where the start names no work item's ports, which reads as null. */
  ports?: WorkItemPorts | null;
}

/** The options of the daemon the panes read, each as `daemon.ts#DaemonOptions` states it. */
export interface PanesOptions {
  paneKinds: readonly PaneKindInfo[];
  commandFor: (kind: PaneKind, id: number, start: PaneStart) => PaneCommand;
  setupCommandFor?: (command: string, id: number, ports: WorkItemPorts | null) => PaneCommand;
  now?: () => number;
  silentStartMs?: number;
  sessionLogWaitMs?: number;
  endWaitMs?: number;
}

/** The state of the daemon the panes read and write that other subjects share, and the acts of other subjects they call, each by name. */
export interface PanesUses {
  /** The repositories and their work items. */
  store: RepositoryStore;
  /** The logins of the person's agent and the default one. */
  accounts: AccountStore;
  /** The panes, by their ids. */
  sessions: Map<number, Session>;
  /** The clients connected, each with the panes whose output it receives. */
  clients: ReadonlyMap<WebSocket, Set<number>>;
  /** What the daemon last read of each work item's record, by the work item's id: the issue it was picked from among it. */
  recordsRead: ReadonlyMap<number, { issue: WorkItemIssue | null }>;
  /** The acts of the accounts the panes call. */
  accountsSubject: Pick<AccountsSubject<Session>, "accountSetting" | "accountNamed" | "furnish" | "conversationsOf" | "foldersOf" | "readLogin" | "broadcastAccounts" | "endAdd">;
  /** The acts of the machine the panes call. */
  machine: Pick<MachineSubject, "outputLimit" | "measureWorktree">;
  /** Whether the daemon closed. */
  isClosed: () => boolean;
  /** Sends one client a message. */
  send: (socket: WebSocket, message: ServerMessage) => void;
  /** Sends every client a message. */
  broadcast: (message: ServerMessage) => void;
  /** Sends every client the lists, after any change of a pane, a session or a work item. */
  broadcastInbox: () => void;
  /** Sends a pane's output to the clients that receive the pane. */
  sendOutput: (id: number, data: string) => void;
  /** Arranges the daemon's exit where nothing keeps it, and cancels it where something does. */
  checkIdle: () => void;
  /** Why nothing starts in a work item now, or null where something can. */
  whyNoRun: (workItemId: number) => string | null;
  /** Queues a step behind every step that takes a folder or a branch, and gives the promise of its end. */
  queueChange: (step: () => Promise<void>) => Promise<void>;
  /** Drops the stage a pane told, where it told one, and answers whether it dropped one. */
  dropStageOf: (paneId: number) => boolean;
  /** The bounds of the panes' turns, which take each turn's start and end. */
  turns: Pick<TurnBounds, "started" | "ended">;
  /** The acts of the resume the panes call, at each change of a pane its record follows. */
  resume: Pick<ResumeSubject, "note" | "forget" | "firstEvent">;
}

export interface Session {
  info: SessionInfo;
  /** The pane's latest process, or null for a pane listed again from its record at the daemon's start, which has had none under this daemon. */
  terminal: TerminalSession | null;
  output: OutputBuffer;
  /** The wait for the first event of a pane whose kind reports state. That event, the pane's end and the daemon's close each cancel it. */
  silentStart: NodeJS.Timeout | undefined;
  /** The watch of the session log a working pane's latest event named, where the pane's agent writes an interruption no hook tells. Its state's leaving `working`, the pane's end, its close and the daemon's close each end it. */
  log: SessionLogWatch | undefined;
  /** Whether the daemon's log has said that the pane's session log is not read: it says so once a pane. */
  logUnread: boolean;
  /** Whether the session's state began where the person interrupted its turn. */
  interrupted: boolean;
  /** Settled once the pane's latest process has exited. */
  exited: Promise<void>;
  /** Whether the daemon ended the pane's process, at a close, an archive, a removal or a delete. A start of the pane's agent again (`relaunch`) sets it back to false. */
  ended: boolean;
  /** The folder the pane's process runs in, and the size a client last gave it, with which a process that takes its place starts. */
  cwd: string;
  size: { cols: number; rows: number };
  /** The id of the latest conversation the pane's own hook events carried, where it is a UUID, which a change of the pane's account and a resume start on. An event that names a subagent (`agent_id`) does not move it. */
  conversation: string | undefined;
  /** Whether the daemon is ending the pane's process for a change of its account, so its end is no end of the pane. */
  replacing: boolean;
  /** The id of the pane's record (`pane-records.ts`), where it has one (`daemon-resume.ts#ResumeSubject.note`). */
  record: number | undefined;
  /** Whether the pane was listed again from its record at the daemon's start and has not been resumed since. */
  restored: boolean;
  /** Where a resume of the pane came from and the daemon's clock at its start, until the pane's first hook event, which the daemon's log line reads (`daemon-resume.ts#ResumeSubject.firstEvent`). */
  resumed: { from: ResumedFrom; at: number } | undefined;
}

/** The form of a conversation's id, which alone is put on a command line. */
const CONVERSATION_ID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export class PanesSubject {
  private nextId = 1;
  private readonly store: RepositoryStore;
  private readonly accounts: AccountStore;
  private readonly sessions: Map<number, Session>;
  private readonly clients: ReadonlyMap<WebSocket, Set<number>>;
  private readonly recordsRead: ReadonlyMap<number, { issue: WorkItemIssue | null }>;
  private readonly accountsSubject: PanesUses["accountsSubject"];
  private readonly machine: PanesUses["machine"];
  private readonly isClosed: () => boolean;
  private readonly send: (socket: WebSocket, message: ServerMessage) => void;
  private readonly broadcast: (message: ServerMessage) => void;
  private readonly broadcastInbox: () => void;
  private readonly sendOutput: (id: number, data: string) => void;
  private readonly checkIdle: () => void;
  private readonly whyNoRun: (workItemId: number) => string | null;
  private readonly queueChange: (step: () => Promise<void>) => Promise<void>;
  private readonly dropStageOf: (paneId: number) => boolean;
  private readonly turns: PanesUses["turns"];
  private readonly resume: PanesUses["resume"];

  constructor(private readonly options: PanesOptions, uses: PanesUses) {
    this.store = uses.store;
    this.accounts = uses.accounts;
    this.sessions = uses.sessions;
    this.clients = uses.clients;
    this.recordsRead = uses.recordsRead;
    this.accountsSubject = uses.accountsSubject;
    this.machine = uses.machine;
    this.isClosed = uses.isClosed;
    this.send = uses.send;
    this.broadcast = uses.broadcast;
    this.broadcastInbox = uses.broadcastInbox;
    this.sendOutput = uses.sendOutput;
    this.checkIdle = uses.checkIdle;
    this.whyNoRun = uses.whyNoRun;
    this.queueChange = uses.queueChange;
    this.dropStageOf = uses.dropStageOf;
    this.turns = uses.turns;
    this.resume = uses.resume;
  }

  /** Whether the daemon closed (`PanesUses.isClosed`). */
  private get closed(): boolean {
    return this.isClosed();
  }

  /** Opens a pane in a work item's worktree at a client's request, its `start`, and answers it. */
  start(socket: WebSocket, message: Extract<ClientMessage, { type: "start" }>): void {
    // A pane runs in a work item's worktree and nowhere else: the daemon has no folder of its own to open one in.
    if (typeof message.workItemId !== "number") {
      this.send(socket, { type: "error", requestId: message.requestId, message: "a pane opens in a work item" });
      return;
    }
    const continueLatest = message.continueLatest === true;
    if (continueLatest && !this.continues(message.kind)) {
      this.send(socket, { type: "error", requestId: message.requestId, message: `a pane of kind ${message.kind} continues no conversation` });
      return;
    }
    let own: number | null;
    try {
      // The pane's own account, where it names one, System default among them.
      own = this.accountsSubject.accountSetting(message.accountId) ?? null;
    } catch (error) {
      this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      return;
    }
    const worktree = this.worktreeFor(socket, message.requestId, message.workItemId);
    if (worktree === undefined) return;
    const info = this.startSession(socket, message, worktree, message.workItemId, continueLatest, own);
    // The answer first, so the client that asked knows the pane as its own when the inbox lists it.
    this.send(socket, { type: "started", requestId: message.requestId, session: info });
    this.broadcastInbox();
  }

  /** Runs a work item's setup again in a pane at a client's request, its `runSetup`, and answers it. */
  runSetup(socket: WebSocket, message: Extract<ClientMessage, { type: "runSetup" }>): void {
    const run = async (): Promise<void> => {
      try {
        const { workItemId } = message;
        if (typeof workItemId !== "number" || typeof message.cols !== "number" || typeof message.rows !== "number") throw new Error("a run of the setup names a work item and the size of its pane");
        // Nothing runs in a work item the daemon does not list, nor in an archived one, nor in one being deleted.
        if (this.worktreeFor(socket, message.requestId, workItemId) === undefined) return;
        const held = this.store.workItem(workItemId);
        if (!held) throw new Error(`no work item ${String(workItemId)}`);
        const earlier = held.item.setup;
        if (earlier?.state === "running") throw new Error(`The setup of work item ${String(workItemId)} is still running.`);
        const setup = await beginSetup(held.repository.folder, held.item.worktree, this.options.now ?? Date.now, shownCommand(message));
        if (setup === null) throw new Error(`${held.repository.folder} names no setup: it holds neither ${INCLUDE_FILE} nor ${SETUP_FILE}.`);
        // An archive or a delete may have begun during the copy, and no pane starts in either.
        if (this.worktreeFor(socket, message.requestId, workItemId) === undefined) return;
        // The earlier setup pane, which has exited, leaves the lists, and the record names the new one.
        const before = earlier?.paneId ?? null;
        if (before !== null && this.sessions.get(before)?.info.alive === false) this.sessions.delete(before);
        const recorded = this.startSetup(socket, message, workItemId, held.item.worktree, setup);
        const pane = recorded?.paneId === null || recorded?.paneId === undefined ? undefined : this.sessions.get(recorded.paneId);
        // The answer first, so the client that asked knows the pane as its own when the inbox lists it.
        this.send(socket, pane ? { type: "started", requestId: message.requestId, session: pane.info } : { type: "done", requestId: message.requestId });
        this.broadcastInbox();
      } catch (error) {
        this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
      }
    };
    // It copies into a worktree, so it waits behind the creations and the deletes, and no delete removes the folder meanwhile.
    void this.queueChange(run);
  }

  /** Sends a client a pane's output so far and then its live output, at its `attach`. */
  attach(socket: WebSocket, message: Extract<ClientMessage, { type: "attach" }>): void {
    const session = this.sessions.get(message.id);
    if (!session) return;
    // The replay holds everything printed before this point and live output follows it,
    // so the client draws each line once.
    this.send(socket, { type: "replay", id: message.id, data: session.output.text() });
    this.clients.get(socket)?.add(message.id);
  }

  /** Stops sending a client a pane's output, at its `detach`. */
  detach(socket: WebSocket, message: Extract<ClientMessage, { type: "detach" }>): void {
    // The session, its process and its kept output stay as they are, and the next `attach` replays what the client missed.
    this.clients.get(socket)?.delete(message.id);
  }

  /** Forgets what a pane printed before a person cleared or reset it, at a client's `forget`. */
  forget(message: Extract<ClientMessage, { type: "forget" }>): void {
    // A person cleared or reset the pane in a window. Without this the next replay would draw again what they cleared. A clear asks with `keepModes` that the modes the pane's program set are kept, and the next replay then opens with them. A reset does not ask, and the next replay sets no mode.
    this.sessions.get(message.id)?.output.clear(message.keepModes === true);
  }

  /** Closes a pane at a client's request, its `close`. */
  close(message: Extract<ClientMessage, { type: "close" }>): void {
    const session = this.sessions.get(message.id);
    if (!session) return;
    this.closePane(session);
  }

  /** Names or colours a pane's tab at a client's request, its `setPane`, and answers it. */
  setPane(socket: WebSocket, message: Extract<ClientMessage, { type: "setPane" }>): void {
    try {
      const { id, name, colour } = message as { id: unknown; name?: unknown; colour?: unknown };
      const session = typeof id === "number" ? this.sessions.get(id) : undefined;
      if (!session) throw new Error(`No pane ${String(id)} is open.`);
      if (session.info.workItemId === null) throw new Error("A sign-in pane has no tab to name or colour.");
      if (name !== undefined && name !== null && typeof name !== "string") throw new Error("A pane's name is a text, or null for none.");
      const given = typeof name === "string" ? name.trim() : name;
      if (typeof given === "string" && given.length > PANE_NAME_CHARS) throw new Error(`A pane's name is ${String(PANE_NAME_CHARS)} characters at most.`);
      if (colour !== undefined && colour !== null && !(TAB_COLOURS as readonly unknown[]).includes(colour)) throw new Error(`A tab's colour is ${TAB_COLOURS.slice(0, -1).join(", ")} or ${String(TAB_COLOURS.at(-1))}, or null for none.`);
      // Nothing is set before every field has been read, so a refusal sets nothing of the message.
      const before = { name: session.info.name ?? null, colour: session.info.colour ?? null };
      if (given !== undefined) session.info.name = given === "" || given === null ? null : given;
      if (colour !== undefined) session.info.colour = colour as TabColour | null;
      // The answer first, so the client that asked knows its request was carried out when the inbox carries the change.
      this.send(socket, { type: "done", requestId: message.requestId });
      if (session.info.name !== before.name || session.info.colour !== before.colour) {
        this.resume.note(session);
        this.broadcastInbox();
      }
    } catch (error) {
      this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    }
  }

  /** Writes what a client typed to a pane's process, its `input`. */
  input(message: Extract<ClientMessage, { type: "input" }>): void {
    this.sessions.get(message.id)?.terminal?.write(message.data);
  }

  /** Takes the size a client gives a pane, its `resize`. */
  resize(message: Extract<ClientMessage, { type: "resize" }>): void {
    const session = this.sessions.get(message.id);
    // A window fits the screen it shows an exited pane on. The pseudo-terminal of a process that exited is closed, and a size set on it throws.
    if (session?.info.alive) session.terminal?.resize(message.cols, message.rows);
    if (session && typeof message.cols === "number" && typeof message.rows === "number") session.size = { cols: message.cols, rows: message.rows };
  }

  /** Delivers an agent's event for a pane, keeps the state it leaves the pane in, and hands the turns its prompt and its turn's end; it gives the prompt's wait for the turn's start snapshot (`daemon.ts#Daemon.agentEvent`). */
  agentEvent(paneId: number, hookName: string, payload: Record<string, unknown>): Promise<void> | undefined {
    const session = this.sessions.get(paneId);
    clearTimeout(session?.silentStart);
    if (session) {
      this.resume.firstEvent(session);
      // The conversation a change of the pane's account and a resume start on, from an event of the pane's own agent that names one: a subagent's event names its `agent_id`, and never moves the pane to the subagent's conversation.
      const subagent = typeof payload.agent_id === "string" && payload.agent_id !== "";
      if (!subagent && typeof payload.session_id === "string" && CONVERSATION_ID.test(payload.session_id)) session.conversation = payload.session_id;
    }
    const held = this.deliverEvent(session, paneId, hookName, payload);
    // The record follows the conversation and the state the event left.
    if (session && this.sessions.get(paneId) === session) this.resume.note(session);
    return held;
  }

  /** Tells every client an agent's event for a pane, keeps the state it leaves the pane in, and hands the turns its prompt and its turn's end; it gives the prompt's wait for the turn's start snapshot. */
  private deliverEvent(session: Session | undefined, paneId: number, hookName: string, payload: Record<string, unknown>): Promise<void> | undefined {
    const event = agentEventFor(hookName, payload);
    if (!event) return undefined;
    const tool = typeof payload.tool_name === "string" ? payload.tool_name : null;
    this.broadcast({ type: "agent", id: paneId, event, tool, at: Date.now() });
    if (!session || !this.reportsState(session.info.kind)) return undefined;
    const held = this.turnBound(session, event);
    const said = agentSaid(hookName, payload);
    const state = agentStateAfter(event, said.questions !== null, session.interrupted);
    if (state === "working") this.followLog(session, payload.transcript_path);
    else this.endLog(session);
    if (state === session.info.state) return held;
    session.interrupted = false;
    session.info.state = state;
    session.info.stateSince = state === null ? null : (this.options.now ?? Date.now)();
    session.info.stateText = cutText(said.text);
    session.info.stateTool = said.tool;
    session.info.stateQuestions = said.questions && said.questions.map(({ asks, options, multiple }) => ({ asks: cutText(asks), options: options.map(({ label, implies }) => ({ label: cutText(label), implies: cutText(implies) })), multiple }));
    this.broadcastInbox();
    return held;
  }

  /** Hands the turns a pane's prompt, in the worktree of its work item, and its turn's end at `Stop` or at the session's own `StopFailure`, and gives the prompt's wait for the start snapshot. */
  private turnBound(session: Session, event: AgentEvent): Promise<void> | undefined {
    const { id, workItemId } = session.info;
    if (event === "turn-end") this.turns.ended(id, "stop");
    if (event === "turn-failed") this.turns.ended(id, "failure");
    if (event !== "prompt" || workItemId === null) return undefined;
    const worktree = this.store.workItem(workItemId)?.item.worktree;
    return worktree === undefined ? undefined : this.turns.started(id, workItemId, worktree);
  }

  /** A pane's name as its turns name it: its tab's name, or its kind's label where the tab has none; null where the daemon lists no such pane. */
  paneName(id: number): string | null {
    const session = this.sessions.get(id);
    if (!session) return null;
    return session.info.name ?? this.options.paneKinds.find((offered) => offered.kind === session.info.kind)?.label ?? session.info.kind;
  }

  /**
   * Changes the account of a pane whose process runs, at a request: the
   * daemon gives the new account's folder the names it lacks, ends the
   * pane's process and waits for its exit, and starts the agent in the same
   * pane under the new account, on the conversation the pane's hook events
   * last named, as a new pane of the work item would be launched now. The
   * pane keeps its id, its tab and what it printed, and nothing the old
   * process's events left. It is refused, with its reason and nothing
   * ended, for a headless session, a sign-in pane, a pane whose kind
   * resumes no conversation, as a shell's, a pane that runs under no account
   * or whose process ended, an account the daemon does not keep or the one
   * the pane runs under, where the two accounts' folders do not keep
   * the same conversations, in which the new one would not find the pane's,
   * and while a change of the pane waits already. It starts nothing where
   * the old process has not exited within the wait an archive takes, which
   * then ends the pane when it exits, and where the pane was closed, its
   * work item archived or removed, the daemon closed or the new account
   * removed while the old process ended.
   */
  async changeAccount(socket: WebSocket, message: Extract<ClientMessage, { type: "changeAccount" }>): Promise<void> {
    try {
      const { id, accountId, headless } = message as { id: unknown; accountId: unknown; headless?: unknown };
      if (typeof id !== "number" || typeof accountId !== "number") throw new Error("A change of account names the pane and the account.");
      if (headless === true) throw new Error("A headless session keeps the account it started under.");
      const session = this.sessions.get(id);
      if (!session) throw new Error(`No pane ${String(id)} is open.`);
      const { info } = session;
      if ((info.signsIn ?? null) !== null) throw new Error("A sign-in pane runs under the account it signs in.");
      if (this.options.paneKinds.find((offered) => offered.kind === info.kind)?.resumes !== true) throw new Error("A shell keeps the environment it started with, so its account is not changed. Open a new pane under the other account.");
      const from = info.accountId ?? null;
      const held = info.workItemId === null ? undefined : this.store.workItem(info.workItemId);
      if (from === null || held === undefined) throw new Error("The pane runs under no account.");
      if (!info.alive) throw new Error("The pane's process has ended, so it has nothing to move to another account.");
      // One change at a time: a second change while the first waits would start a second process on the conversation.
      if (session.replacing) throw new Error("The pane's account is being changed already.");
      const to = this.accountsSubject.accountSetting(accountId) as number;
      if (to === from) throw new Error(`The pane runs under "${this.accountsSubject.accountNamed(to)}" already.`);
      // The new folder is given the person's names first, its link to the conversations among them.
      this.accountsSubject.furnish(to);
      const kept = this.accountsSubject.conversationsOf(from);
      if (kept === null || kept !== this.accountsSubject.conversationsOf(to)) throw new Error(`"${this.accountsSubject.accountNamed(from)}" and "${this.accountsSubject.accountNamed(to)}" do not keep the same conversations, so the pane's conversation would not be found under "${this.accountsSubject.accountNamed(to)}".`);
      session.replacing = true;
      session.terminal?.kill();
      // The wait is bounded as an archive's is, so a process that ignores its hangup leaves no request unanswered.
      let waitTimer: NodeJS.Timeout | undefined;
      const exitedInTime = await Promise.race([session.exited.then(() => true), new Promise<boolean>((resolve) => (waitTimer = setTimeout(() => resolve(false), this.options.endWaitMs ?? END_WAIT_MS)))]);
      clearTimeout(waitTimer);
      session.replacing = false;
      // The process ends the pane when it exits, as any end of it does.
      if (!exitedInTime) throw new Error("The pane's process did not end in time, so its account was not changed. The pane ends once its process exits.");
      // What ended the pane while its process ended: its close, an archive or a removal of its work item, whose end its exit reported, or the daemon's close.
      if (this.closed || session.ended || this.sessions.get(id) !== session) throw new Error("The pane was closed before its account changed.");
      if (!this.accounts.holds(to)) {
        // The account was removed while the process ended: the pane stays ended under its own account and says why.
        this.standsEnded(session, `\r\n[the pane could not start: no account ${String(to)} is kept]\r\n`);
        throw new Error(`No account ${String(to)} is kept.`);
      }
      this.relaunch(session, to, null);
      this.resume.note(session);
      // The answer first, so the client that asked knows the change was carried out when the inbox names the new account.
      this.send(socket, { type: "done", requestId: message.requestId });
      this.broadcastInbox();
    } catch (error) {
      this.send(socket, { type: "error", requestId: message.requestId, message: error instanceof Error ? error.message : String(error) });
    }
  }

  /**
   * Starts the agent again in a pane whose process has ended, in the same
   * pane, under the account `to`, on the conversation its own hook events
   * last named, or anew where they named none, in its folder and at the size
   * a client last gave it, as a new pane of its work item would be launched
   * now. `said`, where given, is printed first, before the agent's first
   * output. Nothing of the old process stays on the pane: its state, its
   * interruption and a log it could not read. Where the agent cannot start,
   * the pane stays ended, says why, and the error is thrown. A change of
   * account and a resume (`daemon-resume.ts#ResumeSubject.resume`) both start
   * the agent through it.
   */
  relaunch(session: Session, to: number | null, said: string | null): void {
    const { info } = session;
    if (info.workItemId === null) throw new Error("A pane of no work item does not start again.");
    Object.assign(info, { accountId: to, state: null, stateSince: null, stateText: null, stateTool: null, stateQuestions: null });
    session.interrupted = false;
    session.logUnread = false;
    if (said !== null) {
      session.output.append(said);
      this.sendOutput(info.id, said);
    }
    try {
      const launch = this.options.commandFor(info.kind, info.id, { ...this.paneStart(info.workItemId, session.cwd, false, this.accountsSubject.foldersOf(to)), ...(session.conversation === undefined ? {} : { resume: session.conversation }) });
      session.terminal = this.spawnPane(launch, session.cwd, session.size);
    } catch (error) {
      this.standsEnded(session, `\r\n[the pane could not start under "${this.accountsSubject.accountNamed(to ?? 0)}": ${error instanceof Error ? error.message : String(error)}]\r\n`);
      throw error;
    }
    info.alive = true;
    session.ended = false;
    this.watchProcess(session);
  }

  /**
   * Lists a pane of a work item again from its record (`pane-records.ts`), as
   * a pane whose process has ended, with its tab's name and colour, its
   * account and its conversation, in the work item's worktree. It has no
   * process and no output, and no client receives it yet. The resume calls
   * it at the daemon's start (`daemon-resume.ts#ResumeSubject.restore`).
   */
  listEnded(record: PaneRecord, cwd: string): Session {
    const id = this.nextId++;
    const session: Session = {
      info: { id, kind: record.kind, alive: false, workItemId: record.workItemId, accountId: record.accountId, signsIn: null, state: null, stateSince: null, stateText: null, stateTool: null, stateQuestions: null, name: record.name, colour: record.colour },
      terminal: null,
      output: new OutputBuffer(this.machine.outputLimit()),
      silentStart: undefined,
      log: undefined,
      logUnread: false,
      interrupted: false,
      exited: Promise.resolve(),
      ended: false,
      cwd,
      size: { cols: 80, rows: 24 },
      conversation: record.conversation,
      replacing: false,
      record: record.id,
      restored: true,
      resumed: undefined,
    };
    this.sessions.set(id, session);
    return session;
  }

  /** Leaves a pane whose process ended for a change of its account ended, with the sentence `said` of why in what it printed, and tells every client. */
  private standsEnded(session: Session, said: string): void {
    session.output.append(said);
    this.sendOutput(session.info.id, said);
    this.broadcastInbox();
    this.checkIdle();
  }

  /** Closes a listed pane, at a client's request or once an add's sign-in kept its account: it leaves the lists, its process is ended where it runs, and every client is told. */
  closePane(session: Session): void {
    // Off the lists first, so the process's end is told to nobody as a session's.
    this.sessions.delete(session.info.id);
    clearTimeout(session.silentStart);
    this.endLog(session);
    session.ended = true;
    if (session.info.alive) session.terminal?.kill();
    this.resume.forget(session);
    this.dropStageOf(session.info.id);
    this.broadcastInbox();
    this.checkIdle();
  }

  /** The worktree of the work item a request names; where it has none to run in (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`), the request is answered with an error. */
  private worktreeFor(socket: WebSocket, requestId: number, workItemId: number): string | undefined {
    const why = this.whyNoRun(workItemId);
    if (why !== null) {
      this.send(socket, { type: "error", requestId, message: why });
      return undefined;
    }
    return this.store.workItem(workItemId)?.item.worktree;
  }

  /**
   * The base a pane's environment names for the chain command: what round
   * 1's target would name for the work item (`chain/standing.ts#roundBase`),
   * which is its base branch where the target line takes the name, and
   * otherwise the commit its work starts from (`baseCommit`). Null where the work item records neither: a launch
   * reads no head, and the chain command then asks for `--base`.
   */
  private paneBase(workItemId: number): string | null {
    const item = this.store.workItem(workItemId)?.item;
    return item === undefined ? null : roundBase(item.baseBranch, item.baseCommit, "") || null;
  }

  /** The route a pane of the work item is started with (`PaneStart.route`): the stored answer, with the day it was given on the person's clock and `in` `pane` where a pane gave it, or null where the work item stores none. */
  private paneRoute(workItemId: number): PaneStart["route"] {
    const route = this.store.workItem(workItemId)?.item.route ?? null;
    return route === null ? null : { route: route.route, destination: route.destination, answered: dayOf(route.answeredAt), ...(route.in === "pane" ? { in: route.in } : {}) };
  }

  /**
   * What a pane of the work item is started with of its issue
   * (`PaneStart.issueRecord`): the issue the daemon last read from the
   * record (`daemon-record.ts#RecordSubject.readRecord`) and the path of `issue.md` in the work item's
   * directory, relative to its worktree, spread into the start. Nothing where
   * that read named no issue, the record being absent or refused, or where no
   * single directory names the work item's branch now.
   */
  private paneIssue(workItemId: number): Pick<PaneStart, "issueRecord"> {
    const item = this.store.workItem(workItemId)?.item;
    const issue = this.recordsRead.get(workItemId)?.issue ?? null;
    if (item === undefined || issue === null) return {};
    const directory = workItemDirectory(item.worktree, item.branch);
    return directory === null ? {} : { issueRecord: { number: issue.number, path: relative(item.worktree, join(directory, ISSUE_FILE)) } };
  }

  /** What a launch of a pane of the work item in `folder` is made from (`PaneStart`), at its start and at a change of its account alike, under the folders of the pane's account as the launch reads them (`AccountsSubject.foldersOf`): the account's folder, and the config folder where it is known; and the ports the work item holds. */
  private paneStart(workItemId: number, folder: string, continueLatest: boolean, folders: { accountDir: string | null; configDir: string | null }): PaneStart {
    return { continueLatest, folder, base: this.paneBase(workItemId), route: this.paneRoute(workItemId), accountDir: folders.accountDir, ...(folders.configDir === null ? {} : { configDir: folders.configDir }), ...this.paneIssue(workItemId), ports: this.store.workItem(workItemId)?.item.ports ?? null };
  }

  /**
   * Starts a pane's process in `cwd`, and sends its output to the client that
   * asked for it. `continueLatest` is true only for a `start` that asked it of
   * a kind that continues. A pane of a kind that declares `accounts` runs
   * under the account `accountFor` gives now from `own`, the pane's own
   * account or null where it names none, the work item's, the repository's
   * and the default, and its start names that account's folder. `commandOf`
   * gives the command of a pane that runs another than its kind's, as a setup
   * pane does, which runs under no account. A sign-in pane, `signsIn`, runs
   * the command `commandOf` gives under the account it signs in, in no work
   * item, and at its process's end the daemon reads the account's login. A
   * launch under an account whose folder the daemon made gives that folder
   * the person's names it lacks first. A pane given `resume`, a
   * conversation's id, starts on that conversation, as a bring-in from the
   * list of a repository's conversations does (`daemon-conversations.ts`).
   */
  startSession(socket: WebSocket, pane: { kind: PaneKind; cols: number; rows: number }, cwd: string, workItemId: number | null, continueLatest = false, own: number | null = null, commandOf?: (id: number) => PaneCommand, signsIn: number | null = null, resume: string | null = null): SessionInfo {
    const id = this.nextId++;
    const held = workItemId === null ? undefined : this.store.workItem(workItemId);
    const accountId = signsIn ?? (commandOf || !held || !this.options.paneKinds.some((offered) => offered.kind === pane.kind && offered.accounts === true) ? null : accountFor(own, held.item, held.repository, this.accounts.defaultId()));
    this.accountsSubject.furnish(accountId);
    const launch = commandOf ? commandOf(id) : workItemId === null ? undefined : this.options.commandFor(pane.kind, id, { ...this.paneStart(workItemId, cwd, continueLatest, this.accountsSubject.foldersOf(accountId)), ...(resume === null ? {} : { resume }) });
    // Only a pane that runs a command of its own opens in no work item.
    if (launch === undefined) throw new Error("a pane opens in a work item");
    const size = { cols: pane.cols, rows: pane.rows };
    const session: Session = {
      info: { id, kind: pane.kind, alive: true, workItemId, accountId, signsIn, state: null, stateSince: null, stateText: null, stateTool: null, stateQuestions: null, name: null, colour: null },
      terminal: this.spawnPane(launch, cwd, size, signsIn === null),
      output: new OutputBuffer(this.machine.outputLimit()),
      silentStart: undefined,
      log: undefined,
      logUnread: false,
      interrupted: false,
      exited: Promise.resolve(),
      ended: false,
      cwd,
      size,
      conversation: resume ?? undefined,
      replacing: false,
      record: undefined,
      restored: false,
      resumed: resume === null ? undefined : { from: "brought in from the list", at: (this.options.now ?? Date.now)() },
    };
    this.sessions.set(id, session);
    this.watchProcess(session);
    this.clients.get(socket)?.add(id);
    this.checkIdle();
    return session.info;
  }

  /** Starts a pane's process with its command in its folder at its size, in the daemon's environment without the variables and the ports of a pane it was started from (`hooks.ts#withoutPaneVariables`) and with the command's own over it, or, where it does not `inherit`, in the command's own alone. */
  private spawnPane({ command, args, env }: PaneCommand, cwd: string, size: { cols: number; rows: number }, inherit = true): TerminalSession {
    // A sign-in pane runs in the cleared environment its command names, as `auth status` and `auth logout` do; the terminal adds its own names.
    return TerminalSession.spawn({ command, args, cwd, cols: size.cols, rows: size.rows, env: inherit ? { ...withoutPaneVariables(process.env), ...env } : env });
  }

  /**
   * Follows the pane's latest process: what it prints is kept for a replay
   * and sent to the clients that receive the pane, and its end is the pane's
   * end, which every client is told of. A process the daemon ended for a
   * change of the pane's account ends nothing of the pane: the next process
   * takes its place.
   */
  private watchProcess(session: Session): void {
    const { terminal } = session;
    if (terminal === null) return;
    const { id, workItemId } = session.info;
    const signsIn = session.info.signsIn ?? null;
    let exited = (): void => {};
    session.exited = new Promise<void>((resolve) => {
      exited = resolve;
    });
    if (this.reportsState(session.info.kind)) session.silentStart = setTimeout(() => this.silentStartOver(session), this.options.silentStartMs ?? SILENT_START_MS);
    const print = (data: string): void => {
      session.output.append(data);
      this.sendOutput(id, data);
    };
    terminal.onData(print);
    terminal.onExit((exitCode, signal) => {
      session.info.alive = false;
      // A turn the process ran ends with it, a process a change of the account ended among them.
      this.turns.ended(id, "pane-ended");
      // The session that told a stage is gone with its process; the lists that follow the exit carry the drop.
      this.dropStageOf(id);
      // A change of the account waits on this exit, unless the pane's close, an archive or a removal ended the pane meanwhile: then the exit is the pane's end.
      if (session.replacing && !session.ended) {
        clearTimeout(session.silentStart);
        this.endLog(session);
        exited();
        return;
      }
      // A setup ends with its pane's process, whether or not the pane is still listed.
      const setupEnded = workItemId !== null && this.setupExited(workItemId, id, exitCode, signal, session.ended);
      // A sign-in ended, however it went, so the account's login is read again, or an add's folder is decided. A daemon that is closing reads nothing.
      if (signsIn !== null && !this.closed) {
        const account = this.accounts.account(signsIn);
        if (account !== undefined)
          void this.accountsSubject.readLogin(account).then(
            (changed) => {
              if (changed) this.accountsSubject.broadcastAccounts();
            },
            (error: unknown) => console.error(`the login of account ${String(signsIn)} was not read: ${error instanceof Error ? error.message : String(error)}`),
          );
        else void this.accountsSubject.endAdd(signsIn, session);
      }
      exited();
      clearTimeout(session.silentStart);
      this.endLog(session);
      session.resumed = undefined;
      // A closed pane is on no list, and its end is no client's news. Its record takes the end's time, unless the daemon is closing: the next daemon then reads the pane as one whose daemon ended first.
      if (this.sessions.get(id) === session) {
        if (!this.closed) this.resume.note(session, (this.options.now ?? Date.now)());
        // The exit line is the session's last output, so a replay of an exited session ends with it and no client writes one of its own.
        print(`\r\n[process exited with code ${exitCode}]\r\n`);
        this.broadcast({ type: "exit", id, exitCode });
        this.broadcastInbox();
      } else if (setupEnded) this.broadcastInbox();
      this.checkIdle();
    });
  }

  /**
   * Starts the pane of a setup that runs a command, in the work item's
   * worktree, of the kind `shell` and at the size the request gives, with the
   * command `setupCommandFor` gives for the ports the work item holds, and
   * records the setup with its pane.
   * The client that asked receives the pane's output. Where the pane cannot
   * start, the setup has failed and says why. A setup that has ended already,
   * by its copy or because its command was not the one shown, and none at
   * all, are recorded as they are.
   */
  startSetup(socket: WebSocket, size: { cols: number; rows: number }, workItemId: number, cwd: string, setup: WorktreeSetup | null): WorktreeSetup | null {
    let recorded = setup;
    const { command } = setup ?? { command: null };
    if (setup?.state === "running" && command !== null) {
      const commandFor = this.options.setupCommandFor ?? ((text: string, id: number, ports: WorkItemPorts | null) => setupPaneCommand(process.env, text, id, null, ports));
      const ports = this.store.workItem(workItemId)?.item.ports ?? null;
      try {
        const info = this.startSession(socket, { kind: "shell", cols: size.cols, rows: size.rows }, cwd, workItemId, false, null, (id) => commandFor(command, id, ports));
        recorded = { ...setup, paneId: info.id };
      } catch (error) {
        recorded = endedSetup(setup, { exitCode: null, failure: `The setup pane could not start: ${error instanceof Error ? error.message : String(error)}` }, (this.options.now ?? Date.now)());
      }
    }
    this.store.setWorkItem(workItemId, { setup: recorded });
    return recorded;
  }

  /**
   * Ends the setup of a work item at the exit of its pane's process, where
   * the setup runs and names that pane, whether or not the pane is still
   * listed: it failed where the daemon ended the pane, and where a signal
   * ended its process, whose exit code then reads 0. A daemon that is
   * closing records nothing, so the next daemon reads the setup as one it
   * stopped. It answers whether it ended one. The store holds the end
   * whether or not its file was written: a pane's exit has no request to
   * answer with the error.
   */
  private setupExited(workItemId: number, paneId: number, exitCode: number, signal: number, ended: boolean): boolean {
    if (this.closed) return false;
    const setup = this.store.workItem(workItemId)?.item.setup;
    if (!setup || setup.state !== "running" || setup.paneId !== paneId) return false;
    try {
      this.store.setWorkItem(workItemId, { setup: endedSetup(setup, { exitCode, failure: ended ? PANE_ENDED : signal !== 0 ? signalEnded(signal) : null }, (this.options.now ?? Date.now)()) });
    } catch (error) {
      console.error(`the end of a setup was not written: ${error instanceof Error ? error.message : String(error)}`);
    }
    this.machine.measureWorktree(workItemId);
    return true;
  }

  /**
   * Lists as waiting a pane that sent no event in the time after its start. A
   * CLI asks its first questions before its session starts and sends no event
   * while it asks, so the missing event is what says the pane waits. No event
   * said anything, so the state keeps no text and no tool. The timer that
   * calls this is cancelled by the pane's first event, its end and its close,
   * so the pane is alive, listed and silent here.
   */
  private silentStartOver(session: Session): void {
    session.info.state = "waiting";
    session.info.stateSince = (this.options.now ?? Date.now)();
    this.broadcastInbox();
  }

  /**
   * Watches the session log at `path` for a working pane, where no watch of
   * that log reads: a watch of another log ends first. A path that is no
   * text starts nothing, and leaves the watch that reads as it is. Each line
   * the log gains is read for the entry of an interrupted turn, and nothing
   * else of it is kept or sent.
   */
  private followLog(session: Session, path: unknown): void {
    if (typeof path !== "string") return;
    if (session.log?.open && session.log.path === path) return;
    session.log?.end();
    session.log = new SessionLogWatch(
      path,
      (line) => {
        if (isInterruptionEntry(line)) this.interruptedTurn(session);
      },
      (error) => {
        if (session.logUnread) return;
        session.logUnread = true;
        console.error(`the session log of pane ${String(session.info.id)} is not read, so its state is what its hook events say: ${error.message}`);
      },
      this.options.sessionLogWaitMs,
    );
  }

  endLog(session: Session): void {
    session.log?.end();
    session.log = undefined;
  }

  /**
   * Lists as waiting a working pane whose session log gained the entry of an
   * interrupted turn, with the interruption's text and no tool, tells every
   * client of the interruption as of an agent's event, and ends the pane's
   * turn as interrupted (`turn-bounds.ts#TurnBounds.ended`). The watch ends
   * with the working state, so the pane is working here.
   */
  private interruptedTurn(session: Session): void {
    this.endLog(session);
    this.turns.ended(session.info.id, "interrupt");
    this.broadcast({ type: "agent", id: session.info.id, event: "interrupted", tool: null, at: Date.now() });
    session.interrupted = true;
    session.info.state = agentStateAfter("interrupted");
    session.info.stateSince = (this.options.now ?? Date.now)();
    session.info.stateText = INTERRUPTED_TEXT;
    session.info.stateTool = null;
    session.info.stateQuestions = null;
    this.resume.note(session);
    this.broadcastInbox();
  }

  private reportsState(kind: PaneKind): boolean {
    return this.options.paneKinds.some((offered) => offered.kind === kind && offered.reportsState);
  }

  private continues(kind: PaneKind): boolean {
    return this.options.paneKinds.some((offered) => offered.kind === kind && offered.continues);
  }
}
