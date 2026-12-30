// The take-back of a merge of the base that Owlery began and that is still
// under way in a work item's worktree, whatever the crafter, a hook or a
// person wrote in it (#1875). `git merge --abort` refuses over some of what
// they wrote, such as a file edited after it was staged, and drops other text
// of theirs, such as a staged resolution, without a word. So `takeMergeBack`
// first finds the text the take-back would drop and has a copy of it kept
// (`taken-back-copies.ts`). It then stages what stands, so that git refuses to
// drop a file somebody saves after that, reads everything again, and asks git
// only where the copies hold all of it. Whether a merge is Owlery's to take
// back is each caller's to say: `take-base.ts`, `merge-pass-stages.ts`
// and `daemon-merge-pass.ts`.
import { isUtf8 } from "node:buffer";
import { createHash } from "node:crypto";
import { type Stats, createReadStream } from "node:fs";
import { lstat, readFile, readdir, readlink, stat } from "node:fs/promises";
import { join, posix, resolve } from "node:path";
import { listedWords } from "./chain/says";
import { execGit } from "./bounded-git";
import { whyNoGit } from "./planted-gitlinks-kept";
import { type KeptCopy, type StagedText, type StandingText, type WrittenText, copiedFile, copiedStaged, copySays, keepCopy, pathSaid, removeCopy } from "./taken-back-copies";
import { gitIn } from "./worktree-git";

/** How a take-back ended: the copies that stand, in the order they were made, and why the merge could not be taken back, or null where it was. */
export interface TakenBack {
  failed: string | null;
  copies: KeptCopy[];
}

/** What a sentence says of a take-back, after `Owlery` and before a stop: that it took the merge back or why it could not, and the copies that stand. */
export function takenBackSays(back: TakenBack): string {
  return `${back.failed === null ? "took it back" : `could not take it back: ${back.failed}`}${copySays(back.copies)}`;
}

/** A mode and an object of a commit, a tree or the index. */
interface Entry {
  mode: string;
  object: string;
}

/** A path the index holds otherwise than the head does: the head's entry, the index's where it holds one resolved, and whether it is in conflict. */
interface Changed {
  path: string;
  conflict: boolean;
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
export function gitBytes(worktree: string, args: string[], input = ""): Promise<Buffer> {
  return new Promise((done, reject) => {
    execGit(args, { cwd: worktree, encoding: "buffer", maxBuffer: Infinity, input }, (error, stdout, stderr) => (error ? reject(new Error(stderr.toString().trim() || error.message)) : done(stdout)));
  });
}

/** The parts git ended with a NUL. */
const parts = (printed: Buffer): string[] => printed.toString("utf8").split("\0").slice(0, -1);

/** Each path the index holds otherwise than the head does, a path added with intent to add and one in conflict among them. It throws where the name of one is no UTF-8, since what stands there could not be read by it. */
async function changedPaths(worktree: string): Promise<Changed[]> {
  const printed = await gitBytes(worktree, ["diff-index", "--cached", "--raw", "-z", "--no-renames", "HEAD"]);
  if (!isUtf8(printed)) throw new Error("a path of the merge has a name that is no UTF-8");
  const read = parts(printed);
  const changed = new Map<string, Changed>();
  for (let at = 0; at + 1 < read.length; at += 2) {
    const [mode = "", stagedMode = "", object = "", stagedObject = "", status = ""] = (read[at] ?? "").slice(1).split(" ");
    const path = read[at + 1] ?? "";
    const entry = (its: string, id: string): Entry | null => (/^0+$/u.test(its) ? null : { mode: its, object: id });
    changed.set(path, { path, conflict: status === "U" || changed.get(path)?.conflict === true, head: entry(mode, object), staged: entry(stagedMode, stagedObject) });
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

/** The object git would name the bytes given by, by the hash whose ids have the length given. */
const nameOf = (bytes: Buffer, length: number): string => createHash(length === 64 ? "sha256" : "sha1").update(`blob ${String(bytes.length)}\0`).update(bytes).digest("hex");

/** The object git would name the bytes of a file or a link by, with no filter, by the hash whose ids have the length given. */
async function objectOf(file: string, link: boolean, length: number): Promise<string> {
  if (link) return nameOf(await bytesOf(file, true), length);
  const hash = createHash(length === 64 ? "sha256" : "sha1");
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

/** What the take-back would drop, each path to stage before git is asked, and each path in conflict. */
interface Found {
  text: WrittenText;
  stages: string[];
  conflicts: string[];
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
 * path, since git otherwise leaves it as it stands. The paths to stage are
 * those where something stands, but such a folder, and those in conflict where
 * nothing does, since git checks no path in conflict before it writes there.
 */
async function foundIn(worktree: string): Promise<Found> {
  const changed = await changedPaths(worktree);
  const merged = await mergedByGit(worktree);
  const heads = new Map(changed.map(({ path, head }) => [path, head]));
  const texts = new Map<string, StandingText & { file: string }>();
  const stages = new Set<string>();
  const staged: StagedText[] = [];
  for (const { path, conflict, head, staged: entry } of changed) {
    const standing = await standingAt(worktree, path);
    const submodule = entry?.mode === SUBMODULE || merged?.get(path)?.mode === SUBMODULE || head?.mode === SUBMODULE;
    if (standing !== null && !(submodule && standing.stats.isDirectory() && (head === null || head.mode === SUBMODULE))) {
      if (!stages.has(standing.path)) for (const text of await textsIn(worktree, standing)) texts.set(text.path, text);
      stages.add(standing.path);
    }
    if (standing === null && conflict) stages.add(path);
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
  return { text: { files, staged }, stages: [...stages], conflicts: changed.flatMap(({ path, conflict }) => (conflict ? [path] : [])) };
}

/** Whether a copy holds, at the path given, a text of the object given by the longer hash, as a file or as a staged text, a link as a link. */
async function copyHolds(copy: KeptCopy, path: string, link: boolean, object: string): Promise<boolean> {
  for (const at of [copiedFile(copy, path), copiedStaged(copy, path)]) {
    const stats = await lstatOrNull(at);
    if (stats !== null && (link ? stats.isSymbolicLink() : stats.isFile()) && (await objectOf(at, link, 64)) === object) return true;
  }
  return false;
}

/** Whether a staged text is what the repository's filters make of the file that stands at its path, as the staging of that file leaves it. False where that cannot be read. */
async function madeOfFile(worktree: string, { path, mode, object }: StagedText): Promise<boolean> {
  try {
    const standing = await standingAt(worktree, path);
    if (mode === LINK || standing?.path !== path || !standing.stats.isFile()) return false;
    return (await gitBytes(worktree, ["-c", "core.safecrlf=false", "hash-object", `--path=${path}`, "--", join(worktree, path)])).toString("utf8").trim() === object;
  } catch {
    return false;
  }
}

/** What of a text no copy holds, by its path and its bytes. Once the take-back staged what stands, a staged text that is only what a filter makes of its file is no text of its own. It throws where a file or a copy cannot be read. */
async function notHeld(worktree: string, text: WrittenText, copies: readonly KeptCopy[], staged: boolean): Promise<WrittenText> {
  const held = async (path: string, link: boolean, object: string): Promise<boolean> => {
    for (const copy of copies) if (await copyHolds(copy, path, link, object)) return true;
    return false;
  };
  const left: WrittenText = { files: [], staged: [] };
  for (const file of text.files) if (copies.length === 0 || !(await held(file.path, file.link, await objectOf(join(worktree, file.path), file.link, 64)))) left.files.push(file);
  for (const each of text.staged) if (!(await held(each.path, each.mode === LINK, nameOf(each.bytes, 64))) && !(staged && (await madeOfFile(worktree, each)))) left.staged.push(each);
  return left;
}

/** Each path a text stands at, once. */
const pathsOf = ({ files, staged }: WrittenText): string[] => [...new Set([...files, ...staged].map(({ path }) => path))].sort();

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

/** Stages what stands at the paths given, ignored files too, and that nothing stands at one in conflict. In a sparse checkout git stages a path outside it only where `--sparse` says so, an option the oldest git Owlery runs with does not know, so it is named there alone. It throws git's words. */
async function stage(worktree: string, paths: readonly string[]): Promise<void> {
  const sparse = (await gitIn(worktree, ["config", "--type=bool", "--get", "core.sparseCheckout"])).printed[0] === "true";
  await gitBytes(worktree, ["--literal-pathspecs", "-c", "core.safecrlf=false", "-c", "advice.addEmbeddedRepo=false", "add", "--all", "--force", ...(sparse ? ["--sparse"] : []), "--pathspec-from-file=-", "--pathspec-file-nul"], paths.map((path) => `${path}\0`).join(""));
}

/** Marks the paths given as in conflict again, after a take-back that staged them and failed, so that nobody commits a file with git's marks in it as resolved. A path whose staged text no copy and no file holds stays staged. Where git does not, or does not know the option, the paths stay staged. */
async function inConflictAgain(worktree: string, conflicts: ReadonlySet<string>, copies: readonly KeptCopy[]): Promise<void> {
  try {
    const left = new Set((await notHeld(worktree, (await foundIn(worktree)).text, copies, true)).staged.map(({ path }) => path));
    const again = [...conflicts].filter((path) => !left.has(path));
    if (again.length > 0) await gitBytes(worktree, ["update-index", "--unresolve", "--", ...again]);
  } catch {
    // The merge stays under way either way, and its failure is the sentence's.
  }
}

/** How often a take-back reads what was written, and goes on from what it read, before the merge is left under way. A take-back with something to copy takes one read that copies and one that finds nothing more, and each text written meanwhile takes one or two more. */
const TRIES = 5;

/**
 * Takes back the merge under way in the worktree, whatever was written in it,
 * and keeps in `kept`, the work item's folder of copies
 * (`taken-back-copies.ts#takenBackFolder`), a copy of the text the take-back
 * drops (`foundIn`). Each try does this:
 *
 * 1. It reads that text. Where a copy lacks some of it, it copies that and
 *    the next try reads again, since a file can be saved while one is copied.
 *    Where nothing was written, no copy is made. Where the copy cannot be
 *    made, as for a daemon with no run folder (`kept` null), the take-back
 *    ends, and where no try staged anything, nothing in the worktree or the
 *    index was changed.
 * 2. It stages what stands (`stage`), so that git refuses to take the merge
 *    back over a file that is saved after that, which git does not check at a
 *    path in conflict.
 * 3. It reads the text once more, and goes on to the next try where a copy
 *    lacks some of it.
 * 4. It asks git. Where git fails, the next try reads again, and goes on
 *    only where something was written meanwhile, which git may have refused over.
 *
 * So a text goes with no copy only where it is written after a read and before
 * the command of git that follows it, and git does not check it: a text
 * another git stages then, a file git ignores that is made then where none
 * stood, and a file saved between git's own check of it and git's write to it.
 *
 * Where no try took the merge back, it stays under way, with the paths that
 * were in conflict marked so again (`inConflictAgain`), and a copy stays only
 * where the worktree or the index no longer holds everything it holds, or
 * could not be read. It throws nothing, and gives why the last try failed.
 * Where a stage planted a repository in the worktree, which the staging could
 * enter, it tries nothing and gives that (`planted-gitlinks-kept.ts#whyNoGit`).
 */
export async function takeMergeBack(worktree: string, kept: string | null): Promise<TakenBack> {
  const planted = await whyNoGit(worktree);
  if (planted !== null) return { failed: planted, copies: [] };
  const made: { copy: KeptCopy; text: WrittenText }[] = [];
  const conflicts = new Set<string>();
  const copies = (): KeptCopy[] => made.map(({ copy }) => copy);
  const wroteSays = (text: WrittenText): string => `something went on writing in it, at ${listedWords(pathsOf(text).map(pathSaid))}`;
  let staged = false;
  let refused = false;
  let failed = "";
  for (let tried = 0; tried < TRIES; tried += 1) {
    let stages: string[];
    try {
      const found = await foundIn(worktree);
      stages = found.stages;
      for (const path of found.conflicts) conflicts.add(path);
      const text = await notHeld(worktree, found.text, copies(), staged);
      if (pathsOf(text).length > 0) {
        if (kept === null) throw new Error("the daemon keeps no run folder");
        made.push({ copy: await keepCopy(kept, worktree, text), text });
        failed = wroteSays(text);
        refused = false;
        continue;
      }
      // Nothing was written meanwhile, so git failed for another reason, and may have changed some files before it failed, which another staging would take for the merge's.
      if (refused) break;
    } catch (error) {
      failed = `no copy of what was written in it could be kept, so ${staged ? "it was left under way" : "nothing was changed"}: ${wordsOf(error).split("\n")[0] ?? ""}`;
      break;
    }
    try {
      if (stages.length > 0) {
        await stage(worktree, stages);
        staged = true;
      }
      const since = await notHeld(worktree, (await foundIn(worktree)).text, copies(), staged);
      if (pathsOf(since).length > 0) {
        failed = wroteSays(since);
        continue;
      }
    } catch (error) {
      failed = whyOf(wordsOf(error));
      continue;
    }
    const aborted = await gitIn(worktree, ["merge", "--abort"], { LC_ALL: "C" });
    if (!aborted.failed) return { failed: null, copies: copies() };
    failed = whyOf(aborted.said);
    refused = true;
  }
  if (staged) await inConflictAgain(worktree, conflicts, copies());
  const left: KeptCopy[] = [];
  for (const { copy, text } of made) {
    if (!(await stillHolds(worktree, text, copy)) || !(await removeCopy(copy).then(() => true, () => false))) left.push(copy);
  }
  return { failed, copies: left };
}
