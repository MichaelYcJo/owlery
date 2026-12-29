// The reads of git that `version-files.ts` decides on (#1698): the key `Version
// files` of the records root's `config.json` at a commit, and each file it
// names at that commit, from git's objects alone, so the worktree's own files
// and index are never read. The commit is read as it stands and never at a
// branch's head that moves under the read, so a caller names a commit it
// fetched. A read git fails is a refusal that says git's first line, as the
// key's other faults are, so a failure never lets a release go on as one
// whose version holds.
import { execFile } from "node:child_process";
import { type FileAt, CONFIG_FILE, type NamedFile, type VersionFilesKey, type VersionOwed, VERSION_FILES_KEY, versionFilesKey, versionOwed } from "./version-files";
import { fileAtName } from "./hotfix-prefix";
import { BRANCH_OUTPUT_BYTES } from "./worktree-git";

/** What git printed for a command of one process, or git's first line as an error. */
function gitOut(worktree: string, args: string[]): Promise<Buffer> {
  return new Promise<Buffer>((resolve, reject) => {
    execFile("git", args, { cwd: worktree, encoding: "buffer", maxBuffer: BRANCH_OUTPUT_BYTES }, (error, stdout, stderr) => {
      if (error) reject(new Error((stderr.toString("utf8").trim() || error.message).split("\n")[0] ?? ""));
      else resolve(stdout);
    });
  });
}

/** The words of a failed read, as a sentence that names the path. */
function failedSays(path: string, error: unknown): string {
  return `git could not read \`${path}\` at the commit, and said "${error instanceof Error ? error.message : String(error)}"`;
}

/**
 * The key as the commit holds it: `none` for a commit that holds no
 * `config.json`, and `unread` with git's first line where git fails or the
 * name gives no commit. One git process reads it (`hotfix-prefix.ts#fileAtName`).
 */
export async function versionFilesAt(worktree: string, commit: string): Promise<VersionFilesKey> {
  let read: Awaited<ReturnType<typeof fileAtName>>;
  try {
    read = await fileAtName(worktree, commit, CONFIG_FILE);
  } catch (error) {
    return { is: "unread", unread: "git", says: `${failedSays(CONFIG_FILE, error)}, so \`${VERSION_FILES_KEY}\` cannot be read` };
  }
  if (read === null) return { is: "unread", unread: "git", says: `git gave no commit for \`${commit}\`, so \`${VERSION_FILES_KEY}\` of \`${CONFIG_FILE}\` cannot be read` };
  return versionFilesKey(read.text);
}

/**
 * What the commit holds at `path`, from `git ls-tree` over the whole tree:
 * a file with its mode and its text, nothing, a directory, a link or a
 * submodule. The path goes to git as `:(literal)` and itself, so a path that
 * opens with `:` names no magic of git's pathspecs and is matched as written
 * (H1). It throws git's first line where git fails.
 */
export async function fileAt(worktree: string, commit: string, path: string): Promise<FileAt> {
  const listed = (await gitOut(worktree, ["ls-tree", "-z", "--full-tree", commit, "--", `:(literal)${path}`])).toString("utf8");
  const entry = /^(\d+) (\w+) ([0-9a-f]+)\t/u.exec(listed);
  if (entry === null) return { is: "absent" };
  const [, mode = "", type = "", hash = ""] = entry;
  if (type === "tree") return { is: "other", what: "directory" };
  if (type === "commit") return { is: "other", what: "submodule" };
  if (mode === "120000") return { is: "other", what: "link" };
  return { is: "file", mode, text: (await gitOut(worktree, ["cat-file", "blob", hash])).toString("utf8") };
}

/**
 * What the key and the files it names at `commit` owe against `number`
 * (`version-files.ts#versionOwed`), from git's objects: the key is read
 * first and no file is read where it names none. A read git fails is a
 * refusal that says git's words and the path, and carries `readFailed`. `commit` is a commit's name
 * that holds no line end and does not open with `-`.
 */
export async function versionAt(worktree: string, commit: string, number: string): Promise<VersionOwed> {
  if (/[\r\n]/u.test(commit) || commit.startsWith("-")) return { is: "refused", says: `\`${commit}\` is no commit's name, so \`${VERSION_FILES_KEY}\` cannot be read` };
  const key = await versionFilesAt(worktree, commit);
  if (key.is !== "named") return versionOwed(key, [], number);
  const files: NamedFile[] = [];
  for (const path of key.paths) {
    try {
      files.push({ path, at: await fileAt(worktree, commit, path) });
    } catch (error) {
      return { is: "refused", says: failedSays(path, error), readFailed: true };
    }
  }
  return versionOwed(key, files, number);
}
