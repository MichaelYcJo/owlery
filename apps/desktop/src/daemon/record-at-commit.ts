// A work item's records at a commit of a repository, read by git and not from
// a worktree (issue #1878, `frame/design.md` H2): the plain files the commit
// holds under the records root's `threads/`, the branch each directory's
// `routing.md` names there, and the bytes of the files a caller asks for. A
// commit is given by its id or by the whole name of a branch's ref,
// `refs/heads/<name>`, since git reads a bare name as a tag's first.
//
// A repository's folder may stand on a drive that stopped answering, so this
// module leaves every step into it to git's own process and takes none on the
// daemon's thread. Each git of a read is ended at the signal its caller gives,
// and the read then throws with the signal aborted, which tells a read that
// was cut from one that found nothing. It is ended at the limit of a git of
// `bounded-git.ts` too, also where a caller gives no signal, and by the
// daemon's stop. A read those end, or that git fails, throws with the signal
// as it was.
import { execFile } from "node:child_process";
import { ROOT } from "../shared/protocol-repository";
import { commandOf, endedAtClose, gitLimitMs, overdue } from "./bounded-git";
import { ROUTING_FILE } from "./decision-record";
import { gitStart } from "./git-hooks";
import { boundRead } from "./read-bound";
import { REPOSITORY_FILE_BYTES } from "./repository-file";
import { declaredBranch } from "./routing-declaration";
import { BRANCH_OUTPUT_BYTES } from "./worktree-git";
import { startFor } from "./worktree-starts";

/** The folder that holds the directories of the work items, from the repository's top. */
export const THREADS = `${ROOT}/threads`;
/** The modes git gives a plain file: a link and a submodule are none, as `repositoryFileText` reads no link. */
const FILE_MODES = ["100644", "100755"];

/** What git printed in the repository, with `input` on its standard input. Git enters the repository's folder itself (`-C`), from `/` for a main checkout: given as the process's `cwd`, the folder is entered while the daemon's thread waits for the process to start, where no limit acts. Git is told to ask nothing on a terminal and to fetch no object the repository lacks. It is ended at the signal, where one is given, `gitLimitMs` after the reading of the hooks' names began, and by the daemon's stop (`read-bound.ts`). It throws where git fails, cannot start or is ended. */
async function printed(repo: string, args: string[], input: string, signal?: AbortSignal): Promise<Buffer> {
  signal?.throwIfAborted();
  const [limitMs, began] = [gitLimitMs(), Date.now()];
  const told = await gitStart(repo, { ...process.env, GIT_TERMINAL_PROMPT: "0", GIT_NO_LAZY_FETCH: "1" }, { limitMs, ended: signal });
  const start = told.first.length > 0 ? told : startFor(repo, "/");
  return new Promise((resolve, reject) => {
    signal?.throwIfAborted();
    const bound = boundRead(commandOf(args), { limitMs: limitMs - (Date.now() - began), ended: signal });
    const child = execFile("git", [...start.first, ...args], { cwd: start.cwd, encoding: "buffer", maxBuffer: BRANCH_OUTPUT_BYTES, signal: bound.signal, killSignal: "SIGKILL", env: told.env }, (error, stdout) => {
      bound.over();
      if (error === null) resolve(stdout);
      else reject(bound.by() === "limit" ? new Error(overdue(args, limitMs)) : bound.by() === "close" ? new Error(endedAtClose(args)) : error);
    });
    // A git that exits before it read all of its input closes the pipe, and the write's error is its exit's to tell.
    child.stdin?.on("error", () => undefined);
    child.stdin?.end(input);
  });
}

/** The plain files a commit holds under `THREADS`, or under the folder given, each by its path from the repository's top with the object that holds its bytes. */
export async function filesUnderThreads(repo: string, commit: string, signal?: AbortSignal, folder = THREADS): Promise<Map<string, string>> {
  const files = new Map<string, string>();
  for (const entry of (await printed(repo, ["ls-tree", "-r", "-z", commit, "--", `${folder}/`], "", signal)).toString("utf8").split("\0")) {
    const [, mode = "", object = "", path = ""] = /^([0-7]{6}) [a-z]+ ([0-9a-f]+)\t(.*)$/su.exec(entry) ?? [];
    if (FILE_MODES.includes(mode)) files.set(path, object);
  }
  return files;
}

/** The bytes of each object, by its id or by another name git gives it, `<commit>:<path>` among them, all read by one git. An object that holds more than `REPOSITORY_FILE_BYTES`, which the daemon reads of no worktree's file either, is null, and one the repository lacks is missing. */
export async function bytesOf(repo: string, objects: Iterable<string>, signal?: AbortSignal): Promise<Map<string, Buffer | null>> {
  const bytes = new Map<string, Buffer | null>();
  const asked = [...new Set(objects)];
  if (asked.length === 0) return bytes;
  // Git prints "<object> blob <size>\n<bytes>\n" for each object on its input, and "<object> missing\n" for one the repository lacks.
  const all = await printed(repo, ["cat-file", "--batch"], `${asked.join("\n")}\n`, signal);
  let at = 0;
  for (const object of asked) {
    const end = all.indexOf(10, at);
    const size = /^[0-9a-f]+ blob (\d+)$/u.exec(all.subarray(at, end).toString("utf8"))?.[1];
    at = end + 1;
    if (size === undefined) continue;
    bytes.set(object, Number(size) <= REPOSITORY_FILE_BYTES ? all.subarray(at, at + Number(size)) : null);
    at += Number(size) + 1;
  }
  return bytes;
}

/** The `routing.md` files that stand over a commit's: the names of the directories they stand in, and for a directory's name its text, null where no text of it is read, or undefined where the commit's own file answers. */
export interface RoutingsOver {
  names: Iterable<string>;
  text: (name: string) => string | null | undefined;
}

/** The branch the `routing.md` of each directory under `THREADS` names, by the directory's name, null where it names none, is missing or cannot be read. `files` is what `filesUnderThreads` gave of the commit. Beside them, `over` gives files that stand over the commit's. */
export async function branchesNamed(repo: string, files: ReadonlyMap<string, string>, signal?: AbortSignal, over: RoutingsOver = { names: [], text: () => undefined }): Promise<Map<string, string | null>> {
  const names = [...new Set([...over.names, ...[...files.keys()].map((path) => path.slice(THREADS.length + 1).split("/")[0] ?? "")])];
  const routings = names.map((name) => ({ name, text: over.text(name), object: files.get(`${THREADS}/${name}/${ROUTING_FILE}`) }));
  const read = await bytesOf(repo, routings.flatMap(({ text, object }) => (text === undefined && object !== undefined ? [object] : [])), signal);
  return new Map(routings.map(({ name, text, object }) => [name, declaredBranch((text === undefined ? read.get(object ?? "")?.toString("utf8") : text) ?? "")]));
}

/** The names of the directories under `THREADS` whose `routing.md` names the branch, of what `branchesNamed` gave. */
export const directoriesNaming = (named: ReadonlyMap<string, string | null>, branch: string): string[] => [...named].filter(([, each]) => each === branch).map(([name]) => name);

/** Whether git says that no branch of the repository has the name. Git exits 1 where none has; where it fails otherwise it cannot say, and the answer is false. */
export async function branchGone(repo: string, branch: string, signal: AbortSignal): Promise<boolean> {
  try {
    await printed(repo, ["show-ref", "--verify", "--quiet", `refs/heads/${branch}`], "", signal);
    return false;
  } catch (error) {
    if (signal.aborted) throw error;
    return (error as { code?: unknown }).code === 1;
  }
}
