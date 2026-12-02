// What several parts of the window read of a work item: its questions and
// the ones it is parked with, its chain and the stage that chain runs, its
// pull request, the work item as the look holds it, the mark of the issue it
// was picked from, the name of its repository, and its panes as the tabs of
// its view list them, each as a daemon of an earlier build sends it too. Like
// every module of this folder, it draws nothing.
import { inBatch } from "../../shared/batch";
import type { Look } from "../../shared/protocol";
import type { Chain, ChainStage } from "../../shared/protocol-chain";
import type { Question } from "../../shared/protocol-decisions";
import type { PullRequest, WorkItemIssue } from "../../shared/protocol-github";
import type { SessionInfo } from "../../shared/protocol-sessions";
import type { WorkItem } from "../../shared/protocol-work-item";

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
 * The questions a work item is parked with, while it is parked: the
 * questions of its record that park it and have no answer, in the order of
 * the file. A question of the batch is none of them: the question screen
 * holds it with its request's (`batchWait`). Null once the person answered
 * every one, for a work item that never was parked, and for a daemon of an
 * earlier build, which sends no such field.
 */
export function parkedWith(workItem: WorkItem): Question[] | null {
  const open = parkQuestions(workItem).filter((question) => question.answer === null);
  return open.length > 0 ? open : null;
}

/** A work item as the look holds it, or nothing where no look is recorded and where the look does not hold the work item. The look is what the person has seen. */
export function lookedAt(workItem: WorkItem, look: Look | null): WorkItem | undefined {
  return look?.workItems.find((item) => item.id === workItem.id);
}

/** What a work item's line, its menu and its view show of the issue it was picked from: its number as `#50`, its address, and what a pointer over it is told. Null for a work item with none, and for one of a daemon of an earlier build, which sends no issue. */
export function issueMark(workItem: Pick<WorkItem, "issue">): { text: string; url: string; says: string } | null {
  const issue: WorkItemIssue | null | undefined = workItem.issue;
  if (!issue) return null;
  const text = `#${String(issue.number)}`;
  return { text, url: issue.url, says: `Open issue ${text} on GitHub` };
}

/** The name of a work item's repository: the one the daemon sends, or the last part of the repository's folder for a daemon of an earlier build, which sends none. */
export function repoNameOf(workItem: WorkItem): string {
  return (workItem.repoName as string | undefined) ?? workItem.repo.split("/").filter(Boolean).at(-1) ?? workItem.repo;
}

/**
 * The tabs of a work item's view: its panes as the daemon lists them, whether
 * their process runs or has exited, in the order of their ids. An exited
 * pane keeps its tab until it is closed, and the daemon keeps its last output.
 */
export function paneTabs(workItem: WorkItem, sessions: readonly SessionInfo[]): SessionInfo[] {
  return sessions.filter((session) => session.workItemId === workItem.id).sort((a, b) => a.id - b.id);
}
