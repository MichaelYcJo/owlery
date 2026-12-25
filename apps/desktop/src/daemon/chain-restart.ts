// How a chain that rests, or that the daemon's end cut, starts again, decided
// from what the chain's start (`daemon-chain-start.ts#ChainStartSubject`)
// reads: whether a chain that rests in the state asked is started again, the
// chain stored where a start again is refused, which rests `parked` where its
// own open questions refuse the start of a chain the daemon's end cut or one
// that was parked, and what a stage the daemon's end cut is owed at the next
// start: whether its process is ended, which
// ledger entry is written for it, and that it keeps neither its process id
// nor its session. Each function takes what the subject read, and each later
// read or act as a function it calls at the point and in the order the
// subject took it before the decisions stood here. None of them writes the
// store or the ledger, signals a process or starts a chain: the subject keeps
// `endCut`'s read of `ps` and its signals, the read of a session's log, the
// ledger's read and write, the store's writes, the reads of the daemon's
// close and of `whyNoRun`, the start, and their order.
import type { Chain, ChainStage, ChainStageKind } from "../shared/protocol-chain";
import type { LedgerEntry } from "../shared/protocol-ledger";
import { DAEMON_ENDED } from "./chain/store";
import { BATCH_WAITS, QUESTIONS_WAIT } from "./chain-start-refusal";
import { failureAlone } from "./chain/taken-back";
import type { LoggedUsage } from "./adapters/adapter";
import { PARKED_SAYS, cutNotResumedSays, notResumedSays, notRestartedSays, usageNotResumedSays } from "./chain/says";
import { cutUsage } from "./stopped-usage";

/** A work item as the start again of its chain reads it, each member as `repositories.ts#StoredWorkItem` holds it. */
export interface RestartedItem {
  chain: Chain | null;
  pullRequest: { state: string } | null;
}

/**
 * Whether a chain that rests in the state `from` is started again: a
 * `parked` one, and a `rested` one that rests at the end of its route
 * (`Chain.atEnd`) and whose pull request did not merge, since a merged pull
 * request leaves no step of the route to run. A chain in any other state, a
 * `rested` one that rests before the end of its route, and a work item the
 * daemon does not keep are left as they are.
 */
export function restartsFrom(item: RestartedItem | undefined, from: "parked" | "rested"): boolean {
  if (item?.chain?.state !== from) return false;
  return from !== "rested" || (item.chain.atEnd === true && item.pullRequest?.state !== "merged");
}

/** How a chain was started again: from a park, from a rest at the end of its route, after the daemon's end cut it, or from a rest on its account's usage limit once nothing held it. */
export type RestartedFrom = "parked" | "rested" | "cut" | "usage";

/**
 * The chain stored where its start again is refused: `stopped`, with the
 * sentence of how it was started again and the refusal
 * (`chain/says.ts#notResumedSays`, `#notRestartedSays`, `#cutNotResumedSays`,
 * `#usageNotResumedSays`)
 * and the daemon's time, and the rest of the chain as it stands. A chain the
 * daemon's end cut, or one that was parked, whose start its own open
 * questions refuse, of its batch or not
 * (`chain-start-refusal.ts#BATCH_WAITS`, `#QUESTIONS_WAIT`), is stored
 * `parked` in place of `stopped`, with `chain/says.ts#PARKED_SAYS`, so the
 * answers to those questions start it: the cut one as it would rest had
 * nothing cut it, and the parked one where the person answered one kind of
 * its questions and the other stands open. Null where
 * the work item holds no chain, and the time is read only where one is
 * stored.
 */
export function restartStopped(chain: Chain | null | undefined, from: RestartedFrom, why: string, now: () => number): Chain | null {
  if (!chain) return null;
  if ((from === "cut" || from === "parked") && (why === BATCH_WAITS || why === QUESTIONS_WAIT)) return { ...chain, state: "parked", says: PARKED_SAYS, since: now() };
  const says = from === "parked" ? notResumedSays(why) : from === "rested" ? notRestartedSays(why) : from === "usage" ? usageNotResumedSays(why) : cutNotResumedSays(why);
  return { ...chain, state: "stopped", says, since: now() };
}

/** The stage a chain stored `stopped` was cut in by the daemon's end: its newest, where the store's load read it as failed with `chain/store.ts#DAEMON_ENDED`, whether or not a clause that names a copy follows it (`chain/taken-back.ts#failureAlone`), and it has no end; undefined otherwise. */
export function cutStage(chain: Pick<Chain, "stages"> | null | undefined): ChainStage | undefined {
  const cut = chain?.stages.at(-1);
  return cut !== undefined && cut.state === "failed" && failureAlone(cut.failure) === DAEMON_ENDED && cut.endedAt === null ? cut : undefined;
}

/** Whether a cut stage's process is ended: where the stage stored a process id, its end is asked (`ChainStartSubject.endCut`), and it gives whether the group was signalled; where it stored none, nothing is ended and nothing is asked. */
export async function cutEnded(cut: Pick<ChainStage, "pid" | "startedAt">, end: (pid: number, startedAt: number) => Promise<boolean>): Promise<boolean> {
  return cut.pid === undefined ? false : end(cut.pid, cut.startedAt);
}

/** The pair of `shared/protocol-roles.ts#ROLE_STAGES` each kind of a chain's stage runs, the broad gate's own, or undefined for the pull request stage, which no ledger entry names: what a cut stage's entry names. */
export const LEDGER_STAGES: Record<ChainStageKind, LedgerEntry["stage"] | undefined> = {
  route: { role: "orchestrator", stage: "judgment" },
  frame: { role: "framer", stage: "frame" },
  build: { role: "crafter", stage: "build" },
  round: { role: "proofer", stage: "round" },
  "fix-pass": { role: "crafter", stage: "fix-pass" },
  judgment: { role: "orchestrator", stage: "judgment" },
  ruling: { role: "orchestrator", stage: "judgment" },
  gate: { role: null, stage: "gate" },
  inspection: { role: "inspector", stage: "inspection" },
  "pull-request": undefined,
};

/**
 * The ledger entry written for a cut stage, or null where none is owed: a
 * stage of a kind a ledger entry names, of which the ledger holds no entry
 * of the same kind, round and start, as after a crash, is given one with
 * `state` `failed` and `stopped` `daemon`, ending at the daemon's
 * time where its process was ended, and at its start where none was. A stage
 * that stored its session (`ChainStage.session`) has an entry that names the
 * session and its account, names the session as the conversation it went on
 * with where an earlier entry of the work item names it too, and holds what
 * the session's log says it used (`stopped-usage.ts#cutUsage`), read once
 * its process was ended. A stage that stored none, and a log that gives
 * nothing or whose read fails, leaves the entry with no usage. The
 * work item's entries are read whether or not the kind names an entry, the
 * time only where an entry is written of a process that was ended, and the
 * log only where an entry is written of a session.
 */
export async function cutEntry(cut: Pick<ChainStage, "kind" | "round" | "startedAt" | "session">, item: { workItemId: number; repo: string; branch: string | null }, reads: { entries: () => readonly LedgerEntry[]; ended: boolean; now: () => number; logged: (session: NonNullable<ChainStage["session"]>) => Promise<LoggedUsage | null> }): Promise<LedgerEntry | null> {
  const stage = LEDGER_STAGES[cut.kind];
  const entries = reads.entries();
  const entered = entries.some((entry) => entry.chain?.kind === cut.kind && entry.chain.round === cut.round && entry.startedAt === cut.startedAt);
  if (stage === undefined || entered) return null;
  const entry: LedgerEntry = { workItemId: item.workItemId, repo: item.repo, branch: item.branch, stage, chain: { kind: cut.kind, round: cut.round }, startedAt: cut.startedAt, endedAt: reads.ended ? reads.now() : cut.startedAt, state: "failed", stopped: "daemon", usage: null, account: null, model: null };
  const { session } = cut;
  if (session === undefined) return entry;
  const earlier = entries.filter((each) => each.session === session.id);
  const logged = await reads.logged(session).catch(() => null);
  return { ...entry, usage: cutUsage(logged, earlier), account: session.account, session: session.id, resumed: earlier.length === 0 ? null : session.id };
}

/** The chain stored after a cut stage's process is ended or found another's, so the stage keeps neither its process id nor its session (`bare`, `daemon-chain-start.ts#withoutProcess`): null where the stage stored neither, which owes no write, or the work item holds no chain. The write is no stop of the chain, which keeps its request. */
export function withoutCutLive(chain: Chain | null | undefined, cut: ChainStage, bare: (stage: ChainStage) => ChainStage): Chain | null {
  if ((cut.pid === undefined && cut.session === undefined) || !chain) return null;
  return { ...chain, stages: chain.stages.map((each) => (each === cut ? bare(cut) : each)) };
}
