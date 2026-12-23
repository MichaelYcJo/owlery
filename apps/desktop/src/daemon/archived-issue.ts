// The issue of an archived work item whose store an earlier build wrote
// (issue #1706, `frame/design.md` H2): the manifest of such a store names no
// issue (`worktree-archive.ts#Manifest`), so the daemon reads it at its start
// (`daemon-archive.ts`), from the files the store keeps and from the archived
// commit, and not from the branch, which a person may have deleted, renamed
// or moved since. It writes nothing, neither in the store nor in the
// repository.
//
// The daemon listens only after this read, and its launcher waits ten seconds
// for it, so the stores are read under one limit: at the limit each git still
// running is ended, and a store whose read was cut has no issue until the
// next start reads it.
import { execFile } from "node:child_process";
import { readdirSync } from "node:fs";
import { join } from "node:path";
import type { WorkItemIssue } from "../shared/protocol-github";
import { ROOT } from "../shared/protocol-repository";
import { ROUTING_FILE } from "./decision-record";
import { ISSUE_FILE, readIssueRecord } from "./issue-record";
import { REPOSITORY_FILE_BYTES, repositoryFileText } from "./repository-file";
import { declaredBranch } from "./routing-declaration";
import { type Manifest, STORE_FILES } from "./worktree-archive";
import { BRANCH_OUTPUT_BYTES } from "./worktree-git";

/** How long git has for the reads of every earlier store together, in milliseconds: half of what the daemon's launcher waits for the daemon to answer (`main/daemon-client.ts#ensureDaemon`). */
const READ_LIMIT_MS = 5_000;
/** How many stores are read at once, each with one git at a time. */
const AT_ONCE = 8;

/** The folder that holds the directories of the work items, from the worktree's top. */
const THREADS = `${ROOT}/threads`;
/** The modes git gives a plain file: a link and a submodule are none, as `repositoryFileText` reads no link. */
const FILE_MODES = ["100644", "100755"];

/** An earlier store to read: its folder, its manifest, and the branch the daemon keeps with the work item, or null. */
export interface EarlierStore {
  store: string;
  manifest: Pick<Manifest, "repo" | "head" | "deleted">;
  branch: string | null;
}

/** What git printed in the repository, with `input` on its standard input. Git is told to ask nothing on a terminal and to fetch no object the repository lacks, and is ended at the signal. It throws where git fails, cannot start or is ended. */
function printed(repo: string, args: string[], input: string, signal: AbortSignal): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const child = execFile("git", args, { cwd: repo, encoding: "buffer", maxBuffer: BRANCH_OUTPUT_BYTES, signal, killSignal: "SIGKILL", env: { ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_NO_LAZY_FETCH: "1" } }, (error, stdout) => {
      if (error) reject(error);
      else resolve(stdout);
    });
    // A git that exits before it read all of its input closes the pipe, and the write's error is its exit's to tell.
    child.stdin?.on("error", () => undefined);
    child.stdin?.end(input);
  });
}

/** The plain files a commit holds under `THREADS`, each by its path with the object that holds its text. */
async function filesUnderThreads(repo: string, commit: string, signal: AbortSignal): Promise<Map<string, string>> {
  const files = new Map<string, string>();
  for (const entry of (await printed(repo, ["ls-tree", "-r", "-z", commit, "--", `${THREADS}/`], "", signal)).toString("utf8").split("\0")) {
    const [, mode = "", object = "", path = ""] = /^([0-7]{6}) [a-z]+ ([0-9a-f]+)\t(.*)$/su.exec(entry) ?? [];
    if (FILE_MODES.includes(mode)) files.set(path, object);
  }
  return files;
}

/** The text of each object, by its id, all read by one git. An object the repository lacks, and one that holds more than `REPOSITORY_FILE_BYTES`, which the daemon reads of no worktree's file either, is missing. */
async function textsOf(repo: string, objects: readonly string[], signal: AbortSignal): Promise<Map<string, string>> {
  const texts = new Map<string, string>();
  if (objects.length === 0) return texts;
  // Git prints "<object> blob <size>\n<bytes>\n" for each object on its input, and "<object> missing\n" for one the repository lacks.
  const all = await printed(repo, ["cat-file", "--batch"], `${objects.join("\n")}\n`, signal);
  let at = 0;
  for (const object of objects) {
    const end = all.indexOf(10, at);
    const size = /^[0-9a-f]+ blob (\d+)$/u.exec(all.subarray(at, end).toString("utf8"))?.[1];
    at = end + 1;
    if (size === undefined) continue;
    if (Number(size) <= REPOSITORY_FILE_BYTES) texts.set(object, all.subarray(at, at + Number(size)).toString("utf8"));
    at += Number(size) + 1;
  }
  return texts;
}

/** The text of a file the store keeps, null where the store keeps something there the daemon reads as no file, such as a link, and undefined where it keeps nothing at the path. */
function keptText(store: string, path: string): string | null | undefined {
  try {
    return repositoryFileText(join(store, STORE_FILES, path)) ?? undefined;
  } catch {
    return null;
  }
}

/** The names the store keeps under `THREADS`. */
function keptNames(store: string): string[] {
  try {
    return readdirSync(join(store, STORE_FILES, THREADS));
  } catch {
    return [];
  }
}

/** The issue of one earlier store, as `archivedIssues` says. */
async function issueOf({ store, manifest, branch: stored }: EarlierStore, signal: AbortSignal): Promise<WorkItemIssue | null> {
  const { repo, head } = manifest;
  const branch = head.branch ?? stored;
  if (branch === null) return null;
  const deleted = new Set(manifest.deleted);
  // A repository git cannot read, and a commit it no longer holds, leave the files the store keeps. A read the limit cut leaves nothing, since what the commit holds is not known.
  const committed = await filesUnderThreads(repo, head.commit, signal).catch((error: unknown) => {
    if (signal.aborted) throw error;
    return new Map<string, string>();
  });
  /** The text of each path as the worktree held it at the archive, null for none. */
  const texts = async (paths: readonly string[]): Promise<(string | null)[]> => {
    const kept = paths.map((path) => keptText(store, path));
    const objects = paths.map((path, at) => (kept[at] === undefined && !deleted.has(path) ? committed.get(path) : undefined));
    const read = await textsOf(repo, [...new Set(objects.filter((object) => object !== undefined))], signal);
    return paths.map((_, at) => kept[at] ?? read.get(objects[at] ?? "") ?? null);
  };
  const names = [...new Set([...keptNames(store), ...[...committed.keys()].map((path) => path.slice(THREADS.length + 1).split("/")[0] ?? "")])];
  const routings = await texts(names.map((name) => `${THREADS}/${name}/${ROUTING_FILE}`));
  const naming = names.filter((_, at) => declaredBranch(routings[at] ?? "") === branch);
  const [only] = naming;
  if (naming.length !== 1 || only === undefined) return null;
  const [text = null] = await texts([`${THREADS}/${only}/${ISSUE_FILE}`]);
  return text === null ? null : readIssueRecord(text);
}

/**
 * The issue of each earlier store, in their order, as its worktree named it
 * at the archive. The branch is the one the manifest's `head` names, or the
 * work item's stored branch where it names none. The directory is the one
 * under `agentory/threads/` whose `routing.md` names that branch, and the
 * issue is the one its `issue.md` names. Each file is the one the store
 * keeps, is none where the manifest names it as deleted, and is otherwise
 * read at the commit the manifest's `head` names, in the clone. A store has
 * no issue where no directory or more than one names the branch, where the
 * `issue.md` is missing or does not read, where neither the store nor git
 * holds the files, and where its read still waited for git `limitMs` after the
 * first read began, which the log then says. It never throws.
 */
export async function archivedIssues(stores: readonly EarlierStore[], limitMs: number = READ_LIMIT_MS): Promise<(WorkItemIssue | null)[]> {
  const issues = stores.map((): WorkItemIssue | null => null);
  const signal = AbortSignal.timeout(limitMs);
  let next = 0;
  let cut = 0;
  const reader = async (): Promise<void> => {
    for (let at = next++; at < stores.length; at = next++) {
      issues[at] = await issueOf(stores[at] as EarlierStore, signal).catch(() => {
        if (signal.aborted) cut += 1;
        return null;
      });
    }
  };
  await Promise.all(Array.from({ length: Math.min(AT_ONCE, stores.length) }, reader));
  if (cut > 0) console.error(`the issues of ${String(cut)} archived work items were not read in ${String(limitMs)} ms, so those work items name none until the next start of the daemon`);
  return issues;
}
