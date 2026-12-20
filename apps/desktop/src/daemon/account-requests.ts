// An account's requests, decided from the message and what the daemon holds:
// what runs under an account as a person reads it, the refusals of a
// removal's message, of System default, of an id not kept and of an account
// something runs under, and the refusals of an add's message and of an
// adapter that signs no account in. The accounts' subject
// (`daemon-accounts.ts#AccountsSubject.removeAccount`, `#addAccount` and
// `#refreshUsage`) calls them where it checked before the decisions stood
// here, and keeps the store, the sign-out, the folder it makes, the sign-in
// pane and the messages, in their order. A refusal is thrown as an error
// whose message is the sentence the client is sent, and nothing here reads a
// file, the store or the adapter.
import { SYSTEM_DEFAULT_ID, SYSTEM_DEFAULT_NAME } from "../shared/protocol-accounts";
import { NO_WORK_ITEM, type PaneKindInfo } from "../shared/protocol-sessions";
import type { AccountsHeadless, AccountsPane } from "./daemon-accounts";

/** What runs under an account that `runningUnder` reads: the panes, the headless sessions, and whether a refresh of its usage runs. */
export interface RunningReads {
  panes: Iterable<AccountsPane>;
  headless: Iterable<AccountsHeadless>;
  refreshing: boolean;
  /** The kinds of pane the daemon offers, whose label names a pane. */
  kinds: readonly PaneKindInfo[];
  /** The title of a work item, empty where the store holds none or the id is null. */
  titleOf: (workItemId: number | null) => string;
}

/**
 * What runs under an account now, each as a person reads it, in this order:
 * each live pane under it, its sign-in pane as "its sign-in pane" and any
 * other by its kind's label and its work item's title; each headless session
 * under it that works or waits for the machine, by its role and its work
 * item's title, or for a session of no work item, by its role and the words
 * that say it belongs to none, with no title read; and a refresh of its
 * usage that runs.
 */
export function runningUnder(id: number, reads: RunningReads): string[] {
  const panes = [...reads.panes]
    .filter(({ info }) => info.alive && info.accountId === id)
    .map(({ info }) => (info.signsIn === id ? "its sign-in pane" : `the ${reads.kinds.find((offered) => offered.kind === info.kind)?.label ?? info.kind} pane in "${reads.titleOf(info.workItemId)}"`));
  const headless = [...reads.headless].filter(({ info }) => (info.state === "working" || info.state === "queued") && info.accountId === id).map(({ info, role }) => (info.workItemId === NO_WORK_ITEM ? `the ${role.role}'s session outside any work item` : `the ${role.role}'s session in "${reads.titleOf(info.workItemId)}"`));
  return [...panes, ...headless, ...(reads.refreshing ? ["a refresh of its usage"] : [])];
}

/**
 * The account a removal names, or its first refusal, in this order: a
 * message whose id is no number, System default, which is never removed, and
 * an id the store keeps no account under, which `account` reads last.
 */
export function removalAsked<A>(id: unknown, account: (id: number) => A | undefined): { id: number; account: A } {
  if (typeof id !== "number") throw new Error("An account is named by its id.");
  if (id === SYSTEM_DEFAULT_ID) throw new Error(`${SYSTEM_DEFAULT_NAME} is never removed.`);
  const held = account(id);
  if (held === undefined) throw new Error(`No account ${String(id)} is kept.`);
  return { id, account: held };
}

/** Refuses a removal of the account named `name` while anything runs under it, naming each in its order. */
export function checkNothingRunsUnder(name: string, running: readonly string[]): void {
  if (running.length > 0) throw new Error(`"${name}" is not removed while something runs under it: ${running.join("; ")}.`);
}

/** The fields of a client's `addAccount` the decision reads, each as the client sent it. */
export interface AddMessage {
  folder?: unknown;
  cols?: unknown;
  rows?: unknown;
}

/** The sentence of an add whose message is not the protocol's. */
const ADD_SHAPE = "An account is added with the absolute path of its folder where the person hands one over, and otherwise with the size of its sign-in pane.";

/**
 * What a client's `addAccount` asks, or its first refusal: a folder the
 * person hands over, where it names one, which is to be a text; otherwise a
 * folder the daemon makes, which takes the size of its sign-in pane and an
 * adapter that signs an account in, `logins`, given back so the subject reads
 * it no more. The folder handed over is the store's to refuse
 * (`accounts.ts#AccountStore.handedPath`).
 */
export function addAsked<L>(message: AddMessage, logins: L | undefined): { folder: string } | { cols: number; rows: number; logins: L } {
  const { folder, cols, rows } = message;
  if (folder !== undefined) {
    if (typeof folder !== "string") throw new Error(ADD_SHAPE);
    return { folder };
  }
  if (typeof cols !== "number" || typeof rows !== "number") throw new Error(ADD_SHAPE);
  if (logins === undefined) throw new Error("This agent signs no account in here, so Owlery makes no folder for one. Use an existing folder.");
  return { cols, rows, logins };
}
