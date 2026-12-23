// The take-back of a merge of the base that Owlery began and that is still
// under way in a work item's worktree, whatever the crafter, a hook or a
// person wrote in it (#1875). `git merge --abort` refuses over some of what
// they wrote, such as a file edited after it was staged, and drops the rest
// without a word. So `takeMergeBack` first finds the text the take-back would
// drop and has a copy of it kept (`taken-back-copies.ts`), and where git
// refuses, stages what stands and asks again. Whether a merge is Owlery's to
// take back is each caller's to say: `take-base.ts`, `merge-pass-stages.ts`
// and `daemon-merge-pass.ts`.
import { isUtf8 } from "node:buffer";
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { type Stats, createReadStream } from "node:fs";
import { lstat, readFile, readdir, readlink, stat } from "node:fs/promises";
import { join, posix, resolve } from "node:path";
import { type KeptCopy, type StagedText, type StandingText, type WrittenText, copiedFile, copySays, keepCopy, removeCopy } from "./taken-back-copies";
import { gitIn } from "./worktree-git";

/** How a take-back ended: the copy that stands, or null where none does, and why the merge could not be taken back, or null where it was. */
export interface TakenBack {
  failed: string | null;
  copy: KeptCopy | null;
}

/** What a sentence says of a take-back, after `Owlery` and before a stop: that it took the merge back or why it could not, and the copy that stands. */
export function takenBackSays(back: TakenBack): string {
  return `${back.failed === null ? "took it back" : `could not take it back: ${back.failed}`}${copySays(back.copy)}`;
}

/** A mode and an object of a commit, a tree or the index. */
interface Entry {
  mode: string;
  object: string;
}

/** A path the index holds otherwise than the head does: the head's entry, and the index's where it holds one resolved. */
interface Changed {
  path: string;
  head: Entry | null;
  staged: Entry | null;
}

/** What stands at a path of the worktree or at the nearest part of it that is no folder. */
interface Standing {
  path: string;
  stats: Stats;
}

/** The mode of a submodule's entry, whose object is a commit. */
const SUBMODULE = "160000";
/** The mode of a link's entry. */
const LINK = "120000";
/** The empty file's object, by each hash a repository may use: the index holds it for a path added with intent to add, and it holds no text. */
const EMPTY = ["e69de29bb2d1d6434b8b29ae775ad8c2e48c5391", "473a0f4c3be8a93681a267e3b1e9a7dcda1185436fe141f7749120a303721813"];

/** Runs git in the worktree and gives the bytes it printed, with `input` as its input. It throws git's words where git fails. */
function gitBytes(worktree: string, args: string[], input = ""): Promise<Buffer> {
  return new Promise((done, reject) => {
    const child = execFile("git", args, { cwd: worktree, encoding: "buffer", maxBuffer: Infinity }, (error, stdout, stderr) => (error ? reject(new Error(stderr.toString().trim() || error.message)) : done(stdout)));
    // A git that ends before it read its input closes the pipe, and its exit says why.
    child.stdin?.on("error", () => undefined);
    child.stdin?.end(input);
  });
}

/** The parts git ended with a NUL. */
const parts = (printed: Buffer): string[] => printed.toString("utf8").split("\0").slice(0, -1);

/** Each path the index holds otherwise than the head does, a path added with intent to add and one in conflict among them. It throws where the name of one is no UTF-8, since what stands there could not be read by it. */
async function changedPaths(worktree: string): Promise<Changed[]> {
  const printed = await gitBytes(worktree, ["diff-index", "--cached", "--raw", "-z", "--no-renames", "--ita-visible-in-index", "HEAD"]);
  if (!isUtf8(printed)) throw new Error("a path of the merge has a name that is no UTF-8");
  const read = parts(printed);
  const changed = new Map<string, Changed>();
  for (let at = 0; at + 1 < read.length; at += 2) {
    const [mode = "", stagedMode = "", object = "", stagedObject = "", status = ""] = (read[at] ?? "").slice(1).split(" ");
    const path = read[at + 1] ?? "";
    const entry = (its: string, id: string): Entry | null => (/^0+$/u.test(its) ? null : { mode: its, object: id });
    changed.set(path, { path, head: entry(mode, object), staged: status === "U" ? null : entry(stagedMode, stagedObject) });
  }
  return [...changed.values()];
}

/**
 * Each entry of the tree git's own merge wrote, conflict marks among it, which
 * git keeps as `AUTO_MERGE`, or null where git keeps none that can be trusted:
 * another act of git that merges, such as `git stash apply`, writes its own in
 * that place, and it is then newer than `MERGE_HEAD`, which `git merge` writes
 * after it.
 */
async function mergedByGit(worktree: string): Promise<Map<string, Entry> | null> {
  try {
    const [kept = "", under = ""] = (await gitIn(worktree, ["rev-parse", "--git-path", "AUTO_MERGE", "--git-path", "MERGE_HEAD"])).printed;
    if ((await stat(resolve(worktree, kept))).mtimeMs > (await stat(resolve(worktree, under))).mtimeMs) return null;
    const entries = parts(await gitBytes(worktree, ["ls-tree", "-r", "-z", "--full-tree", "AUTO_MERGE"]));
    return new Map(entries.map((entry): [string, Entry] => {
      const [mode = "", , object = ""] = entry.slice(0, entry.indexOf("\t")).split(" ");
      return [entry.slice(entry.indexOf("\t") + 1), { mode, object }];
    }));
  } catch {
    return null;
  }
}

/** What `lstat` gives of a path, or null where nothing stands there. It throws where the path cannot be read. */
async function lstatOrNull(path: string): Promise<Stats | null> {
  try {
    return await lstat(path);
  } catch (error) {
    const { code } = error as NodeJS.ErrnoException;
    if (code === "ENOENT" || code === "ENOTDIR") return null;
    throw error;
  }
}

/** What stands at a path from the worktree's top, or, where a part of it above is a file or a link, that part, or null where nothing stands. No link is followed, so nothing outside the worktree is read. */
async function standingAt(worktree: string, path: string): Promise<Standing | null> {
  const names = path.split("/");
  for (let count = 1; count <= names.length; count += 1) {
    const at = names.slice(0, count).join("/");
    const stats = await lstatOrNull(join(worktree, at));
    if (stats === null) return null;
    if (count === names.length || !stats.isDirectory()) return { path: at, stats };
  }
  return null;
}

/** Each file and link in what stands at a path, at any depth, with no link followed. A socket, a pipe or a device holds no text. */
async function textsIn(worktree: string, { path, stats }: Standing): Promise<(StandingText & { file: string })[]> {
  if (stats.isFile() || stats.isSymbolicLink()) return [{ path, link: stats.isSymbolicLink(), file: `${String(stats.dev)}:${String(stats.ino)}` }];
  if (!stats.isDirectory()) return [];
  const found: (StandingText & { file: string })[] = [];
  for (const name of await readdir(join(worktree, path))) {
    const within = posix.join(path, name);
    found.push(...(await textsIn(worktree, { path: within, stats: await lstat(join(worktree, within)) })));
  }
  return found;
}

/** The bytes a file or a link holds: a link's are its target. */
const bytesOf = (file: string, link: boolean): Promise<Buffer> => (link ? readlink(file, { encoding: "buffer" }) : readFile(file));

/** The object git would name the bytes of a file or a link by, with no filter, by the hash whose ids have the length given. */
async function objectOf(file: string, link: boolean, length: number): Promise<string> {
  const hash = createHash(length === 64 ? "sha256" : "sha1");
  if (link) {
    const target = await bytesOf(file, true);
    return hash.update(`blob ${String(target.length)}\0`).update(target).digest("hex");
  }
  hash.update(`blob ${String((await lstat(file)).size)}\0`);
  for await (const chunk of createReadStream(file)) hash.update(chunk as Buffer);
  return hash.digest("hex");
}

/** Whether a file or a link of the worktree holds what git writes there for the entry given: its object as it is, or as the repository's filters give it at that path. False where that cannot be read, so the text counts as written. */
async function holdsEntry(worktree: string, { path, link }: StandingText, entry: Entry | null | undefined): Promise<boolean> {
  if (!entry || entry.mode === SUBMODULE || (entry.mode === LINK) !== link) return false;
  const file = join(worktree, path);
  try {
    if ((await objectOf(file, link, entry.object.length)) === entry.object) return true;
    return !link && (await gitBytes(worktree, ["cat-file", "--filters", `--path=${path}`, entry.object])).equals(await readFile(file));
  } catch {
    return false;
  }
}

/** What the take-back would drop, and each path it would stage where git refuses the first try. */
interface Found {
  text: WrittenText;
  stands: string[];
}

/**
 * The text the take-back would drop. It changes the paths the index holds
 * otherwise than the head does, so what stands at, under or above each is
 * read. A file counts where it holds neither what git's merge wrote there nor
 * what the head holds, and every one that does not hold the head's where git
 * keeps no record of its merge. A file that stands under two names, as on a
 * disk that reads two cases of a name as one, counts once, by the name git's
 * merge wrote it under where there is one. A staged
 * text counts where it is neither of the two and the file at its path does not
 * hold it. A submodule's folder counts only where the head holds a file at its
 * path, since git otherwise leaves it as it stands.
 */
async function foundIn(worktree: string): Promise<Found> {
  const changed = await changedPaths(worktree);
  const merged = await mergedByGit(worktree);
  const heads = new Map(changed.map(({ path, head }) => [path, head]));
  const texts = new Map<string, StandingText & { file: string }>();
  const stands = new Set<string>();
  const staged: StagedText[] = [];
  for (const { path, head, staged: entry } of changed) {
    const standing = await standingAt(worktree, path);
    const submodule = entry?.mode === SUBMODULE || merged?.get(path)?.mode === SUBMODULE || head?.mode === SUBMODULE;
    if (standing !== null && !(submodule && standing.stats.isDirectory() && (head === null || head.mode === SUBMODULE))) {
      if (!stands.has(standing.path)) for (const text of await textsIn(worktree, standing)) texts.set(text.path, text);
      stands.add(standing.path);
    }
    if (entry === null || entry.mode === SUBMODULE || EMPTY.includes(entry.object) || entry.object === head?.object || entry.object === merged?.get(path)?.object) continue;
    const link = standing?.path === path ? standing.stats.isSymbolicLink() : null;
    if (link === null || !(await holdsEntry(worktree, { path, link }, entry))) staged.push({ path, ...entry, bytes: await gitBytes(worktree, ["cat-file", "blob", entry.object]) });
  }
  const files: StandingText[] = [];
  const read = new Set<string>();
  const byGit = ({ path }: StandingText): number => (merged?.has(path) ? 0 : 1);
  for (const { path, link, file } of [...texts.values()].sort((a, b) => byGit(a) - byGit(b))) {
    if (read.has(file)) continue;
    read.add(file);
    if (!(await holdsEntry(worktree, { path, link }, merged?.get(path))) && !(await holdsEntry(worktree, { path, link }, heads.get(path)))) files.push({ path, link });
  }
  return { text: { files, staged }, stands: [...stands] };
}

/** Whether the worktree and the index still hold everything a copy was made of. False where that cannot be read. */
async function stillHolds(worktree: string, text: WrittenText, copy: KeptCopy): Promise<boolean> {
  try {
    for (const { path, link } of text.files) {
      const standing = await standingAt(worktree, path);
      if (standing?.path !== path || standing.stats.isSymbolicLink() !== link || !(link || standing.stats.isFile())) return false;
      if ((await objectOf(join(worktree, path), link, 64)) !== (await objectOf(copiedFile(copy, path), link, 64))) return false;
    }
    if (text.staged.length === 0) return true;
    const index = new Set(parts(await gitBytes(worktree, ["ls-files", "--stage", "-z"])));
    return text.staged.every(({ path, mode, object }) => index.has(`${mode} ${object} 0\t${path}`));
  } catch {
    return false;
  }
}

/** The line of git's words that says why it failed: the first that opens as an error's, or the first. */
function whyOf(said: string): string {
  const lines = said.split("\n");
  return lines.find((line) => /^(?:error|fatal): /u.test(line)) ?? lines[0] ?? "";
}

/** The words of an error. */
const wordsOf = (error: unknown): string => (error instanceof Error ? error.message : String(error));

/** Tries `git merge --abort`, and where it fails, stages what stands at the paths given, ignored files too, and tries it once more. Gives why the last command failed, or null where the merge was taken back. */
async function aborted(worktree: string, stands: readonly string[]): Promise<string | null> {
  const abort = (): ReturnType<typeof gitIn> => gitIn(worktree, ["merge", "--abort"], { LC_ALL: "C" });
  const first = await abort();
  if (!first.failed) return null;
  if (stands.length === 0) return whyOf(first.said);
  try {
    await gitBytes(worktree, ["--literal-pathspecs", "-c", "core.safecrlf=false", "-c", "advice.addEmbeddedRepo=false", "add", "--all", "--force", "--pathspec-from-file=-", "--pathspec-file-nul"], stands.map((path) => `${path}\0`).join(""));
  } catch (error) {
    return whyOf(wordsOf(error));
  }
  const second = await abort();
  return second.failed ? whyOf(second.said) : null;
}

/**
 * Takes back the merge under way in the worktree, whatever was written in it,
 * and keeps in `kept`, the work item's folder of copies
 * (`taken-back-copies.ts#takenBackFolder`), a copy of the text the take-back
 * drops (`foundIn`). The copy is made first, and where it cannot be made, as
 * for a daemon with no run folder (`kept` null), nothing in the worktree or
 * the index is changed. Where nothing was written, no copy is made. Then the
 * index is refreshed, so a file whose content did not change is not read as
 * edited, and git is asked (`aborted`). Where git takes the merge back in
 * neither try, the merge stays under way, and the copy stays only where the
 * worktree or the index no longer holds everything it holds. It throws
 * nothing, and gives why it failed.
 */
export async function takeMergeBack(worktree: string, kept: string | null): Promise<TakenBack> {
  let found: Found;
  let copy: KeptCopy | null = null;
  try {
    found = await foundIn(worktree);
    if (found.text.files.length + found.text.staged.length > 0) {
      if (kept === null) throw new Error("the daemon keeps no run folder");
      copy = await keepCopy(kept, worktree, found.text);
    }
  } catch (error) {
    return { failed: `no copy of what was written in it could be kept, so nothing was changed: ${wordsOf(error).split("\n")[0] ?? ""}`, copy: null };
  }
  await gitIn(worktree, ["update-index", "-q", "--refresh"]);
  const failed = await aborted(worktree, found.stands);
  if (failed === null || copy === null || !(await stillHolds(worktree, found.text, copy))) return { failed, copy };
  return removeCopy(copy).then(
    () => ({ failed, copy: null }),
    () => ({ failed, copy }),
  );
}
