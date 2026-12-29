// The records of a work item whose worktree folder is gone and that no store
// of an archive gives, as after a person removed the folder by hand, read
// from the work item's branch (issue #1902, `frame/design.md` B1 to B9; issue
// #1877 for the `issue.md`). The daemon reads them at its start
// (`start-reads.ts#readAtStart`), and in its pass over the work items that are
// not archived where it finds the branch at a commit no pass has read them at
// since the daemon started or last found the folder standing
// (`daemon-record.ts#RecordSubject.readAtHead`). It reads what a commit
// holds, so what nobody committed is not in them.
//
// The issue is read at the start alone, so no timer asks git for it: while the
// daemon runs, the work item keeps the issue its folder last named
// (`daemon-record.ts#RecordSubject`).
import { posix } from "node:path";
import { fileReadAt } from "./commit-reads";
import { RECORD_FILE, ROUTING_FILE } from "./decision-record";
import { GATE_FILE, INSPECTION_FILE } from "./inspection-records";
import { ISSUE_FILE } from "./issue-record";
import { THREADS, branchesNamed, bytesOf, directoriesNaming, filesUnderThreads } from "./record-at-commit";
import type { RecordFiles } from "./record-files";
import { REPOSITORY_FILE_BYTES } from "./repository-file";
import type { Held } from "./repositories";

/** A branch asked for the records of a work item: the repository's folder and the branch the daemon keeps with the work item. */
export interface BranchAsked {
  repo: string;
  branch: string;
}

/** The files of the directory a branch's commit holds for its work item, and that directory's path from the repository's top, joined with `/`. */
export interface BranchRecord extends RecordFiles {
  directory: string;
}

/** The files whose text `record-files.ts#readRecords` reads, which the pass asks for. */
export const RECORD_TEXTS: readonly string[] = [RECORD_FILE, ROUTING_FILE, GATE_FILE, INSPECTION_FILE];
/** The files whose text the daemon's start asks for: those, and the issue. */
export const START_TEXTS: readonly string[] = [...RECORD_TEXTS, ISSUE_FILE];

/**
 * The branch that answers for a work item whose folder is gone, or null where
 * none does: where the daemon keeps no branch with it, and where another work
 * item of the repository, archived or not, among `all` the daemon keeps holds
 * the same branch name. The branch may be that one's by now, so its decisions
 * are not shown as this one's, and a wrong issue would refuse a press for an
 * issue that has no work item.
 */
export function branchToAsk({ repository, item }: Held, all: readonly Held[]): BranchAsked | null {
  const { id, branch } = item;
  if (branch === null || all.some((other) => other.item.id !== id && other.repository.id === repository.id && other.item.branch === branch)) return null;
  return { repo: repository.folder, branch };
}

/** The record of a work item as a merge takes it, at the branch's head: its directory from the repository's top, the text of its `routing.md`, and the text of its `decisions.md`, null where the commit holds none, or why what stands there was not read. */
export interface HeadRecord {
  directory: string;
  routing: string | null;
  record: { text: string | null } | { cannotRead: string };
}

/** How long the read of the record at a head waits for git, in milliseconds. */
const HEAD_READ_MS = 30_000;

/** The record a merge at `head` takes (`daemon-pull-request.ts#PullRequestSubject.mergeRead`), or null where that commit holds no directory whose `routing.md` names the branch, or more than one. A record over the daemon's bound, and one that is no plain file, as a link, are not read and not taken for none. It throws where git fails. */
export async function headRecord(asked: BranchAsked, head: string): Promise<HeadRecord | null> {
  const files = await branchRecord(asked, [ROUTING_FILE, RECORD_FILE], AbortSignal.timeout(HEAD_READ_MS), head);
  if (files === null) return null;
  const { directory } = files;
  const routing = files.text(ROUTING_FILE);
  if (!files.plainFile(RECORD_FILE)) return { directory, routing, record: (await fileReadAt(asked.repo, head, `${directory}/${RECORD_FILE}`)) === null ? { text: null } : { cannotRead: "it is no plain file" } };
  try {
    return { directory, routing, record: { text: files.text(RECORD_FILE) } };
  } catch (error) {
    return { directory, routing, record: { cannotRead: error instanceof Error ? error.message : String(error) } };
  }
}

/** The path of each directory whose `routing.md` names the branch at `head`, in the order of their names, which a merge says where they are none or more than one (`merge-waits.ts#headUnplacedSays`). It throws where git fails. */
export async function directoriesAtHead({ repo, branch }: BranchAsked, head: string): Promise<string[]> {
  const signal = AbortSignal.timeout(HEAD_READ_MS);
  return directoriesNaming(await branchesNamed(repo, await filesUnderThreads(repo, head, signal), signal), branch).map((name) => `${THREADS}/${name}`).sort();
}

/**
 * The files of the one directory whose `routing.md` names the branch, with that directory's path, at
 * `commit`, a commit's id, or at the branch's head where none is given, or
 * null where no directory or more than one names it. `texts` names the files
 * whose text a caller reads, each by its path from the directory: the text of
 * any other file throws. A link and a submodule are no file of it. The text of
 * a file that holds more than `REPOSITORY_FILE_BYTES` throws a sentence that
 * says so. The read throws where git fails, as for a branch that is gone,
 * where the repository lacks the bytes of a file named, and where the signal
 * ended it.
 */
export async function branchRecord({ repo, branch }: BranchAsked, texts: readonly string[], signal: AbortSignal, commit?: string): Promise<BranchRecord | null> {
  // The whole name of the ref, since a tag may bear the branch's name.
  const files = await filesUnderThreads(repo, commit ?? `refs/heads/${branch}`, signal);
  const [only, ...more] = directoriesNaming(await branchesNamed(repo, files, signal), branch);
  if (only === undefined || more.length > 0) return null;
  const inside = `${THREADS}/${only}/`;
  const objectAt = (path: string): string | undefined => files.get(`${inside}${path}`);
  const bytes = await bytesOf(repo, texts.flatMap((path) => objectAt(path) ?? []), signal);
  const lacking = texts.find((path) => {
    const object = objectAt(path);
    return object !== undefined && !bytes.has(object);
  });
  if (lacking !== undefined) throw new Error(`git holds no bytes of ${inside}${lacking}`);
  return {
    directory: `${THREADS}/${only}`,
    text: (path) => {
      if (!texts.includes(path)) throw new Error(`${path} was not read from the branch`);
      const object = objectAt(path);
      if (object === undefined) return null;
      const text = bytes.get(object) ?? null;
      if (text === null) throw new Error(`${path} holds more than the ${String(REPOSITORY_FILE_BYTES)} bytes Owlery reads of such a file`);
      return text.toString("utf8");
    },
    plainFile: (path) => objectAt(path) !== undefined,
    plainFilesIn: (folder) => [...files.keys()].filter((path) => posix.dirname(path) === `${inside}${folder}`).map((path) => posix.basename(path)),
  };
}
