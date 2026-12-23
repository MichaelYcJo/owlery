// The hold on a chain's stage near the usage limit of the account the
// stage's session would run under, decided from values alone: whether the
// values the daemon keeps of that account hold the stage, which of them hold
// it, the time at which every one of them has reset, the sentence the chain
// rests with, and whether a stage whose session ended other than finished,
// and that no person, no time limit and no budget stopped, ended at that
// limit, with the clause and the sentence such an end is said in, and what a
// chain that rests on the hold owes when the hold is read again, whether a
// stored chain rests on it, and how long a person's "Start now" lasts. It reads no
// file and starts nothing: the chain's stage
// (`daemon-chain-stage.ts#ChainStageSubject.runStage`) reads the values, the
// threshold and the clock, and throws the rest (`UsageHeld`), which the
// chain's run takes (`daemon-chain-run.ts#ChainRunSubject.runChain`), and the
// hold's turn (`daemon-usage-hold.ts#UsageHoldSubject`) starts a chain or
// writes it again.
import { type AccountLimit, shareWords, timeWords, windowWords } from "../shared/protocol-accounts";
import type { Chain, ChainStageKind } from "../shared/protocol-chain";
import { stageName } from "./chain/says";

/** What the hold reads of the account a stage's session would run under, or ran under: its name, the last limit value of each of its windows (`Account.limits`), and whether its latest turn was billed to an API key (`Account.keyed`). */
export interface HeldAccount {
  name: string;
  limits: readonly AccountLimit[];
  keyed?: boolean | null;
}

/** What holds a stage: the values that hold it, in the order the account keeps them, the daemon's clock at which every one of them has reset, the latest of their reset times (`Chain.resumesAt`), and the chain's sentence. */
export interface Hold {
  values: AccountLimit[];
  resumesAt: number;
  says: string;
}

/**
 * The rest of a chain on its account's usage limit: its message is the
 * chain's sentence, and `resumesAt` the daemon's clock at which the chain may
 * go on (`Chain.resumesAt`). The chain's stage throws it before it lists a
 * stage that a value holds, and after a stage that ended at the limit, and
 * the chain's run rests `rested` on it with `waits: "usage"`.
 */
export class UsageHeld extends Error {
  constructor(
    says: string,
    readonly resumesAt: number,
  ) {
    super(says);
  }
}

/**
 * Whether a value holds a stage at the daemon's clock `now`, under the
 * threshold `threshold`, a whole percent: its reset time is later than `now`,
 * and either its share is at the threshold or above, or the agent named the
 * limit reached. Within a window, before its reset time, use only adds to the
 * share, so a value of any age is the least the share is now. A value whose
 * reset time has passed is read as none, and a value with no reset time holds
 * nothing, since nothing would start the chain again by itself.
 */
export function holds(limit: AccountLimit, threshold: number, now: number): boolean {
  if (limit.resetsAt === null || limit.resetsAt <= now) return false;
  return limit.status === "reached" || (limit.used !== null && limit.used >= threshold / 100);
}

/**
 * What holds a stage whose session would run under `account`, at the
 * daemon's clock `now` and under the threshold `threshold`, a whole percent:
 * each value of the account that `holds`, the latest of their reset times,
 * and the chain's sentence (`heldSays`). Nothing holds where the daemon keeps
 * no such account, where the account's latest turn was billed to an API key,
 * which has no usage limit, where the role adapter hands over no limit values
 * (`handsLimits`), and where no value of the account holds.
 */
export function usageHold(account: HeldAccount | undefined, handsLimits: boolean, threshold: number, now: number): Hold | null {
  if (account === undefined || !handsLimits || account.keyed === true) return null;
  const values = account.limits.filter((limit) => holds(limit, threshold, now));
  if (values.length === 0) return null;
  const resumesAt = Math.max(...values.map((limit) => limit.resetsAt ?? now));
  return { values, resumesAt, says: heldSays(account.name, values, resumesAt, now) };
}

/**
 * What the hold's turn (`daemon-usage-hold.ts#UsageHoldSubject`) owes a
 * chain that rests on the hold, read again with what holds it now (`hold`,
 * `usageHold`'s answer): `starts` where nothing holds it any more; the
 * sentence and the time to rest with again where a value still holds and the
 * time every such value has reset is another than the chain's
 * (`Chain.resumesAt`), as where another value holds past it, or where only
 * the sentence is another, as a share read again gives; and nothing where
 * both are the chain's. A chain whose newest stage ended at the usage limit
 * keeps its sentence, which names that end, until the time is another.
 */
export function heldAgain(resting: Pick<Chain, "says" | "resumesAt" | "stages">, hold: Hold | null): "starts" | { says: string; resumesAt: number } | null {
  if (hold === null) return "starts";
  const limitEnded = resting.stages.at(-1)?.reached === "usage";
  if (hold.resumesAt === resting.resumesAt && (limitEnded || hold.says === resting.says)) return null;
  return { says: hold.says, resumesAt: hold.resumesAt };
}

/** Whether a stored chain rests on its account's usage limit: before a stage a value held, or after a stage that ended at the limit. A chain the limit stopped, since the agent named no reset time, does not. */
export function restsOnLimit(chain: Pick<Chain, "state" | "waits"> | null | undefined): boolean {
  return chain?.state === "rested" && chain.waits === "usage";
}

/** Why a run of a chain reads no hold: a person's "Start now" started it (`press`), or it is the run `pastHoldAfter` keeps the press for (`next`). */
export type PastHold = "press" | "next";

/**
 * What a person's "Start now" still gives a chain once one of its runs has
 * ended (H2 of #1738), where `past` is what that run held of it, if
 * anything: the next run too, where the press started this one, it started
 * no session (`sessions`) and it came to rest at the end of its route
 * (`atEnd`, `Chain.atEnd`), as one whose records owe nothing until the watch
 * hands a merge of the base over; and nothing otherwise.
 */
export function pastHoldAfter(past: PastHold | undefined, ran: { sessions: boolean; atEnd: boolean }): PastHold | null {
  return past === "press" && !ran.sessions && ran.atEnd ? "next" : null;
}

/** A value that holds, in words: its window as the usage panel names it (`windowWords`), and its share where the agent gave one, or that its limit is reached. */
function valueWords(limit: AccountLimit): string {
  const reached = limit.status === "reached";
  if (limit.used === null) return `${windowWords(limit.window)} reached`;
  return `${windowWords(limit.window)} at ${shareWords(limit.used)}${reached ? ", reached" : ""}`;
}

/** The sentence of a chain a value of its account's usage limit holds before a stage: the account, each window that holds it with its share, and when every one of them has reset. */
export function heldSays(account: string, values: readonly AccountLimit[], resumesAt: number, now: number): string {
  const each = values.map(valueWords).join(" and ");
  return `The chain waits for the usage limit of ${account}: ${each}. It goes on once ${values.length === 1 ? "it resets" : "each has reset"}, ${timeWords(resumesAt, now)}.`;
}

/**
 * The value that says a stage's session ended at its account's usage limit,
 * where the session ended other than finished and no person, no time
 * limit and no budget stopped it, which the caller reads before it asks
 * (`daemon-chain-stage.ts#ChainStageSubject.runStage`): of the values the
 * account keeps at the stage's end, one in which the agent named the limit
 * reached and that arrived at or after `startedAt`, the stage's start. Of several
 * such values, the one with no reset time, since nothing would start the
 * chain again after it, and otherwise the one that resets last. None where
 * no such value stands, and where the role adapter hands over no limit
 * values (`handsLimits`).
 */
export function limitEnd(limits: readonly AccountLimit[], startedAt: number, handsLimits: boolean): AccountLimit | null {
  if (!handsLimits) return null;
  const reached = limits.filter((limit) => limit.status === "reached" && limit.at >= startedAt);
  if (reached.length === 0) return null;
  return reached.find((limit) => limit.resetsAt === null) ?? reached.reduce((last, limit) => ((limit.resetsAt ?? 0) > (last.resetsAt ?? 0) ? limit : last));
}

/** Why a stage that ended at the usage limit of `account` is listed `failed` (`ChainStage.failure`): the account, and when its limit resets or that the agent named no reset time, with no capital and no full stop. */
export function limitEndFailure(account: string, value: AccountLimit, now: number): string {
  const resets = value.resetsAt === null ? "the agent named no reset time" : `it resets ${timeWords(value.resetsAt, now)}`;
  return `the usage limit of ${account} was reached, and ${resets}`;
}

/** The sentence of a chain after its stage of the kind and round given ended at the usage limit of `account`: that it goes on from its last finished stage once the limit resets, and when; or, where the agent named no reset time, that it stopped. */
export function limitEndSays(kind: ChainStageKind, round: number, account: string, value: AccountLimit, now: number): string {
  const ended = `${stageName(kind, round)} ended at the usage limit of ${account}`;
  if (value.resetsAt === null) return `${ended}, and the agent named no reset time, so the chain stopped.`;
  return `${ended}. The chain goes on from its last finished stage once the limit resets, ${timeWords(value.resetsAt, now)}.`;
}
