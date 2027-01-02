// The one connector the daemon reaches role sessions through. Each vendor's
// agent has an adapter of this shape, and the events are neutral: nothing an
// adapter reports names its vendor (docs/architecture.md, "Agent adapters" and
// "Rules that keep it portable").

import type { Usage } from "../../shared/protocol-ledger";
import type { RoleStage } from "../../shared/protocol-roles";
import type { ProcessEnd } from "../process-ends";
import type { Stage } from "../workflow";

/** What a call does, as its adapter reads it: it reads or writes the file at a path, runs a command, or does something else. */
export type PermissionAction = "read" | "write" | "run" | "other";

export type RoleEvent =
  // The session's own id, as its agent names it, and the model that answers, or null where the agent named none. Reported once at most, before the session's first `text`, and never by a session whose agent names no id. The id holds no white space and no comma.
  | { type: "session"; id: string; model: string | null }
  // A piece of the agent's answer, in order.
  | { type: "text"; text: string }
  // The end of the turn: the whole answer, or the error's text where `isError`; what the turn used, and null where the agent reported neither a cost nor a model's tokens. `budget` is true where the turn ended because it reached the dollar cap `RoleStart.budgetUsd` gave, which is an error too, and is absent at every other end.
  | { type: "result"; text: string; isError: boolean; usage: Usage | null; budget?: true }
  // What one model call of the turn used, reported as the call ends and before the turn's `result`: one model, with its four counts as they stood at the call's end, and no cost, on the turn and on the model. `converted` is as the adapter reads the session's login. An adapter whose agent does not report a call as it ends reports none. `cacheMs` is how long, in milliseconds, the provider keeps what the call wrote to its cache, the shorter where the call named two lifetimes, and is absent where it wrote nothing there or its agent names no lifetime.
  | { type: "used"; usage: Usage; cacheMs?: number }
  // The agent's process ended, with the code it gave, or by the signal `signal` names, and then `exitCode` is null, since it gave none. `errorOutput` is the last of what it printed on its error stream, and empty where it printed nothing there. Nothing follows it.
  | ({ type: "exit"; errorOutput: string } & ProcessEnd)
  // The agent asks to make one call, and makes none of it before `RoleRun.answer` is called with this `id`. `path` is the file a read or a write names, and null otherwise. `text` is what a person reads of the call: the path, the command, or the call's input, 2,000 characters at most, and a cut text ends with a mark that says so.
  | { type: "permission"; id: string; tool: string; action: PermissionAction; path: string | null; text: string }
  // The agent no longer waits for an answer to the request `id`.
  | { type: "permission-withdrawn"; id: string }
  // The call the request `id` asked for failed, or was refused, as the agent's stream says it. An adapter whose agent does not say so reports none.
  | { type: "call-failed"; id: string }
  // What the agent's stream says of the usage limit of the account the session runs under, each value null where the agent gave none: whether the limit is far (`ok`), near or reached, the part of it used as a fraction from 0 to 1, the time in milliseconds since the epoch at which it resets, and the limit's name where the agent names one.
  | { type: "limit"; status: "ok" | "near" | "reached" | null; used: number | null; resetsAt: number | null; window: string | null };

export interface RoleRun {
  /**
   * Ends the agent's process if it is still running. The promise settles once
   * the process has exited, and a second call returns the same promise.
   */
  stop(): Promise<void>;
  /** The id of the agent's own process, which the daemon reads the resident memory of, or none where the adapter runs no process of its own, as the fake adapter does. */
  readonly pid?: number;
  /** A digest of the rules a role's session was launched under: its rules text, its agent's definition and Owlery's version, so two sessions of one digest were given the same rules. The daemon only compares it with another of the same adapter's. None for a refresh, and where the adapter gives a session no rules it can name. */
  readonly rules?: string;
  /** Answers the request `id`: the call runs, or the agent is told `reason`. An id the run does not wait on is ignored. */
  answer(id: string, answer: { allow: true } | { allow: false; reason: string }): void;
}

/** A feature an adapter can declare: it sets a session's tools by its role, it reports permission requests and takes their answers, it launches a session under the account whose config folder it is given, it starts the short session that refreshes an account's usage (`refresh`), and its sessions hand over `limit` events of the account they run under. */
export type RoleFeature = "role-tools" | "permission-requests" | "accounts" | "limit-refresh" | "limits";

/** What a session is started with (`RoleAdapter.start`). */
export interface RoleStart {
  prompt: string;
  cwd: string;
  role?: RoleStage;
  accountDir?: string;
  refresh?: true;
  commands?: { write: readonly string[]; refuse: readonly string[]; unread: readonly string[]; again: readonly string[]; own: readonly string[] };
  scratch?: string;
  model?: string | null;
  stage?: Stage;
  /** The most the session's turn may spend, in US dollars: a number above 0, which the daemon gives only a role's session. The agent ends the turn once its spend reaches it (`result`'s `budget`), so the turn passes it by what its last call cost. An adapter that cannot hold it starts the session without it. */
  budgetUsd?: number;
  /** The conversation a role's session goes on with, by its id, and what the conversation's earlier starts used together, or null where they reported nothing, which the daemon gives only through an adapter that has `rulesOf`. The session keeps the conversation's id, and what the adapter reports of it, its `result`'s usage among it, is this start's alone, whatever its agent counts. A conversation the agent no longer finds ends the turn with the agent's own error. */
  resume?: { conversation: string; used: Usage | null };
}

export interface RoleAdapter {
  readonly name: string;
  /** The features this adapter supports. The daemon starts a role session only through an adapter that declares `role-tools` and `permission-requests`, and starts no session with no role but a refresh; `accounts` decides only whether a session is given its account's folder, `limit-refresh` whether the daemon starts a refresh through it, and `limits` only what the daemon tells a window of whether usage values come at all (`handsLimits`). */
  readonly features: readonly RoleFeature[];
  /**
   * Starts one session that answers `prompt` in the folder `cwd`, and reports
   * its events to `listener`, none of them before the promise resolves. With
   * `role`, the session is launched as that role at that stage, with whatever
   * the adapter's agent takes a role through; without it the session has no
   * role, which the daemon asks only for a refresh. With `accountDir`, which
   * the daemon gives only an adapter that declares `accounts`, the session
   * runs under the login that config folder holds. With `refresh`, which the
   * daemon gives only an adapter that declares `limit-refresh` and never with
   * a role, the session holds no tool, takes one turn and writes no
   * transcript, and is started only for the `limit` events its stream hands
   * over. `commands`, which the daemon gives with every role and never with
   * a refresh, are the absolute folders the session's commands may write in
   * (`write`) and are refused (`refuse`), the folders and files they read
   * nothing of (`unread`) and those of them they read again (`again`), each
   * a path or a pattern, and the session's worktree and its repository's git
   * folder (`own`): an adapter that launches a role runs its commands in
   * the operating system's sandbox, which lets them write in the `write`
   * folders and never in the `refuse` ones, refuses them the adapter's own
   * folders as well, and refuses them every read in the `unread` places,
   * in those where the adapter's agent keeps the person's login and in those
   * where the person's login shell moves one
   * (`../credential-places.ts#movedPlaces`), which the adapter adds, but in
   * the `again` places, in `scratch`, in an `own` folder that such a place
   * holds, and in what its agent itself has each command read first, such as
   * Claude Code's snapshot of the person's shell setup in the session's
   * config folder; one that cannot, or that is given a role with no
   * `commands`, starts no session. `scratch`, which the daemon gives
   * where the role's commands write in a scratch folder of the session's
   * own, is that folder, which the session's file tools reach as well.
   * `model`, which the daemon gives with a role where the order of
   * precedence names one (`stage-models.ts#modelFor`), is the model the
   * session is launched on, and null the agent's own default; absent, the
   * adapter launches the role on the model its stage names. `stage`, which
   * the daemon gives with a role where it read the work item's workflow
   * (`workflow-choice.ts#workItemWorkflow`), is the role's stage in that
   * workflow: the adapter launches the role as that stage's agent, with its
   * documents, a document of the repository's own as the stage holds its
   * text, and where `model` is absent on its model. Absent, an adapter that
   * launches a role reads the role's stage from its own bundle's workflow,
   * the Owl Chain's. The stage names no tool and no place: the tools and the
   * places are the role's grant's whatever the stage holds. The promise
   * rejects, with a message a person can read, where no session started.
   */
  start(options: RoleStart, listener: (event: RoleEvent) => void): Promise<RoleRun>;
  /**
   * The digest of the rules a start as `role` at `stage` would be launched
   * under now, as `RoleRun.rules` names it once one has started, so the
   * daemon knows before a start whether an earlier session ran under the same
   * ones. `stage` is as `RoleStart.stage` gives it. Null where the adapter
   * could not read the rules, whose start then says why, and where it was
   * given no version of Owlery's for the digest to cover. It starts nothing
   * and writes no file. An adapter without it goes on with no conversation of
   * a role's session, and the daemon starts each stage through it on a new
   * one.
   */
  rulesOf?(role: RoleStage, stage?: Stage): string | null;
  /**
   * What a person should know of the adapter's agent before any session
   * starts, as a sentence a window shows as it is, or null where there is
   * nothing to say. It is read anew at each call, and it does not reject.
   */
  notice(): Promise<string | null>;
  /**
   * The config folder the agent's default login lives in, which a session
   * given no account's folder runs under, as the adapter last found it, or
   * null where it has found none yet. It answers at once and starts no
   * search: the daemon reads it where it launches a pane and where it reads
   * a repository's settings, and asks `notice` at its start, which has the
   * adapter look its agent up. An adapter with no such answer is read as one
   * that has found none.
   */
  defaultLoginFolder?(): string | null;
  /**
   * The file of the user's own CLI, where an alias of the person's login
   * shell named it at the last lookup that answered, which a pane then starts
   * in place of the CLI's name: the shell a pane's line runs in runs no alias.
   * Null before a lookup has answered, where the shell found the CLI on its
   * `PATH`, and where the file is one the person can run no more.
   */
  aliasedCli?(): string | null;
  /**
   * The real path of the folder the agent keeps the conversations of the
   * config folder `folder` in, or null where the folder holds none. Two
   * config folders whose answers are one keep the same conversations, so a
   * conversation of one is resumed under the other. It reads the path alone
   * and nothing inside it. An adapter without it keeps no conversation two
   * folders share.
   */
  conversationsOf?(folder: string): string | null;
  /**
   * What the adapter's agent does with an account's config folder: lends a
   * folder the daemon made what belongs to the person, signs a folder in and
   * out, and says whether a login stands in it. The daemon calls it only for
   * an account's folder and reads no file of the folder itself. An adapter
   * without it signs no account in, and the daemon makes no account's folder
   * for it.
   */
  readonly logins?: AccountLogins;
  /**
   * The conversations that run now under the config folder `folder`, as the
   * agent's own live listing names them: each conversation's id, and the id
   * of the process that runs it, or null where the listing names none. It
   * starts no session and writes no file of the folder. It rejects, with a
   * sentence a person reads, where the agent cannot say. An adapter without
   * it cannot tell, and the daemon resumes no conversation through it.
   */
  runningConversations?(folder: string): Promise<RunningConversation[]>;
  /**
   * Whether the config folder `folder` keeps the conversation `conversation`,
   * named by its id, so a session started under the folder on that id finds
   * it, and with `writtenBy`, a time on the daemon's clock, whether it keeps
   * the conversation with nothing written to it after that time. It reads
   * whether the conversation stands and when it was last written, and nothing
   * of what it holds, answers at once and does not throw. An adapter without
   * it is read as keeping every conversation it is asked of, and as one that
   * cannot tell when any was written, so no role's session goes on with one.
   */
  keepsConversation?(folder: string, conversation: string, writtenBy?: number): boolean;
  /**
   * The conversations the config folder `folder` keeps, as the agent keeps
   * them there: each by its id, with the time its file was last written, and,
   * where the adapter could read it, the folder and the branch its newest
   * line naming a folder names, and its title or else its first prompt. It
   * reads no more than a bounded part at each conversation's start and end,
   * so a long one is never read whole, writes no file of the folder, leaves
   * out a subagent's conversation, and does not reject: a folder it cannot
   * read keeps none. An adapter without it lists nothing.
   */
  listConversations?(folder: string): Promise<KeptConversation[]>;
  /**
   * What the conversation `conversation`, which the config folder `folder`
   * keeps, says it used, read from the agent's own log of it once the process
   * that ran it has ended. `converted` is what the usage is marked with, since
   * a log names no login. Null where the log is not found, cannot be read,
   * holds a line of its usage in no form the adapter knows, or holds no
   * usage. It opens the log for reading alone, keeps no text of it and does
   * not reject. An adapter without it gives nothing to read.
   */
  loggedUsage?(folder: string, conversation: string, converted: boolean): Promise<LoggedUsage | null>;
}

/**
 * What an agent's log of a conversation says it used
 * (`RoleAdapter.loggedUsage`). `conversation`: the agent's own total stands
 * after the last model call of the log, so the usage is the whole
 * conversation's, every start of it, with the costs the agent computed, and
 * is a guess where the total says it holds a model of no known price.
 * `calls`: model calls follow the newest total, or no total stands, so the
 * usage is the sum of those calls by model, with no cost.
 */
export interface LoggedUsage {
  of: "conversation" | "calls";
  usage: Usage;
}

/** A conversation a config folder keeps (`RoleAdapter.listConversations`): its id and the daemon's clock when its file was last written; where the adapter read it, the folder and the branch it last named, null where it named none, and its title or else its first prompt, null where it holds neither; and where it could not, `read` false alone. */
export type KeptConversation = { conversation: string; lastAt: number } & ({ read: true; folder: string; branch: string | null; title: string | null } | { read: false });

/** A conversation that runs now under a config folder (`RoleAdapter.runningConversations`): its id, and the id of the process that runs it, or null where the agent names none. */
export interface RunningConversation {
  conversation: string;
  pid: number | null;
}

/** Whether a login stands in a config folder, the daemon's clock at which it is expected to end, or null where the agent named no end, and the name the agent gives the login, as an email, or null where no login stands or the agent names none. */
export interface LoginStatus {
  signedIn: boolean;
  loginEndsAt: number | null;
  name: string | null;
}

/** The process a sign-in pane runs: the file to execute, its arguments, the whole environment it is given, to which the terminal adds only its own names, and the folder it starts in, or the config folder where it names none. */
export interface LoginCommand {
  command: string;
  args: string[];
  env: Record<string, string>;
  cwd?: string;
}

/** An adapter's part of the accounts the daemon keeps, each named by its config folder. */
export interface AccountLogins {
  /**
   * Gives a folder the daemon made for an account what belongs to the person
   * in the agent's default login, as the adapter's agent shares it, such as
   * the person's own files or an answer the person gave the agent once, and
   * adds only what the folder lacks. It writes nothing into the default
   * login's folder, does nothing while the adapter has not found that
   * folder, and does not throw: what it cannot give stays missing until the
   * next call.
   */
  furnish(folder: string): void;
  /** The process of a pane in which the person signs the folder in, through the agent's own sign-in. It rejects, with a sentence a person reads, where the adapter cannot find its agent. */
  signIn(folder: string): Promise<LoginCommand>;
  /** Whether a login stands in the folder, and the name the agent gives it. It rejects, with a sentence a person reads, where the agent could not say. */
  status(folder: string): Promise<LoginStatus>;
  /** Signs the folder out, through the agent's own command. It rejects, with a sentence a person reads, where the agent did not. */
  signOut(folder: string): Promise<void>;
}
