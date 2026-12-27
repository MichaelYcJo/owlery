// The sessions the daemon runs, as its clients read them: a pane's kind
// and the events and the state of its agent, the sessions a person was
// told of before a request that ends them, a pane's tab, and a headless
// session.
import type { Usage } from "./protocol-ledger";
import type { RoleStage } from "./protocol-roles";

/** What a pane runs: the user's login shell, or Claude Code with Owlery's hooks. */
export type PaneKind = "shell" | "claude";

export type AgentEvent =
  | "session-start"
  | "prompt"
  | "tool-start"
  | "tool-end"
  | "tool-failed"
  | "permission"
  | "notification"
  | "turn-end"
  /** The agent's turn ended on an error of its provider before the agent finished, so it waits for the person to ask again. The event's text is the error's. */
  | "turn-failed"
  /** The person interrupted the agent's turn. No hook says so: the daemon reads it from the session's log. */
  | "interrupted";

/** What a session's agent is doing, as the last event of its own says, except that a tool's end after an interruption leaves it waiting. An event of an agent the session started changes nothing of it, but that the pane is `waiting` while such an agent asks the person (`daemon/pane-state.ts`). `waiting` is also what a pane that sent no event in the time after its start is called. */
export type AgentState = "working" | "waiting" | "finished";

/** A kind of pane the daemon offers: the label a person reads, and whether its panes report an agent's state. */
export interface PaneKindInfo {
  kind: PaneKind;
  label: string;
  reportsState: boolean;
  /** Whether a pane of the kind can start on the latest conversation of its folder. A daemon of an earlier build sends no such field, and a client reads its absence as false. */
  continues: boolean;
  /** Whether a pane of the kind is launched under an account, with that account's config folder. A daemon of an earlier build sends no such field, and a client reads its absence as false. */
  accounts?: boolean;
  /** Whether a pane of the kind can start again on its conversation by the conversation's id once its process has ended, and so whether its account can change while it runs, and whether a conversation the agent's CLI keeps can be brought into a work item in a new pane of the kind (`protocol.ts`, `bringIn`). A daemon of an earlier build sends no such field, and a client reads its absence as false. */
  resumes?: boolean;
}

/** Why a pane whose process ended offers no resume: its work item's worktree folder is gone, the branch its work item names is gone, the agent no longer keeps its conversation, or its work item is archived or an archive is under way for it. */
export type ResumeRefusal = "folder-gone" | "branch-gone" | "conversation-gone" | "archived";

/** What a pane whose process ended offers: a resume, with whether work was under way at the pane's end and is cut, the session's own turn or an agent the session started, or why it offers none. */
export type PaneResume = { can: true; cut: boolean } | { can: false; why: ResumeRefusal };

/** The sessions a person was told of before a request that ends them: the panes whose process is alive and the headless sessions that work or wait for the machine, each by its id. */
export interface Running {
  panes: number[];
  headless: number[];
}

/** The colours a person can mark a pane's tab with, in the order the tab's menu offers them. */
export const TAB_COLOURS = ["green", "blue", "pink"] as const;
export type TabColour = (typeof TAB_COLOURS)[number];

/** The longest name a pane's tab takes, in the characters a field counts, once the white space at its ends is taken off. */
export const PANE_NAME_CHARS = 60;

export interface SessionInfo {
  id: number;
  kind: PaneKind;
  alive: boolean;
  /** The work item whose worktree the pane runs in. Null for a sign-in pane (`signsIn`), and for a pane that a daemon of a build before 0.0.2 opened without one. */
  workItemId: number | null;
  /** The id of the account the pane was launched under, `protocol-accounts.ts#SYSTEM_DEFAULT_ID` among them, or null for a pane launched under none: a setup's pane, and a pane of a kind that takes no account. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  accountId?: number | null;
  /** The id of the account whose sign-in the pane runs, or null for every other pane. Such a pane runs under that account and in no work item, so no work item's view and no line of the inbox lists it. The pane an add without a folder starts names the id its folder takes as an account once its sign-in ends with a login, and `accountId` names the same id. A daemon of an earlier build sends no such field, and a client reads its absence as null. */
  signsIn?: number | null;
  /** Null until the agent's first event or until the pane has sent no event for the time after its start the daemon allows, whichever comes first, and always for a kind that reports no state. An exited session keeps its last. */
  state: AgentState | null;
  /** The daemon's clock when the session entered `state`, or when an agent of it asked what the pane waits for. Null where the session has none. */
  stateSince: number | null;
  /** The text the event that began `state` carried: what the agent last said or what it tells the person, 2000 characters of it at most. Null where the event carried none, and where no event began the state. */
  stateText: string | null;
  /** The name of the tool the event that began `state` asks for. Null where the event named none, and where no event began the state. */
  stateTool: string | null;
  /** The questions the event that began `state` asks the person in the agent's own pane, each with the choices the agent offers, and each of their texts 2000 characters at most. Null where that event asked none, and where no event began the state. A daemon of a build before it sends no such field, which a client reads as null. */
  stateQuestions: AskedQuestion[] | null;
  /** The name a person gave the pane's tab, or null where it has none. It lasts as long as the pane, through a change of its account and the end of its process. A daemon of an earlier build sends no such field, and a client reads its absence as a daemon that keeps no name and no colour of a pane. */
  name?: string | null;
  /** The colour a person marked the pane's tab with, or null where it has none. It lasts as the name does, and a daemon of an earlier build sends no such field either. */
  colour?: TabColour | null;
  /** What a pane whose process ended offers, for a kind that declares `resumes` and whose agent's hook events named the pane's conversation. Absent where the pane offers nothing: its process runs, its kind resumes nothing, no conversation of it is known, or its work item is being deleted or its repository is being removed, unless the work item is archived or being archived. A daemon of an earlier build sends no such field. The pane's conversation itself stays in the daemon. */
  resume?: PaneResume | null;
  /** Whether an agent that the pane's session started has not ended (`daemon/pane-agents.ts#PaneAgents.works`), while the pane's process runs: the session's own turn can have ended beside it, so `pane-at-work.ts#paneAtWork` reads it beside `state`. An agent that ended while no turn of the session ran counts until the session's next event, for some seconds at most. Absent where none works, for a kind that reports no state, and from a daemon of an earlier build, which a client reads as none. */
  agentWorks?: true;
}

/** One question an agent asks the person in its own pane, with the choices it offers. */
export interface AskedQuestion {
  asks: string;
  /** The choices in the agent's order, each with what the agent says it leads to, which may be empty. It may hold none. */
  options: { label: string; implies: string }[];
  /** True where the person may choose more than one. */
  multiple: boolean;
}

/** What a headless session is doing: `queued` while it waits for a place under the cap on agents or for the disk to have free what is kept free, with no process, then `working` until its result, then `finished`, or `failed` where it gave none or an error, or was stopped. A session the daemon begins with a place under the cap and enough of the disk free never is `queued`. */
export type HeadlessState = "queued" | "working" | "finished" | "failed";

/**
 * The work item of a headless session the daemon begins for a repository and
 * no work item, as the proposal of a release is, and of its entry of the
 * ledger. No work item carries it, since the daemon counts the ids of work
 * items from 1 (`daemon/repositories.ts`), so a reader that looks the id up
 * finds no work item, as it finds none for a work item that was deleted.
 */
export const NO_WORK_ITEM = 0;

/**
 * One headless session: an agent asked one prompt with no terminal, in a
 * work item's worktree, or in a repository's main checkout for a session of
 * no work item. Its ids are a count of their own, apart from the panes'.
 */
export interface HeadlessInfo {
  id: number;
  /** The work item the session was begun for, or `NO_WORK_ITEM` for a session begun for a repository and no work item. */
  workItemId: number;
  /** What a session of no work item was begun for: the repository, by its id, and the release whose number or settle it judges, by its id, or null for the proposal a person asks before a release opens. A session of a work item has none, and a daemon of an earlier build sends none. */
  begunFor?: { repositoryId: number; releaseId: number | null };
  /** The prompt as it was asked. For a stage of a chain it is the stage's prompt without the diff the agent was given after it. */
  prompt: string;
  state: HeadlessState;
  /** The answer as far as it has arrived, and the whole of it once `finished`. */
  answer: string;
  /** Why the session `failed`, and null in the other two states. */
  error: string | null;
  /** What the turn used, as the result reported it: null until the result, and where the result carried none. */
  usage: Usage | null;
  /** When the session started its run, by the daemon's clock. While it is `queued` it is the time it joined the queue, and its start sets it again. */
  startedAt: number;
  /** When the session joined the queue of the agents. The daemon sends it only on a session that waited, and leaves it out of one that never waited, as a daemon of an earlier build leaves it out of every session. */
  queuedAt?: number | null;
  /** The last of what the agent's process printed on its error stream, once the process has exited; empty until then and where it printed nothing there. */
  errorOutput: string;
  /** What stopped a `failed` session before it ended by itself: its time limit or its budget, or a request, a client's `stopHeadless` or an archive, a delete or a removal that ended it. Null where the session ended by itself or still works. */
  stopped: "limit" | "request" | null;
  /** The role the session was launched as. A daemon before release 0.0.5 also started a session with no role at a person's request, and sends it with null, so a client still reads null as a session of no chain's stage. */
  role: RoleStage | null;
  /** The id of the account the session was launched under, `protocol-accounts.ts#SYSTEM_DEFAULT_ID` among them, or null for a session launched under none, through an adapter that declares no accounts. A daemon of an earlier build sends no such field. */
  accountId?: number | null;
}
