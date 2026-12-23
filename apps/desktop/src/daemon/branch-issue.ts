// The issue of a work item whose worktree folder is gone and that no store of
// an archive gives, as after a person removed the folder by hand (issue #1877,
// `frame/design.md` I1 to I8). While the daemon runs, the work item keeps the
// issue last read from the folder (`daemon-record.ts#RecordSubject`). A daemon
// that starts holds none, and reads it here from the work item's branch, at its
// start alone (`start-reads.ts#readAtStart`), so no timer asks git for it. It
// reads what the branch holds, so an `issue.md` nobody committed is not found.
import type { WorkItemIssue } from "../shared/protocol-github";
import { ISSUE_FILE, readIssueRecord } from "./issue-record";
import { THREADS, branchesNamed, bytesOf, directoriesNaming, filesUnderThreads } from "./record-at-commit";
import type { Held } from "./repositories";

/** A branch asked for the issue of a work item: the repository's folder and the branch the daemon keeps with the work item. */
export interface BranchAsked {
  repo: string;
  branch: string;
}

/**
 * The branch that answers for a work item whose folder is gone, or null where
 * none does: where the daemon keeps no branch with it, and where another work
 * item of the repository, archived or not, among `all` the daemon keeps holds
 * the same branch name. The branch may be that one's by now, and a wrong issue
 * would refuse a press for an issue that has no work item.
 */
export function branchToAsk({ repository, item }: Held, all: readonly Held[]): BranchAsked | null {
  const { id, branch } = item;
  if (branch === null || all.some((other) => other.item.id !== id && other.repository.id === repository.id && other.item.branch === branch)) return null;
  return { repo: repository.folder, branch };
}

/** The issue the `issue.md` at the branch's head names, in the one directory whose `routing.md` names the branch, or null where no directory or more than one does and where the file is missing or does not read. It throws where git fails, as for a branch that is gone, and where the signal ended the read. */
export async function branchIssue({ repo, branch }: BranchAsked, signal: AbortSignal): Promise<WorkItemIssue | null> {
  // The whole name of the ref, since a tag may bear the branch's name.
  const files = await filesUnderThreads(repo, `refs/heads/${branch}`, signal);
  const [only, ...more] = directoriesNaming(await branchesNamed(repo, files, signal), branch);
  const object = only === undefined || more.length > 0 ? undefined : files.get(`${THREADS}/${only}/${ISSUE_FILE}`);
  if (object === undefined) return null;
  const text = (await bytesOf(repo, [object], signal)).get(object);
  return text === undefined || text === null ? null : readIssueRecord(text.toString("utf8"));
}
