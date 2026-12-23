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
// running is ended, and a store whose read was cut has no issue until a later
// start reads it. A repository's folder may stand on a drive that stopped
// answering, so this module leaves every step into it to git's own process,
// whose answer the daemon waits for until the limit and no longer, and never
// takes one on the daemon's thread.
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
/** How many stores are read at once over all repositories, each with one git at a time. Each repository has an equal share of these places for itself, and one place where there are more repositories than this. The places the shares leave free go to the stores left of the repository that answered last. So a repository whose git has answered nothing has no more than its share, and one whose git stops answering keeps no other from its own. */
const AT_ONCE = 16;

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

/** What git printed in the repository, with `input` on its standard input. Git enters the repository's folder itself (`-C`): given as the process's `cwd`, the folder is entered while the daemon's thread waits for the process to start, where no limit acts. Git is told to ask nothing on a terminal and to fetch no object the repository lacks, and is ended at the signal. It throws where git fails, cannot start or is ended. */
function printed(repo: string, args: string[], input: string, signal: AbortSignal): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    signal.throwIfAborted();
    const child = execFile("git", ["-C", repo, ...args], { encoding: "buffer", maxBuffer: BRANCH_OUTPUT_BYTES, signal, killSignal: "SIGKILL", env: { ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_NO_LAZY_FETCH: "1" } }, (error, stdout) => {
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
  if (stored === null) return null;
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
  const naming = (branch: string): string[] => names.filter((_, at) => declaredBranch(routings[at] ?? "") === branch);
  // The lists found the directory by the stored branch while the folder stood.
  let found = naming(stored);
  if (found.length === 0 && head.branch !== null && head.branch !== stored) {
    // A rename of the work item after the archive changes the stored branch and not the files, and leaves no branch of the name `head` holds. Where that branch stands, the worktree may have stood on another work item's branch, whose issue is not this one's. Git exits 1 where no branch has the name; where it fails otherwise it cannot say, and the branch is taken to stand, since no issue leaves a press offered, and a wrong one would refuse a press for an issue that has no work item.
    const gone = await printed(repo, ["show-ref", "--verify", "--quiet", `refs/heads/${head.branch}`], "", signal).then(
      () => false,
      (error: unknown) => {
        if (signal.aborted) throw error;
        return (error as { code?: unknown }).code === 1;
      },
    );
    if (gone) found = naming(head.branch);
  }
  const [only] = found;
  if (found.length !== 1 || only === undefined) return null;
  const [text = null] = await texts([`${THREADS}/${only}/${ISSUE_FILE}`]);
  return text === null ? null : readIssueRecord(text);
}

/**
 * The issue of each earlier store, in their order. The branch is the work
 * item's stored branch, or, where no directory names that one, the branch
 * the manifest's `head` names, if git says that no branch of the clone has
 * its name. The directory is the one under `agentory/threads/` whose
 * `routing.md` names the branch, and the issue is the one its `issue.md`
 * names. Each file is the one the store keeps, is none where the manifest
 * names it as deleted, and is otherwise read at the commit the manifest's
 * `head` names, in the clone. A store has no issue where the daemon keeps no
 * branch with the work item, where no directory or more than one names the
 * branch, where the `issue.md` is missing or does not read, where neither
 * the store nor git holds the files, and where its read had not ended
 * `limitMs` after the first read began, which the log then says. It never
 * throws.
 *
 * Beside the stores above that have none, the issue can differ from the one
 * the lists named at the archive. A work item renamed after its archive gives
 * none where a branch has its earlier branch name again or git cannot say,
 * and is read by another work item's directory where the archived commit or
 * the store holds one that names the new branch, as that of an earlier work
 * item that bore the name. A worktree that stood on another work item's
 * branch, which a person deleted since, gives that work item's issue where
 * its commit holds no directory of the stored branch.
 */
export async function archivedIssues(stores: readonly EarlierStore[], limitMs: number = READ_LIMIT_MS): Promise<(WorkItemIssue | null)[]> {
  const issues = stores.map((): WorkItemIssue | null => null);
  const signal = AbortSignal.timeout(limitMs);
  let cut = 0;
  /** The places of each repository's stores whose read has not begun. */
  const queues = new Map<string, number[]>();
  for (const [at, { manifest }] of stores.entries()) queues.set(manifest.repo, [...(queues.get(manifest.repo) ?? []), at]);
  const share = Math.max(1, Math.floor(AT_ONCE / queues.size));
  const running = new Map<string, number>();
  const reading = new Set<Promise<void>>();
  /** The repositories that have answered, the one that answered last at the end. */
  let answered: string[] = [];
  const hasLeft = (repo: string): boolean => (queues.get(repo) ?? []).length > 0;
  const begin = (repo: string): void => {
    const at = queues.get(repo)?.shift() as number;
    running.set(repo, (running.get(repo) ?? 0) + 1);
    const read = issueOf(stores[at] as EarlierStore, signal)
      .then(
        (issue) => void (issues[at] = issue),
        () => void (cut += signal.aborted ? 1 : 0),
      )
      .then(() => {
        running.set(repo, (running.get(repo) ?? 0) - 1);
        answered = [...answered.filter((each) => each !== repo), repo];
        reading.delete(read);
      });
    reading.add(read);
  };
  const fill = (): void => {
    for (const repo of queues.keys()) while (hasLeft(repo) && (running.get(repo) ?? 0) < share) begin(repo);
    // The places the shares leave free. Each read that is begun takes a store out of its queue, so this ends.
    for (let repo = answered.findLast(hasLeft); repo !== undefined && reading.size < AT_ONCE; repo = answered.findLast(hasLeft)) begin(repo);
  };
  // A race of no reads never ends, so none is waited for where nothing is read.
  for (fill(); reading.size > 0; fill()) await Promise.race(reading);
  if (cut > 0) console.error(`the issues of ${String(cut)} archived work items were not read in ${String(limitMs)} ms, so those work items name none until a later start of the daemon reads them`);
  return issues;
}
