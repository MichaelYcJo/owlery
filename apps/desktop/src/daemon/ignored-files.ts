// The files of a worktree that git ignores, as one read of them holds them,
// and what differs between two reads (issue #2028, S27). A check loads such a
// file as it stands and no review is shown it, so Owlery reads them before
// and after each stage whose session may write.
//
// A read holds each file's change time, size and number, and no text. The
// system sets the change time at each write, rename and change of a file's
// times or rights, and gives no call that sets it to a time a program names,
// so a file written again at its old size, whose modification time was then
// put back, still differs. What the read cannot tell is whether such a file
// holds another text than before, who wrote it, and what changed while no
// stage ran.
//
// The daemon runs `readIgnored` in a thread of its own (`ignored-reads.ts`),
// since a worktree's dependencies are tens of thousands of files, so this
// module reads the disk without turns of an event loop, starts nothing and
// imports nothing of the daemon's.
import { type BigIntStats, closeSync, existsSync, lstatSync, openSync, readFileSync, readdirSync, renameSync, writeFileSync, writeSync } from "node:fs";
import { join } from "node:path";

/** What became of a file between two reads. */
export type IgnoredIs = "new" | "changed" | "gone";

/** One path git lists as ignored whose files changed: a folder ignored whole, with `/` at its end, or the empty text, which stands for every file git ignores by itself. `paths` names its files where they are few, and is null otherwise. */
export interface ChangedFolder {
  folder: string;
  counts: Record<IgnoredIs, number>;
  paths: [path: string, is: IgnoredIs][] | null;
}

/** The most files of one folder a text names by their paths (S27). */
export const FILES_NAMED = 5;

/** One read of a worktree's ignored files, as the daemon asks for it. */
export interface IgnoredRead {
  /** The worktree's top. */
  worktree: string;
  /** What git lists as ignored there, each from the top, a folder ignored whole with `/` at its end. */
  listed: readonly string[];
  /** The file that holds the read to compare this one with, or null where there is none to compare with. */
  against: string | null;
  /** The file that holds what the comparisons of earlier reads came to, which this one's is added to. */
  changed: string;
  /** The file this read is written to, or null where no later read compares with it. */
  into: string | null;
}

/** What one folder held at a read: the name and the stamp of each of its files, one after the other. */
type Held = string[];
/** A folder's changes by their paths, each with what the file is and the listed folder it stands below. */
type Changes = Map<string, [is: IgnoredIs, folder: string]>;

/** What of a file differs once a program wrote it. */
const stamp = (of: BigIntStats): string => `${String(of.ctimeNs)}:${String(of.size)}:${String(of.ino)}`;
const codeOf = (error: unknown): string | undefined => (error as NodeJS.ErrnoException).code;
const below = (folder: string, name: string): string => (folder === "" ? name : `${folder}/${name}`);

const isGone = (error: unknown): boolean => ["ENOENT", "ENOTDIR"].includes(codeOf(error) ?? "");
const isRefused = (error: unknown): boolean => ["EACCES", "EPERM"].includes(codeOf(error) ?? "");

/** The stamp of a path, null where nothing stands there, as where a program removed it during the read, and a mark where a folder above it lets nobody look, so the file is not taken for gone. */
function stampAt(path: string): string | null {
  try {
    return stamp(lstatSync(path, { bigint: true }));
  } catch (error) {
    if (isGone(error)) return null;
    if (isRefused(error)) return "refused";
    throw error;
  }
}

/** Gives each folder of the worktree that holds an ignored file, from the top, with what it holds, one folder at a time. A link is a file and is not followed. */
function eachFolder(worktree: string, listed: readonly string[], give: (folder: string, held: Held) => void): void {
  const alone = new Map<string, Held>();
  const holds = (path: string): void => {
    const at = path.lastIndexOf("/");
    const [folder, name] = [path.slice(0, Math.max(at, 0)), path.slice(at + 1)];
    const is = stampAt(join(worktree, path));
    if (is !== null) alone.set(folder, [...(alone.get(folder) ?? []), name, is]);
  };
  // Git lists a folder that holds nothing but ignored files and, beside it, each folder and file in it that a pattern names, so what stands below a listed folder is read with that folder alone.
  const whole = new Set(listed.filter((path) => path.endsWith("/")));
  for (const path of listed) {
    if (folderOf(path.replace(/\/$/u, ""), whole) !== "") continue;
    if (!path.endsWith("/")) {
      holds(path);
      continue;
    }
    const open = [path.slice(0, -1)];
    for (let folder = open.pop(); folder !== undefined; folder = open.pop()) {
      let entries;
      try {
        entries = readdirSync(join(worktree, folder), { withFileTypes: true });
      } catch (error) {
        if (isGone(error)) continue;
        if (!isRefused(error)) throw error;
        // Its own stamp is all that can be read of it, and stands under the empty name.
        const is = stampAt(join(worktree, folder));
        if (is !== null) give(folder, ["", is]);
        continue;
      }
      const held: Held = [];
      for (const entry of entries) {
        if (entry.isDirectory()) {
          open.push(below(folder, entry.name));
          continue;
        }
        const is = stampAt(join(worktree, folder, entry.name));
        if (is !== null) held.push(entry.name, is);
      }
      if (held.length > 0) give(folder, held);
    }
  }
  for (const [folder, held] of alone) give(folder, held);
}

/** The names of a folder with their stamps. */
const byName = (held: Held): Map<string, string> => new Map(Array.from({ length: held.length / 2 }, (_, at) => [held[2 * at] ?? "", held[2 * at + 1] ?? ""]));

/** The listed folder a path stands below, or the empty text where git lists the path by itself. */
function folderOf(path: string, listed: ReadonlySet<string>): string {
  for (let at = path.indexOf("/"); at !== -1; at = path.indexOf("/", at + 1)) if (listed.has(path.slice(0, at + 1))) return path.slice(0, at + 1);
  return "";
}

/** The lines of a kept read: what git listed then, and each folder with what it held, still as text, so a large read is parsed one folder at a time. */
function keptRead(file: string): { listed: string[]; folders: Map<string, string> } {
  const [first = "", ...lines] = readFileSync(file, "utf8").split("\n");
  const folders = new Map<string, string>();
  for (let at = 0; at + 1 < lines.length; at += 2) folders.set(JSON.parse(lines[at] ?? "") as string, lines[at + 1] ?? "");
  return { listed: JSON.parse(first) as string[], folders };
}

/** What a file came to over two comparisons, `was` the earlier: null where it is as it stood before both, as a file made and then removed. */
function over(was: IgnoredIs | undefined, is: IgnoredIs): IgnoredIs | null {
  if (was === undefined || is === "gone") return was === "new" ? null : is;
  return was === "new" ? "new" : "changed";
}

const compared = (file: string): Changes => (existsSync(file) ? new Map(JSON.parse(readFileSync(file, "utf8")) as [string, [IgnoredIs, string]][]) : new Map());

/** What the changes come to for each folder git listed, the folder with the fewest changed files first. */
export function changedFolders(changes: Iterable<[path: string, [is: IgnoredIs, folder: string]]>): ChangedFolder[] {
  const folders = new Map<string, [string, IgnoredIs][]>();
  for (const [path, [is, folder]] of changes) {
    const held = folders.get(folder);
    if (held === undefined) folders.set(folder, [[path, is]]);
    else held.push([path, is]);
  }
  return [...folders]
    .sort(([one, some], [other, more]) => some.length - more.length || (one < other ? -1 : 1))
    .map(([folder, paths]) => {
      const counts = { new: 0, changed: 0, gone: 0 };
      for (const [, is] of paths) counts[is] += 1;
      return { folder, counts, paths: paths.length > FILES_NAMED ? null : paths.sort(([one], [other]) => (one < other ? -1 : 1)) };
    });
}

/** Writes a file whole, through one beside it, so an end meanwhile leaves the one that stood. */
function writes(file: string, write: (to: number) => void): void {
  const part = `${file}.part`;
  const to = openSync(part, "w", 0o600);
  try {
    write(to);
  } finally {
    closeSync(to);
  }
  renameSync(part, file);
}

/**
 * Reads the ignored files of a worktree and compares them with the read
 * `against`, where one is given: what differs is added to what earlier
 * comparisons came to, in `changed`, and the read is written to `into`. It
 * gives what all comparisons so far came to. A path that is gone from git's
 * list and still stands in the worktree is no longer ignored and changed in
 * no way this read tells, so it is not named. One that git began to ignore
 * since the earlier read is new, also where it stood in the worktree then,
 * since that read holds no file git did not ignore. It throws where the disk
 * or a kept file does not read.
 */
export function readIgnored({ worktree, listed, against, changed, into }: IgnoredRead): ChangedFolder[] {
  const before = against === null ? null : keptRead(against);
  const changes = compared(changed);
  const tops = new Set([...(before?.listed ?? []), ...listed].filter((path) => path.endsWith("/")));
  const notes = (path: string, now: IgnoredIs): void => {
    const is = over(changes.get(path)?.[0], now);
    if (is === null) changes.delete(path);
    else changes.set(path, [is, folderOf(path, tops)]);
  };
  const walk = (to: number | null): void => {
    let lines: string[] = [JSON.stringify(listed)];
    const flush = (): void => {
      if (to !== null) writeSync(to, `${lines.join("\n")}\n`);
      lines = [];
    };
    eachFolder(worktree, listed, (folder, held) => {
      if (to !== null) lines.push(JSON.stringify(folder), JSON.stringify(held));
      if (lines.length > 1000) flush();
      if (before === null) return;
      const line = before.folders.get(folder);
      before.folders.delete(folder);
      if (line === JSON.stringify(held)) return;
      const [was, is] = [byName(line === undefined ? [] : (JSON.parse(line) as Held)), byName(held)];
      for (const [name, at] of is) if (was.get(name) !== at) notes(below(folder, name), was.has(name) ? "changed" : "new");
      for (const name of was.keys()) if (!is.has(name) && stampAt(join(worktree, folder, name)) === null) notes(below(folder, name), "gone");
    });
    flush();
  };
  if (into === null) walk(null);
  else writes(into, walk);
  for (const [folder, line] of before?.folders ?? []) for (const name of byName(JSON.parse(line) as Held).keys()) if (stampAt(join(worktree, folder, name)) === null) notes(below(folder, name), "gone");
  if (before !== null) writes(changed, (to) => writeFileSync(to, JSON.stringify([...changes])));
  return changedFolders(changes);
}

