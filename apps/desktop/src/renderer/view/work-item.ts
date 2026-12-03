// What several parts of the window read of a work item that the daemon does
// not: the work item as the look holds it, the mark of the issue it was
// picked from, the name of its repository, and its panes as the tabs of its
// view list them, each as a daemon of an earlier build sends it too. What the
// daemon reads of it as well stands in `src/shared/work-item-reads.ts`. Like
// every module of this folder, it draws nothing.
import type { Look } from "../../shared/protocol";
import type { WorkItemIssue } from "../../shared/protocol-github";
import type { SessionInfo } from "../../shared/protocol-sessions";
import type { WorkItem } from "../../shared/protocol-work-item";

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
