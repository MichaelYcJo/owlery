// The records of an archived work item whose store holds no copy of them
// (issue #1878, `frame/design.md` H1): one an earlier build wrote, and one
// whose archive could not make the copy (`worktree-archive.ts#keepInStore`).
// The daemon makes the copy at its start (`daemon-archive.ts`), from the files
// the store keeps and from the archived commit, and not from the branch, which
// a person may have deleted, renamed or moved since. From a copy that stands
// it reads the issue too, where the manifest does not say one
// (`worktree-archive.ts#Manifest`). It writes the copy into the store and
// nothing else, neither the manifest nor anything in the repository.
//
// The read stands under the one limit of the start's reads
// (`start-reads.ts#readAtStart`): a store whose read was cut there has no
// record until a later start reads it.
import { lstatSync, readdirSync } from "node:fs";
import { mkdir, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { WorkItemIssue } from "../shared/protocol-github";
import { ROUTING_FILE } from "./decision-record";
import { ISSUE_FILE, readIssueRecord } from "./issue-record";
import { THREADS, branchGone, branchesNamed, bytesOf, directoriesNaming, filesUnderThreads } from "./record-at-commit";
import { repositoryFileText } from "./repository-file";
import { SHOTS_FOLDER } from "./shot-links";
import { type Manifest, STORE_FILES, STORE_RECORD, copyRecord, putRecord } from "./worktree-archive";

/** An earlier store to read: its folder, its manifest, and the branch the daemon keeps with the work item, or null. */
export interface EarlierStore {
  store: string;
  manifest: Pick<Manifest, "repo" | "head" | "deleted" | "issue">;
  branch: string | null;
}

/** What was read of an earlier store: the path from the worktree's top of the directory whose copy the store now holds, null where it holds none, and the issue its `issue.md` names, null where none was read. */
export interface EarlierRecord {
  record: string | null;
  issue: WorkItemIssue | null;
}

/** What a store gives that was not read, or that says nothing. */
export const UNREAD: EarlierRecord = { record: null, issue: null };

/** The text of a file below a folder of the store, null where something stands there the daemon reads as no file, such as a link, and undefined where nothing stands at the path. */
function textIn(folder: string, path: string): string | null | undefined {
  try {
    return repositoryFileText(join(folder, path)) ?? undefined;
  } catch {
    return null;
  }
}

/** The issue the text of an `issue.md` names, or null. */
const issueOf = (text: string | null | undefined): WorkItemIssue | null => (text === null || text === undefined ? null : readIssueRecord(text));

/** The names that stand under `THREADS` in a folder of the store. */
function namesIn(folder: string): string[] {
  try {
    return readdirSync(join(folder, THREADS));
  } catch {
    return [];
  }
}

/** Whether anything stands at the path, a link that leads nowhere among it. */
function stands(path: string): boolean {
  try {
    lstatSync(path);
    return true;
  } catch {
    return false;
  }
}

/** What the copy that stands in the store holds, or null where none stands. It asks git nothing. */
export function standingRecord(store: string): EarlierRecord | null {
  const folder = join(store, STORE_RECORD);
  const [only, ...more] = namesIn(folder);
  if (only === undefined || more.length > 0) return null;
  const record = `${THREADS}/${only}`;
  return { record, issue: issueOf(textIn(folder, `${record}/${ISSUE_FILE}`)) };
}

/**
 * What an earlier store that holds no copy gives of its work item's records,
 * with the copy made in it.
 *
 * The branch is the work item's stored branch, or, where no directory names
 * that one, the branch the manifest's `head` names, if git says that no branch
 * of the clone has its name. The directory is the one under
 * `agentory/threads/` whose `routing.md` names the branch. Each file of it is
 * the one the store keeps, is none where the manifest names it as deleted, and
 * is otherwise the one of the commit the manifest's `head` names, in the
 * clone. A file of the commit that is no plain file, and one that holds more
 * than the daemon reads of one, is missing from the copy.
 *
 * The store gives nothing where the daemon keeps no branch with the work item,
 * where no directory or more than one names the branch, and where the
 * directory gives another issue than the manifest says. It gives the issue
 * alone, and no copy, where git no longer holds the commit and the store keeps
 * the files that name the issue, and where the copy cannot be made, as on a
 * full disk or where git lacks a file of the directory, which the log says.
 * It throws where git fails as it gives the files of the commit, and where the
 * signal ended the read.
 *
 * Where the manifest names no issue, the directory can be another one than the
 * lists read at the archive. A work item renamed after its archive gives
 * nothing where a branch has its earlier branch name again or git cannot say,
 * and is read by another work item's directory where the archived commit or
 * the store holds one that names the new branch, as that of an earlier work
 * item that bore the name. A worktree that stood on another work item's
 * branch, which a person deleted since, gives that work item's records where
 * its commit holds no directory of the stored branch.
 */
export async function madeRecord({ store, manifest, branch: stored }: EarlierStore, signal: AbortSignal): Promise<EarlierRecord> {
  const { repo, head } = manifest;
  if (stored === null) return UNREAD;
  const kept = join(store, STORE_FILES);
  const deleted = new Set(manifest.deleted);
  // A repository git cannot read, and a commit it no longer holds, leave the files the store keeps, which can give the issue and make no copy. A read the limit cut leaves nothing, since what the commit holds is not known.
  const committed = await filesUnderThreads(repo, head.commit, signal).catch((error: unknown) => {
    if (signal.aborted) throw error;
    return null;
  });
  /** The files of the commit that stood in the worktree as the commit holds them, or not as it does and then in the store. */
  const files = new Map([...(committed ?? [])].filter(([path]) => !deleted.has(path)));
  const named = await branchesNamed(repo, files, signal, { names: namesIn(kept), text: (name) => textIn(kept, `${THREADS}/${name}/${ROUTING_FILE}`) });
  // The lists found the directory by the stored branch while the folder stood.
  let found = directoriesNaming(named, stored);
  // A rename of the work item after the archive changes the stored branch and not the files, and leaves no branch of the name `head` holds. Where that branch stands, or git cannot say, the worktree may have stood on another work item's branch, whose records are not this one's: no issue leaves a press offered, and a wrong one would refuse a press for an issue that has no work item.
  if (found.length === 0 && head.branch !== null && head.branch !== stored && (await branchGone(repo, head.branch, signal))) found = directoriesNaming(named, head.branch);
  const [only] = found;
  if (found.length !== 1 || only === undefined) return UNREAD;
  const record = `${THREADS}/${only}`;
  // What the store keeps at a path is copied over these files, and a link is not copied over a file that stands, so the commit's file is left out there.
  const inside = [...files].filter(([path]) => path.startsWith(`${record}/`) && !path.startsWith(`${record}/${SHOTS_FOLDER}/`) && !stands(join(kept, path)));
  const bytes = await bytesOf(repo, inside.map(([, object]) => object), signal);
  const keptIssue = textIn(kept, `${record}/${ISSUE_FILE}`);
  const issue = issueOf(keptIssue === undefined ? bytes.get(files.get(`${record}/${ISSUE_FILE}`) ?? "")?.toString("utf8") : keptIssue);
  // The archive read the issue in the work item's own directory, so a directory that gives another one, or none where the archive read one, is not that directory.
  if (manifest.issue !== undefined && issue?.number !== manifest.issue?.number) return UNREAD;
  if (committed === null) return { record: null, issue };
  try {
    await putRecord(store, record, async (folder) => {
      for (const [path, object] of inside) {
        const text = bytes.get(object);
        if (text === undefined) throw new Error(`git holds no ${path} of the commit ${head.commit}`);
        signal.throwIfAborted();
        if (text === null) continue;
        const file = join(folder, path.slice(record.length + 1));
        await mkdir(dirname(file), { recursive: true });
        await writeFile(file, text, { mode: 0o600 });
      }
      if (namesIn(kept).includes(only)) await copyRecord(join(kept, record), folder);
      signal.throwIfAborted();
    });
  } catch (error) {
    if (signal.aborted) throw error;
    console.error(`the records of the archived work item in ${store} were not copied there, so it has none until a later start of the daemon makes the copy: ${error instanceof Error ? error.message : String(error)}`);
    return { record: null, issue };
  }
  return { record, issue };
}
