// What a ready worktree is made from, read from a repository's main checkout
// as it stands: the commit a creation that names no base and no branch starts
// from, the texts of `.worktreeinclude` and `.worktreesetup`, the setup the
// person set for the repository (`person-setup.ts`), and, for each
// path the patterns of both give a new worktree, the kind, size and modification time of the
// path and of every entry under it, read without following a link. The
// keeper of ready worktrees (`ready-worktree.ts`) reads it when it makes a
// ready worktree and at each refresh, and makes the ready worktree again
// where it differs. Nothing here writes.
import { createHash } from "node:crypto";
import { type Stats } from "node:fs";
import * as nodeFs from "node:fs/promises";
import { createRequire } from "node:module";
import { join } from "node:path";
import { INCLUDE_FILE, type Included, includedPaths } from "./included-paths";
import { type PersonSetup, type StoredPersonSetup, isStoredPersonSetup, personSetupOf, samePersonSetup, storedPersonSetup } from "./person-setup";
import { SETUP_FILE } from "./worktree-setup";
import { defaultStart } from "./worktrees";

/** What a ready worktree was made from: the commit it stands at, the texts of the two setup files, null for a file that does not stand, the setup the person set, absent where they set none, as in a file an earlier build wrote, and for each included path, as git names it, the digest of what it holds (`walkDigest`). */
export interface MadeFrom {
  commit: string;
  include: string | null;
  setup: string | null;
  own?: StoredPersonSetup;
  paths: Record<string, string>;
}

/** The kind of an entry as the digest names it. */
function kindOf(stats: Stats): string {
  if (stats.isSymbolicLink()) return "link";
  if (stats.isDirectory()) return "folder";
  if (stats.isFile()) return "file";
  return "other";
}

/**
 * The digest of the entry at `path` and of every entry under it, read
 * without following a link: one line for each entry, its path below `path`,
 * its kind, its size and its modification time, the entries of a folder in
 * the order of their names. An entry that does not stand gives no line. A change of any entry's kind, size or modification time, an entry
 * added and an entry removed each change the digest; a change that keeps all
 * three of every entry does not. Electron's own `fs`, which the daemon runs
 * on, reads an `.asar` file as a folder of the archive's entries, each with
 * the time of the process that reads it, so a walk through it would differ
 * in each process and miss a change of the archive. Under Electron the walk
 * reads through `original-fs`, which reads the archive as the file it is, as
 * Node.js does; `original-fs` is a module of Electron alone, so outside
 * Electron the walk reads through `node:fs/promises`.
 */
export async function walkDigest(path: string): Promise<string> {
  const fs: Pick<typeof nodeFs, "lstat" | "readdir"> = process.versions.electron === undefined ? nodeFs : (createRequire(process.execPath)("original-fs") as typeof import("node:fs")).promises;
  const hash = createHash("sha256");
  const walk = async (entry: string, below: string): Promise<void> => {
    let stats: Stats;
    try {
      stats = await fs.lstat(entry);
    } catch {
      // An entry that does not stand adds no line, which tells it from any entry that does.
      return;
    }
    hash.update(`${below}\t${kindOf(stats)}\t${String(stats.size)}\t${String(stats.mtimeMs)}\n`);
    if (!stats.isDirectory()) return;
    const names = (await fs.readdir(entry).catch(() => [] as string[])).sort();
    for (const name of names) await walk(join(entry, name), below === "" ? name : `${below}/${name}`);
  };
  await walk(path, "");
  return hash.digest("hex");
}

/** The text of a file of the main checkout, or null where none stands or it cannot be read as a file. */
async function textOf(file: string): Promise<string | null> {
  return nodeFs.readFile(file, "utf8").catch(() => null);
}

/**
 * What the main checkout `repo` holds now of what a ready worktree is made
 * from, every part but the commit: the two setup files' texts, the setup the
 * person set, `own`, and the digest of each path the include file and the
 * person's patterns give a new worktree (`included-paths.ts#includedPaths`),
 * so a file the person leaves out has no part in it. A take compares it at
 * the commit the creation starts from (`ready-worktree.ts#ReadyKeeper.take`),
 * and judges the person's lines by `included`, the reading that gave those
 * paths, null where neither text names any. It throws
 * where git cannot read the included paths.
 */
export async function filesNow(repo: string, own: PersonSetup): Promise<{ files: Omit<MadeFrom, "commit">; included: Included | null }> {
  const [include, setup] = await Promise.all([textOf(join(repo, INCLUDE_FILE)), textOf(join(repo, SETUP_FILE))]);
  const paths: Record<string, string> = {};
  let read: Included | null = null;
  if (include !== null || own.patterns !== null) {
    const included = await includedPaths(repo, own.patterns);
    if (included.failure !== null) throw new Error(included.failure);
    read = included;
    // A folder is named with a slash at its end, and stands in the checkout without it.
    for (const path of included.paths) paths[path] = await walkDigest(join(repo, path.replace(/\/$/u, "")));
  }
  const stored = storedPersonSetup(own);
  return { files: { include, setup, ...(stored === undefined ? {} : { own: stored }), paths }, included: read };
}

/**
 * What a ready worktree of the repository whose main checkout is `repo`
 * would be made from now: the commit `worktrees.ts#defaultStart` gives,
 * read with no fetch, and `filesNow`. It throws where git cannot read the
 * commit or the included paths.
 */
export async function madeFromNow(repo: string, chosenBase: (repo: string) => string | null, own: PersonSetup): Promise<MadeFrom> {
  const [{ commit }, { files }] = await Promise.all([defaultStart(repo, chosenBase), filesNow(repo, own)]);
  return { commit, ...files };
}

/** Whether two readings name the same commit, the same texts, the same setup of the person's and the same included paths, each with the same digest. */
export function sameMadeFrom(a: MadeFrom, b: MadeFrom): boolean {
  const pathsOf = (made: MadeFrom): string => JSON.stringify(Object.entries(made.paths).sort(([x], [y]) => (x < y ? -1 : x > y ? 1 : 0)));
  return a.commit === b.commit && a.include === b.include && a.setup === b.setup && samePersonSetup(personSetupOf(a.own), personSetupOf(b.own)) && pathsOf(a) === pathsOf(b);
}

/** Whether a value read from the keeper's file is a reading of what a ready worktree was made from. */
export function isMadeFrom(value: unknown): value is MadeFrom {
  if (typeof value !== "object" || value === null) return false;
  const { commit, include, setup, own, paths } = value as Record<string, unknown>;
  const textOrNull = (text: unknown): boolean => text === null || typeof text === "string";
  return typeof commit === "string" && textOrNull(include) && textOrNull(setup) && (own === undefined || isStoredPersonSetup(own)) && typeof paths === "object" && paths !== null && !Array.isArray(paths) && Object.values(paths).every((digest) => typeof digest === "string");
}
