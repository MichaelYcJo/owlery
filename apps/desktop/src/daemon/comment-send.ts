// The send of a work item's pending line comments, decided from what the
// subject of the line comments (`daemon-line-comments.ts#LineCommentsSubject`)
// reads: whether the send is refused, and why, from the comments pending,
// what runs in the work item, its pull request, its records, where its worktree stands, the
// changes no commit holds, its workflow, the batches its head holds open and what stands where the next one is written;
// what runs, read again in the worktree's turn; and the number of the next
// batch from the records its head holds. Each function takes what the
// subject read, and each read it takes later as a function it calls at the
// point and in the order the subject read it before the decisions stood
// here. None of them writes the record, commits, lets the comments go or
// sends a message: the subject keeps each of those acts, the worktree's turn
// they run in, and their order.
import { basename, relative } from "node:path";
import { SKELETONS } from "../shared/protocol-skeletons";
import type { PaneStage } from "../shared/protocol-work-item";
import { batchNumber } from "./chain/record-names";
import { ChainStop } from "./chain/says";
import { skeletonOf } from "./chain/skeletons";
import { inFolder } from "./chain/step";
import { type Workflow, WorkflowRefusal } from "./workflow";

/** The sentence a send with no pending comment is refused with. */
export const NOTHING_PENDING = "The work item holds no pending comment to send.";

/** The sentence a send is refused with while the work item's chain runs or waits before a stage. */
export const CHAIN_RUNS = "The work item's chain is running, or waits before a stage. Send the comments once it rests.";

/** The sentence a send is refused with while a session of the work item, or an agent that a pane's session started, works. */
export const SESSION_WORKS = "A session of the work item, or an agent it started, is working. Send the comments once that has ended.";

/** The sentence a send is refused with for a work item that keeps no records. */
export const NO_RECORDS = "The work item keeps no records in its worktree, so a batch of comments has nowhere to stand. Set up the records in the repository, and bring them onto this branch.";

/** The sentence a send is refused with for a work item on the direct route. */
export const DIRECT_ROUTE = "The work item is on the direct route, which keeps no records for a batch of comments to stand in.";

/** The sentence a send is refused with while a pane of the work item runs a stage of its chain, or its worktree's broad gate runs or waits for its turn. */
export function paneStageSays(stage: PaneStage): string {
  return stage.kind === "gate" ? "The worktree's broad gate is running, or waits for its turn. Send the comments once it has ended." : "A pane of the work item is running a stage of its chain. Send the comments once the stage has ended.";
}

/** The sentence a send is refused with where the worktree holds a change or an untracked file outside the work item's directory. */
export function looseSays(paths: readonly string[]): string {
  return `The worktree holds a change no commit holds, at ${paths[0] ?? ""}${paths.length > 1 ? ` and ${String(paths.length - 1)} more` : ""}. Commit it or remove it before you send, so the crafter's pass starts from a committed tree.`;
}

/** The sentence a send is refused with where the work item's workflow runs a skeleton that holds no fix pass. */
export function noFixPassSays(skeleton: string): string {
  return `The work item's workflow runs the skeleton ${skeleton}, which holds no fix pass to run the comments' pass as.`;
}

/** The sentence a send is refused with while a batch of the work item stands open. */
export function batchOpenSays(batch: number): string {
  return `Batch ${String(batch)} of the work item's comments stands open: its pass has not closed every comment. Send the next batch once it has.`;
}

/** What runs in the work item, as the send reads it from the daemon without git, each where `runsSays` asks for it. */
export interface RunsReads {
  /** Why nothing can run in the work item, as an archive or a delete under way or a removal of its repository, or null (`daemon-work-items.ts#WorkItemsSubject.whyNoRun`). */
  whyNoRun: () => string | null;
  /** Whether the work item's chain is running or waits before a stage: the daemon's map of chains holds it. */
  chainRuns: () => boolean;
  /** Whether a session of the work item is working, in a live pane or headless, or an agent that a pane's session started (`daemon-work-items.ts#WorkItemsSubject.works`). */
  works: () => boolean;
  /** The stage a pane's session runs in the work item, its worktree's broad gate among it, or null. */
  paneStage: () => PaneStage | null;
}

/**
 * Why a send is refused for what runs in the work item, read in this order,
 * or null where nothing that runs refuses it: an archive or a delete under
 * way or a removal of its repository, with its own sentence; the work item's
 * chain running or waiting before a stage; a session of it, or an agent such a session started, working; and a pane of it running a stage
 * of its chain, or its worktree's broad gate running or waiting for its turn.
 */
export function runsSays(reads: RunsReads): string | null {
  const gone = reads.whyNoRun();
  if (gone !== null) return gone;
  if (reads.chainRuns()) return CHAIN_RUNS;
  if (reads.works()) return SESSION_WORKS;
  const stage = reads.paneStage();
  return stage === null ? null : paneStageSays(stage);
}

/** What a send reads before the worktree's turn, each where `sendRefused` asks for it, so a read follows every check before it as it did in the subject. */
export interface SendReads extends RunsReads {
  /** The work item's directory in its worktree, or null where none names its branch (`decision-record.ts#workItemDirectory`). */
  directory: () => string | null;
  /** Why the worktree cannot take a commit on the branch now, or null (`worktree-stands.ts#whyNoCommit`). */
  whyNoCommit: (branch: string) => Promise<string | null>;
  /** The paths of the worktree no commit holds, changed or untracked (`commit-reads.ts#uncommittedPaths`). */
  uncommittedPaths: () => Promise<string[]>;
  /** What the refusal over such a path adds where it stands inside a submodule (`submodule-loose.ts#insideSays`). */
  insideSays: (path: string) => Promise<string>;
  /** The worktree's head (`commit-reads.ts#worktreeHead`). */
  head: () => Promise<string>;
  /** The work item's workflow at the head, or null where it names none (`daemon.ts#Daemon`'s `workflowOf`). */
  workflow: (directory: string, head: string) => Promise<Pick<Workflow, "skeleton"> | null>;
  /** The first batch of comments the head holds open under the directory, or null (`chain/standing.ts#batchesOwed`). */
  batchesOwed: (head: string, inside: string) => Promise<{ batch: number } | null>;
  /** Why the next batch has no place to be written, since a file no commit holds stands at its record's path, or null (`loose-records.ts#whyNoBatchOver`). */
  looseBatch: (head: string, inside: string) => Promise<string | null>;
}

/**
 * Why a send of a work item's pending comments is refused now, as a sentence
 * the window shows, or null where nothing refuses it, read in this order: no
 * comment pending; what runs (`runsSays`); a pull request that merged, which
 * leaves no step of the route to run the comments' pass as; no branch or no directory of its
 * own, with the direct route's own sentence where the stored route is
 * direct; a worktree that cannot take a commit on its branch, with
 * `whyNoCommit`'s reason; a change or an untracked file outside the work
 * item's directory, the first of them named; a workflow whose skeleton
 * holds no fix pass at the head, or which does not read; a batch at the
 * head that holds a comment with no close block, or that the order's reader
 * refuses; and a file no commit holds at the path of the next batch's record,
 * which the send would write over. A read that throws anything but the workflow's or the order's
 * refusal throws on.
 */
export async function sendRefused(item: { worktree: string; branch: string | null; route: { route: string } | null; pullRequest: { number: number; state: string } | null }, pending: number, reads: SendReads): Promise<string | null> {
  if (pending === 0) return NOTHING_PENDING;
  const runs = runsSays(reads);
  if (runs !== null) return runs;
  if (item.pullRequest?.state === "merged") return `The work item's pull request #${String(item.pullRequest.number)} merged, so no pass of a crafter's takes the comments in. They stay here unsent: copy what still holds into a new work item or an issue.`;
  const directory = reads.directory();
  if (directory === null || item.branch === null) return item.route?.route === "direct" ? DIRECT_ROUTE : NO_RECORDS;
  const why = await reads.whyNoCommit(item.branch);
  if (why !== null) return `Owlery cannot commit the batch in the worktree now: ${why}.`;
  const inside = relative(item.worktree, directory);
  const loose = (await reads.uncommittedPaths()).filter((path) => !inFolder(path, inside));
  if (loose.length > 0) return `${looseSays(loose)}${await reads.insideSays(loose[0] ?? "")}`;
  const head = await reads.head();
  try {
    const skeleton = skeletonOf(await reads.workflow(directory, head));
    if (!SKELETONS[skeleton].stages.some(({ stage: kind }) => kind === "fix-pass")) return noFixPassSays(skeleton);
    const open = await reads.batchesOwed(head, inside);
    if (open !== null) return batchOpenSays(open.batch);
    return await reads.looseBatch(head, inside);
  } catch (error) {
    if (error instanceof WorkflowRefusal || error instanceof ChainStop) return error.message;
    throw error;
  }
}

/** The number of the next batch: one past the highest batch whose record the head's comments folder holds, by the record's name (`chain/record-names.ts#batchNumber`), or 1 where it holds none. */
export function nextBatch(paths: readonly string[]): number {
  return Math.max(0, ...paths.map((path) => batchNumber(basename(path)) ?? 0)) + 1;
}
