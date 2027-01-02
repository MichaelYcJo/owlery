// What a commit of Owlery's does so that no record it holds names a folder of
// the person's machine (#2163): the files of the worktree it names are written
// again by the rule of `machine-paths.ts` before git reads them, and, after a
// stage whose session may write, so is each text file of the work item's
// directory that the branch's head holds, one the session committed itself
// among them. `worktree-stands.ts#commitPaths` asks the first of every commit
// of a record, and `stage-commit.ts#commitSwept` the second.
//
// A file outside the records root keeps its bytes, and so does one that is no
// text, a link among them. The module makes no commit and runs no program a
// repository names: a blob is written as it is given, past every filter.
import { chmodSync, lstatSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { ROOT } from "../shared/protocol-repository";
import { execGit, gitWith } from "./bounded-git";
import { type GivenBack, type TreeEntry, isFileEntry } from "./given-back";
import { type Respell, machineFolders, recordRespelling, respelledOver, respelling, searchedFor } from "./machine-paths";
import { writeRecordFile } from "./record-writer";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";

/** The text of the bytes, a byte order mark kept as its first character, or null where they are no text: not UTF-8, or with a null byte. */
function textIn(bytes: Buffer): string | null {
  if (bytes.includes(0)) return null;
  try {
    return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(bytes);
  } catch {
    return null;
  }
}

/** The bytes of a blob of the repository, by its id or by `<commit>:<path>`. It throws git's words where git gives none. */
function blobBytes(worktree: string, blob: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    execGit(["cat-file", "blob", blob], { cwd: worktree, encoding: "buffer", maxBuffer: BRANCH_OUTPUT_BYTES }, (error, stdout) => {
      if (error) reject(error);
      else resolve(stdout);
    });
  });
}

/** The path as git names it from the repository's top, of one a commit names, where it stands below the records root, and null otherwise. */
function recordPath(named: string): string | null {
  const path = named.replace(/^:\(literal\)/u, "").split("\\").join("/");
  return path.startsWith(`${ROOT}/`) ? path : null;
}

/** Writes the record at `path` of the worktree by the rule, whole, or, with `stood`, but for the lines of the text it gives, which is asked for only where the rule changes something. What is no plain file of text stays as it is, and the file keeps its mode. */
async function respellFile(worktree: string, path: string, respell: Respell, stood: () => Promise<string | null> = () => Promise.resolve(null)): Promise<void> {
  const file = join(worktree, path);
  const stands = lstatSync(file, { throwIfNoEntry: false });
  if (stands?.isFile() !== true) return;
  const before = readFileSync(file);
  const text = textIn(before);
  if (text === null || respell(text) === text) return;
  const held = await stood();
  // Git answered in a later turn of the thread, and what another program wrote meanwhile is not written over.
  if (!readFileSync(file).equals(before)) return respellFile(worktree, path, respell, stood);
  const after = respelledOver(text, held, respell);
  if (after === text) return;
  writeRecordFile(worktree, file, after, (now) => respelledOver(now ?? "", held, respell));
  // The writer of records leaves a file the user alone can read, and git commits a lost execute bit as a change.
  chmodSync(file, stands.mode & 0o777);
}

/**
 * Writes each record a commit names, a path from the worktree's top as
 * `commitPaths` takes it, by the rule, but for the lines the commit `over`
 * holds already (`machine-paths.ts#respelledOver`), and whole where `over` is
 * null. A path that names no folder of the machine asks git nothing.
 */
export async function respellNamed(worktree: string, named: readonly string[], over: string | null = "HEAD"): Promise<void> {
  const paths = named.map(recordPath).filter((path) => path !== null);
  if (paths.length === 0) return;
  const respell = recordRespelling(worktree);
  for (const path of paths) await respellFile(worktree, path, respell, async () => (over === null ? null : blobBytes(worktree, `${over}:${path}`).then(textIn, () => null)));
}

/** The entry with its text by the rule, whose blob git then holds, or the entry itself where the rule changes nothing of it. */
async function respelledEntry(worktree: string, entry: TreeEntry, respell: Respell): Promise<TreeEntry> {
  const text = isFileEntry(entry) ? textIn(await blobBytes(worktree, entry.blob)) : null;
  const after = text === null ? null : respell(text);
  if (after === null || after === text) return entry;
  const { code, stdout, stderr } = await gitWith(worktree, ["hash-object", "-w", "--stdin"], after);
  if (code !== 0) throw new Error(stderr.trim() || "git hash-object failed");
  return { mode: entry.mode, blob: stdout.trim() };
}

/**
 * What a commit gives the branch's head so that no text file of the work
 * item's `directory`, from the worktree's top, names a folder of the machine
 * there: each of `back`, which the commit gives the head anyway, with its text
 * by the rule, and each other file of the head's whose text the rule changes.
 * One `git grep` finds those. It writes the blobs alone, and throws git's
 * words where git cannot say.
 */
export async function respelledHead(worktree: string, directory: string, back: readonly GivenBack[]): Promise<GivenBack[]> {
  const folders = machineFolders(worktree);
  const respell = respelling(folders);
  const gives = await Promise.all(back.map(async (each) => (each.entry === null ? each : { ...each, entry: await respelledEntry(worktree, each.entry, respell) })));
  const searched = searchedFor(folders);
  if (searched.length === 0) return gives;
  const { code, stdout, stderr } = await gitWith(worktree, ["grep", "--no-recurse-submodules", "--no-color", "-I", "-l", "-z", "-F", ...searched.flatMap((each) => ["-e", each]), "HEAD", "--", `:(literal)${directory}`], "");
  // Git exits 1 where no file holds any of them.
  if (code !== 0 && code !== 1) throw new Error(stderr.trim() || "git grep failed");
  const paths = stdout.split("\0").filter((name) => name !== "").map((name) => name.replace(/^HEAD:/u, "")).filter((path) => !back.some((each) => each.path === path));
  if (paths.length === 0) return gives;
  const listed = (await git(worktree, ["ls-tree", "-z", "HEAD", "--", ...paths], BRANCH_OUTPUT_BYTES)).split("\0").filter((line) => line !== "");
  for (const line of listed) {
    const [mode = "", , blob = ""] = line.slice(0, line.indexOf("\t")).split(" ");
    const [path, left] = [line.slice(line.indexOf("\t") + 1), { mode, blob }];
    const entry = await respelledEntry(worktree, left, respell);
    if (entry !== left) gives.push({ path, entry, left });
  }
  return gives;
}
