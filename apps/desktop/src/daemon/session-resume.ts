// Whether a verifying round goes on from the session of the round before it,
// and an inspection after the first from the session of the newest one, and
// from which conversation (docs/architecture.md, "Code runs the order, the
// orchestrator judges"). It decides from what it is handed, the committed
// records, the work item's entries of the ledger and what the stage's start
// would be given, so a daemon that has just started decides as the one before
// it would have. It starts nothing and keeps nothing: the chain's run gives a
// round and an inspection the stage it may go on from
// (`daemon-chain-run.ts#ChainRunSubject.runRound`, `#runInspection`), and the role
// sessions ask the decision as they begin the session and hand the adapter
// the conversation (`daemon-role-sessions.ts#RoleSessionsSubject.beginHeadless`).
import type { LedgerEntry, Usage } from "../shared/protocol-ledger";
import type { StagePrompt } from "./chain/prompts";
import type { Standing, Step } from "./chain/step";
import { usageSum } from "./usage-sums";

/**
 * The most tokens a session's context may stand at for a later stage to go
 * on with it. A resumed stage reads the whole of it from the cache at each of
 * its calls, and a new session loads its rules and its files into a context
 * of its own, so past some size the new session costs less. The runs of a
 * verifying round measured on 2026-12-22 bore this bound out (issue #1794).
 */
export const RESUME_CONTEXT = 200_000;

/**
 * How long after a session's entry ended its agent's own last write to the
 * conversation may stand, so that a later one is somebody else's. Claude Code
 * 2.1.354 wrote its last line 2 to 19 ms after the result a session's entry
 * ends at, over starts alone and twelve at once (measured 2026-12-22). A
 * write that comes later than this makes one stage start on a new session.
 */
export const LAST_WRITE_MS = 1000;

/**
 * The stage of the chain a later one may go on from, as its committed record
 * names it, and the commit the worktree's head stood at when its session
 * started. A round is named by its number, and started on its record's
 * target. An inspection is named by the session its verdict block says
 * inspected, since the inspections after one round share its number, and it
 * started on the commit its verdict was committed on.
 */
export type EarlierStage = { kind: "round"; round: number; commit: string } | EarlierInspection;

/** The inspection a later one may go on from (`EarlierStage`). */
export interface EarlierInspection {
  kind: "inspection";
  session: string;
  commit: string;
}

/** What a stage that may go on from an earlier session is started with: that session's stage, and the prompt it is given where it goes on from it. */
export interface MayResume {
  earlier: EarlierStage;
  prompt: StagePrompt;
}

/** The conversation a start goes on with, by its id, what its earlier starts used together, which the adapter takes away from what the agent reports, and the daemon's clock when its newest entry ended. */
export interface ResumedConversation {
  conversation: string;
  used: Usage | null;
  endedAt: number;
}

/** What the stage would be started under: the daemon's clock, the account's id or null for none, the model or null for the agent's own default, and the digest of the rules (`adapters/adapter.ts#RoleAdapter.rulesOf`) or null where the adapter goes on with no conversation or can name none. */
export interface StartGiven {
  now: number;
  accountId: number | null;
  model: string | null;
  rules: string | null;
}

/**
 * The round a round may go on from: the one before it, at the commit that
 * round's record names as its target. Null for round 1, which looks for
 * findings and starts from nobody's reading, and for a round after the frame
 * was reframed since the round before it, whose session read the frame as it
 * was.
 */
function roundBefore(step: Pick<Extract<Step, { is: "round" }>, "round">, standing: Pick<Standing, "rounds" | "reframed">): Extract<EarlierStage, { kind: "round" }> | null {
  const before = standing.rounds.find(({ round }) => round === step.round - 1);
  if (before === undefined || standing.reframed.includes(before.round)) return null;
  return { kind: "round", round: before.round, commit: before.target.commit };
}

/** What a stage is started with to go on from an earlier one: the prompt given, with `line` above the first of its facts. */
function resuming(earlier: EarlierStage, prompt: StagePrompt, line: string): MayResume {
  return { earlier, prompt: { ...prompt, shown: prompt.shown.replace("\n\n", () => `\n\n${line}\n`) } };
}

/** The line that tells a round's session that it ran the round before, and which rule of its definition binds it. */
export function resumedRoundLine(before: number): string {
  return `- This session ran round ${String(before)} of this work item, and *A resumed round reads what changed* of your definition binds it.`;
}

/** What a round is started with to go on from the round before it: its own prompt, with the line above the first of its facts, or null where the round starts on a new session whatever the ledger holds. */
export function roundMayResume(step: Pick<Extract<Step, { is: "round" }>, "round">, standing: Pick<Standing, "rounds" | "reframed">, prompt: StagePrompt): MayResume | null {
  const earlier = roundBefore(step, standing);
  return earlier === null ? null : resuming(earlier, prompt, resumedRoundLine(earlier.round));
}

/** What git says of the commit the newest verdict names, for the inspection after it (`stage-records.ts#verdictReads`). */
export interface VerdictReads {
  /** The commit the verdict was committed on, whole, which its inspection's session started on, or null where git names none. */
  startedOn: string | null;
  /** Whether the commit now inspected holds the one the verdict names. */
  held: boolean;
  /** Whether a round record's target names a commit after the one the verdict names, so a round read what changed since. */
  roundAfter: boolean;
}

/**
 * The inspection a later one may go on from: the one that gave the newest
 * verdict, whatever that verdict reads. Null for a first inspection, which
 * starts from nobody's reading, where the verdict names no session or a
 * commit the repository does not hold (`reads` null), where the branch no
 * longer holds the commit it read, and where a review round read the branch
 * after it. What the new session is handed is
 * `stage-records.ts#inspectionStage`'s.
 */
export function earlierInspection(standing: Pick<Standing, "verdicts">, reads: VerdictReads | null): EarlierInspection | null {
  const session = standing.verdicts.at(-1)?.inspectedBy ?? null;
  if (session === null || reads === null || reads.startedOn === null || !reads.held || reads.roundAfter) return null;
  return { kind: "inspection", session, commit: reads.startedOn };
}

/** The line that tells an inspection's session that it ran the newest one, and which rule of its definition binds it. */
export const RESUMED_INSPECTION_LINE = "- This session ran the newest inspection of this work item, and *A resumed inspection reads what changed* of your definition binds it.";

/** What an inspection is started with to go on from the one before it: `prompt`, which hands it what changed since the commit that one read, with the line above the first of its facts. */
export function inspectionMayResume(earlier: EarlierInspection, prompt: StagePrompt): MayResume {
  return resuming(earlier, prompt, RESUMED_INSPECTION_LINE);
}

/**
 * The conversation a stage goes on with, as far as the ledger and the start
 * say, or null where it starts on a new one. `entries` is the work item's
 * entries of the ledger, in the order they were added. The conversation is the session of the newest entry of the
 * earlier stage, a round's found by its number and an inspection's by the
 * session its verdict names, and the stage goes on with it only where each of
 * these holds: that entry's run started on the earlier stage's commit, which
 * a later inspection in the same session that wrote no verdict did not; no
 * later entry names the conversation, and the entry finished, so neither a
 * start that failed on the conversation nor one that was stopped is gone on
 * from; no later entry of the stage's kind is one the daemon's end cut before
 * its session was named, which may have gone on with the conversation and
 * could not say so (`chain-restart.ts#cutEntry`); its context stands within
 * `RESUME_CONTEXT`, and the provider keeps it past now; and its account, its
 * model and its rules are the ones this start would be given. The time the
 * provider keeps the context is compared as the entry holds it, with no
 * margin: past it the context is written to the cache once more, which costs
 * money once and changes nothing the stage reads. An account is compared by
 * its id, so a person's sign-in to another login under the same account is
 * not seen here. What the ledger cannot say, whether the conversation still
 * stands as the entry left it, is read as the session starts
 * (`daemon-role-sessions.ts#RoleSessionsSubject.startAnewWhereTaken`).
 */
export function resumeOf(earlier: EarlierStage, entries: readonly LedgerEntry[], start: StartGiven): ResumedConversation | null {
  const ran = entries.findLast(({ chain, session }) => chain?.kind === earlier.kind && (earlier.kind === "round" ? chain.round === earlier.round : session === earlier.session));
  const conversation = ran?.session ?? null;
  if (ran === undefined || conversation === null || ran.head !== earlier.commit) return null;
  const newest = entries.findLast((entry) => entry.session === conversation || entry.resumed === conversation);
  if (newest !== ran || ran.state !== "finished") return null;
  if (entries.slice(entries.indexOf(ran) + 1).some(({ chain, session, stopped }) => chain?.kind === earlier.kind && session == null && stopped === "daemon")) return null;
  const kept = ran.kept ?? null;
  if (kept === null || kept.context > RESUME_CONTEXT || kept.until <= start.now) return null;
  if ((ran.account?.id ?? null) !== start.accountId || (ran.model ?? null) !== start.model || kept.rules !== start.rules) return null;
  return { conversation, endedAt: ran.endedAt, used: usageSum(entries.flatMap(({ session, usage }) => (session === conversation && usage !== null ? [usage] : []))) };
}
