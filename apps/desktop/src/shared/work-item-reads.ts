// What the daemon and the window both read of a work item as the lists carry
// it: its questions and the ones it is parked with, its chain and the stage
// that chain runs, and its pull request, each as a daemon of an earlier build
// sends it too. The rule of a line's state (`line-state.ts#lineState`) reads
// them on either side, so both read one work item the same way.
import { inBatch } from "./batch";
import type { Chain, ChainStage } from "./protocol-chain";
import type { Question } from "./protocol-decisions";
import type { PullRequest } from "./protocol-github";
import type { WorkItem } from "./protocol-work-item";

/** The questions of a work item's record, in the order of the file: the ones the daemon sends, or none for a daemon of an earlier build, which sends no such field. */
export function questionsOf(workItem: WorkItem): readonly Question[] {
  return (workItem.questions as Question[] | undefined) ?? [];
}

/** The questions of a work item's record that park it, in the order of the file: each that was not asked in the batch (`batch.ts#inBatch`), which the question screen holds. */
export function parkQuestions(workItem: WorkItem): Question[] {
  return questionsOf(workItem).filter((question) => !inBatch(question));
}

/** A work item's chain: the one the daemon sends, null where no chain ran for the work item, and undefined for a daemon of an earlier build, which sends no such field. */
export function chainOf(workItem: WorkItem): Chain | null | undefined {
  return workItem.chain as Chain | null | undefined;
}

/**
 * The stage a work item's chain runs now: the newest of its stages, where
 * the chain is running and that stage works, and otherwise null. A chain
 * between two stages runs none, and neither does a chain a daemon that
 * started again reads as stopped, whose newest stage may still say that it
 * works.
 */
export function runningStage(workItem: WorkItem): ChainStage | null {
  const chain = chainOf(workItem);
  const newest = chain?.stages.at(-1);
  return chain?.state === "running" && newest?.state === "working" ? newest : null;
}

/** A work item's pull request, as the daemon last read it: the one the daemon sends, or null for a daemon of an earlier build, which sends no such field. */
export function pullRequestOf(workItem: WorkItem): PullRequest | null {
  return (workItem.pullRequest as PullRequest | null | undefined) ?? null;
}

/** Whether a work item's pull request merged, which takes its decisions off its line, the summary and the filter of the decisions, as an archive does. */
export function mergedWorkItem(workItem: WorkItem): boolean {
  return pullRequestOf(workItem)?.state === "merged";
}

/**
 * The pull request whose merge ended what a work item's chain and its request
 * waited for, or null where none did: the one it stores, where that reads
 * merged and the chain does not run. A merge leaves no step of the route to
 * run and the daemon refuses each start of the chain over it
 * (`daemon/chain-start-refusal.ts#whyNoStart`), so the chain's stop, each hold
 * it rests on (`Chain.waits`) and the wait of its request ask for nothing from
 * then on. An open question and a step the work item itself left for the
 * person are not read here. None is given while the chain runs, as one does
 * that still ran when the merge was read, until it ends. It takes the work
 * item as the lists carry it, one of a daemon of an earlier build among them,
 * and as the daemon's store holds it, so the line's rule
 * (`line-state.ts#lineState`), the view (`renderer/view/usage-hold.ts`,
 * `renderer/view/wait.ts`, `renderer/view/facts.ts#chainSays`), the
 * notifications (`notices.ts`) and the daemon's judgment of a press on a chain
 * that waits (`daemon/wait-word.ts`, `daemon/daemon-usage-hold.ts`) read one
 * answer.
 */
export function endingMerge({ pullRequest, chain }: { pullRequest?: Pick<PullRequest, "number" | "state"> | null; chain?: Pick<Chain, "state"> | null }): Pick<PullRequest, "number" | "state"> | null {
  return pullRequest?.state === "merged" && chain?.state !== "running" ? pullRequest : null;
}

/**
 * The questions a work item is parked with, while it is parked: the
 * questions of its record that park it and have no answer, in the order of
 * the file. A question of the batch is none of them: the question screen
 * holds it with its request's (`line-state.ts#batchWait`). Null once the person
 * answered every one, for a work item that never was parked, and for a
 * daemon of an earlier build, which sends no such field.
 */
export function parkedWith(workItem: WorkItem): Question[] | null {
  const open = parkQuestions(workItem).filter((question) => question.answer === null);
  return open.length > 0 ? open : null;
}
