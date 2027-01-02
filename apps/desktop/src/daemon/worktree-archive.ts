// The store of an archive that removes a work item's folder: what the archive
// would keep and leave out of a worktree (`readArchive`), the store it keeps
// the work in, `archives/<work item id>/` of the daemon's run folder
// (`keepInStore`), the removal of the folder once the store holds the work
// (`removeArchived`), the plan and the act of a restore that puts the
// worktree back at its folder (`planRestore`, `restoreFromStore`), and what a
// daemon finds at its start of an archive or a restore the end of the daemon
// before it cut (`recoverStores`), what a store keeps as a delete's loss
// names it (`storedWork`), and the removal of a store, its manifest first
// (`removeStore`). The store holds the kept files as plain
// files, what the index staged, a git bundle of the commits no other
// branch, no remote and no tag holds, a copy of the work item's directory of
// records, which the lists read while the store stands (`storedRecord`), and a
// manifest that names them and the work item's issue, so nothing is written
// into the person's repository but the objects a restore needs back
// (docs/architecture.md, "State lives in three places"). A restore takes
// nothing from the copy of the records, which come back as every other file
// of the worktree does. The daemon's acts that call it stand in
// `daemon-archive.ts`.
import { execFile } from "node:child_process";
import { createHash } from "node:crypto";
import { type Stats, existsSync, lstatSync, readFileSync, readdirSync } from "node:fs";
import { constants as files } from "node:fs";
import { cp, lstat, mkdir, realpath, rename, rm, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import type { WorkItemIssue } from "../shared/protocol-github";
import { ROOT } from "../shared/protocol-repository";
import type { ArchiveKept, ArchivePlan, RestorePlan } from "../shared/protocol-work-item";
import { commitRunner, endedAtClose, execGit, gitLimitMs, gitWith } from "./bounded-git";
import { branchTakenBack } from "./branch-making";
import { branchHead } from "./branch-since-base";
import { hooksNamed } from "./hook-stands";
import { pastFlags } from "./index-copy";
import { type PersonSetup, newSetup } from "./person-setup";
import { whyNoGit } from "./planted-gitlinks-kept";
import { SHOTS_FOLDER } from "./shot-links";
import { begins } from "./under-way";
import { BRANCH_OUTPUT_BYTES, branchExists, git, gitIn, gitSaying } from "./worktree-git";
import { standsAt, unopened } from "./submodule-look";
import { submodulesHeld } from "./submodule-loss";
import { type StoredWork, linkedAt, listedWorktrees, placeOf, removeWorktree } from "./worktree-loss";
import { addWorktree } from "./worktree-making";
import { MAIN_CHECKOUT } from "./worktree-repository";
import { readSetup } from "./worktree-setup";
import { underWay } from "./worktree-stands";

/** The folder of the run folder that holds a store for each work item whose folder an archive removed, named by the work item's id. */
export const ARCHIVES_FOLDER = "archives";
const MANIFEST = "manifest.json";
/** The folder of a store that holds each file it keeps, at the path it had from the worktree's top. */
export const STORE_FILES = "files";
/** The folder of a store that holds the copy of the work item's directory of records, at the path it had from the worktree's top. One that stands is whole (`putRecord`). */
export const STORE_RECORD = "record";
const STAGED = "staged";
const BUNDLE = "commits.bundle";
/** Written before the removal of the folder begins: a store that holds it and not `REMOVED` is one whose folder may be gone in part. */
const REMOVING = "removing";
/** Written once git removed the folder whole: a store that holds it left no worktree, so a worktree git lists at its folder is no step of the store's, and nothing of the store removes it. */
const REMOVED = "removed";
/** Written before a restore begins: a store that holds it is one whose worktree may stand in part. */
const RESTORING = "restoring";
/** How many ignored folders a plan names; a folder past them is kept. */
const LEFT_OUT_LISTED = 500;

/** One path whose staged state differs from the commit: the index's mode and object, both null where the index no longer holds the path. */
export interface StagedEntry {
  path: string;
  mode: string | null;
  object: string | null;
}

/**
 * The manifest of a store, written last, so a store that holds one holds
 * everything it names. `kept` names the paths it copied, a folder ending in
 * a slash, `deleted` the tracked paths the folder no longer held, `staged`
 * the index's entries that differ from the commit, `intentToAdd` the paths
 * the index held as intent-to-add entries, which `git status` marks ` A` and
 * `staged` holds none of, and `leftOut` the ignored folders it did not keep.
 * `issue` is the issue the `issue.md` of the work item's directory named at
 * the archive, or null where the worktree named none. A manifest an earlier
 * build wrote has no such field, and one whose field is neither null nor an
 * issue is read as one that has none. `record` is the path of the work item's
 * directory of records from the worktree's top, whose copy the store holds
 * under `STORE_RECORD`, or null where the worktree held none. It is missing
 * where the store held no copy when the manifest was written: in an earlier
 * build's manifest, and where the archive could not make the copy
 * (`keepInStore`). `archived-record.ts` makes the copy of such a store at a
 * start of the daemon, and reads there the issue its manifest does not say. A
 * daemon of an earlier build passes over both fields and over the copy, so the
 * version stays 1.
 */
export interface Manifest {
  version: 1;
  id: number;
  repo: string;
  worktree: string;
  head: { branch: string | null; commit: string };
  archivedAt: number;
  kept: { changed: string[]; untracked: string[]; ignored: string[] };
  deleted: string[];
  staged: StagedEntry[];
  intentToAdd: string[];
  leftOut: string[];
  bundle: boolean;
  issue?: WorkItemIssue | null;
  record?: string | null;
}

/** What `readArchive` read: the plan a person reads, but whether the chain runs, which the daemon adds, and what the store is kept from. */
export interface ArchiveRead extends Omit<ArchivePlan, "chain"> {
  worktree: string;
  head: { branch: string | null; commit: string } | null;
  paths: Pick<Manifest, "deleted" | "staged" | "intentToAdd"> & { changed: string[]; untracked: string[]; ignored: string[] };
  /** Every ignored folder, the first `LEFT_OUT_LISTED` of which the archive leaves out. */
  folders: string[];
  /** A digest of what the folder holds, as `heldIn` reads it: the stamp without `removable`, so a lock set after the read does not move it. A read that `removable` refused before it read the folder holds the stamp. */
  held: string;
}

const NO_KEPT: ArchiveKept = { changed: 0, deleted: 0, staged: 0, untracked: 0, ignored: 0 };

/** The system's `du`, by its full path, so no folder of `PATH` and no file of the worktree it starts in says which one runs. */
const DU = "/usr/bin/du";

/** The kilobytes `<du> -sk` prints for each path, run in `cwd`, by the path as it printed it. A path it could not measure is missing, as is each one it had not measured yet where it was ended: at `gitLimitMs`, since it reads the folders git reads, or by the daemon's stop (`under-way.ts`). */
function measured(cwd: string, paths: readonly string[], du: string): Promise<Map<string, number>> {
  return new Promise((resolve) => {
    if (paths.length === 0) return resolve(new Map());
    // `du` measures what it can and exits with 1 where one path failed, so its output is read either way.
    const child = execFile(du, ["-sk", "--", ...paths], { cwd, encoding: "utf8", maxBuffer: BRANCH_OUTPUT_BYTES, timeout: gitLimitMs(), killSignal: "SIGKILL" }, (_error, stdout) => {
      over();
      const sizes = new Map<string, number>();
      for (const line of String(stdout ?? "").split("\n")) {
        const found = /^(\d+)\t(.*)$/.exec(line);
        if (found) sizes.set(found[2] ?? "", Number(found[1]));
      }
      resolve(sizes);
    });
    const kill = (): void => void child.kill("SIGKILL");
    const over = begins({ name: "du", deletes: () => false, end: kill, kill });
  });
}

/** A path's kind, mode, size and time of change, or null where nothing stands there. */
function statOf(path: string): [number, number, number] | null {
  try {
    const stats = lstatSync(path);
    return [stats.mode, stats.size, stats.mtimeMs];
  } catch {
    return null;
  }
}

/** The tracked paths `git status --porcelain=v1 -z --no-renames` printed, sorted by kind, or the sentence of a conflict where an entry is unmerged. */
function sorted(status: string, index: Map<string, { mode: string; object: string }>): ArchiveRead["paths"] & { conflict: boolean } {
  const paths: ArchiveRead["paths"] & { conflict: boolean } = { changed: [], deleted: [], staged: [], intentToAdd: [], untracked: [], ignored: [], conflict: false };
  for (const entry of status.split("\0")) {
    if (entry.length <= 3) continue;
    const x = entry[0] ?? " ";
    const y = entry[1] ?? " ";
    const path = entry.slice(3);
    if (x === "?") {
      paths.untracked.push(path);
      continue;
    }
    if (x === "U" || y === "U" || (x === "A" && y === "A") || (x === "D" && y === "D")) paths.conflict = true;
    if (x !== " ") {
      const staged = index.get(path);
      paths.staged.push({ path, mode: staged?.mode ?? null, object: staged?.object ?? null });
    }
    // An intent-to-add entry is marked in the worktree's column alone: its bytes are kept as a changed file's, and the entry is added again at the restore.
    if (x === " " && y === "A") paths.intentToAdd.push(path);
    if (x === "D" || y === "D") paths.deleted.push(path);
    else paths.changed.push(path);
  }
  return paths;
}

/** The path a folder entry of git's lists names, without the slash git ends a folder with. */
const bare = (path: string): string => (path.endsWith("/") ? path.slice(0, -1) : path);

/** What a linked worktree's folder holds, as git's lists and the disk give it, and the digest of it all: its folder and head, `git status`, the ignored entries, the staged entries, and the kind, mode, size and time of change of each path an archive keeps, with a sentence for each folder git could not open, whose files it names in no list. Git looks inside no submodule here, whose files an archive does not keep, and each tracked file is compared, whatever the index says of it (`index-copy.ts#pastFlags`). */
async function contentOf(worktree: string, own: { folder: string; head: string | null; branch: string | null }) {
  const [status, { stdout: others, stderr: warned }, staged] = await Promise.all([
    // NUL ends each path, so a path is as it is on disk. A moved file is two entries, each with one path. No program that watches files answers for the disk.
    pastFlags(worktree, (env) => git(worktree, ["--no-optional-locks", "-c", "core.fsmonitor=false", "status", "--porcelain=v1", "-z", "--untracked-files=all"], BRANCH_OUTPUT_BYTES, env)),
    gitSaying(worktree, ["ls-files", "--others", "--ignored", "--exclude-standard", "--directory", "-z"], BRANCH_OUTPUT_BYTES, { ...process.env, LC_ALL: "C" }),
    git(worktree, ["ls-files", "--stage", "-z"], BRANCH_OUTPUT_BYTES),
  ]);
  const index = new Map<string, { mode: string; object: string }>();
  const submodules: string[] = [];
  for (const entry of staged.split("\0")) {
    const found = /^(\d+) ([0-9a-f]+) (\d)\t(.*)$/s.exec(entry);
    if (!found) continue;
    const [, mode = "", object = "", stage = "", path = ""] = found;
    if (stage === "0") index.set(path, { mode, object });
    // An initialized submodule holds a `.git`, and git names no file in the folder of one that holds none.
    if (mode === "160000" && (await standsAt(worktree, path)) !== null) submodules.push(path);
  }
  // The repository of a deinitialized one stands in the worktree's git directory, which goes with the folder.
  submodules.push(...(await submodulesHeld((await git(worktree, ["rev-parse", "--absolute-git-dir"])).trim())).filter((path) => !submodules.includes(path)));
  const paths = sorted(status, index);
  const listedOthers = others.split("\0").filter((path) => path !== "");
  // Git lists a folder that holds no tracked file and whose ignored files it lists one by one, and each folder between: such a folder is no ignored folder, and its files are kept. A folder it lists whole has nothing of it listed under it.
  const holding = new Set(listedOthers.flatMap((path) => bare(path).split("/").slice(0, -1).map((_, at, parts) => `${parts.slice(0, at + 1).join("/")}/`)));
  const folders = listedOthers.filter((path) => path.endsWith("/") && !holding.has(path));
  paths.ignored = [...listedOthers.filter((path) => !path.endsWith("/")), ...folders.slice(LEFT_OUT_LISTED)];
  const copied = [...paths.changed, ...paths.untracked, ...paths.ignored];
  const head = own.head === null ? null : { branch: own.branch, commit: own.head };
  const held = createHash("sha256")
    .update(JSON.stringify([own.folder, head, status, others, paths.staged, copied.map((path) => [path, statOf(join(worktree, bare(path)))])]))
    .digest("hex");
  return { paths, folders, submodules, shut: unopened(warned), copied, head, held };
}

/**
 * The digest of what the worktree at `worktree` holds, as `readArchive`
 * gives it in `held`, or null where git reads nothing in the repository,
 * lists no linked worktree at the folder, or the folder is gone. A lock does
 * not move it, so a removal git refused at a lock set after the read is told
 * from one that removed part of the folder.
 */
async function heldIn(repo: string, worktree: string): Promise<string | null> {
  const listed = await git(repo, MAIN_CHECKOUT, BRANCH_OUTPUT_BYTES).catch(() => null);
  const own = listed === null ? undefined : linkedAt(listed, worktree);
  if (own === undefined || !existsSync(worktree)) return null;
  // A folder whose `.git` file went has git answer for whatever folder holds it, or fail.
  return contentOf(worktree, own).then(
    ({ held }) => held,
    () => null,
  );
}

/**
 * Reads what an archive of the worktree at `worktree`, of the repository
 * `repo`, that removes its folder would keep in the store `store` and leave
 * out. Nothing is changed. `linked` says whether git lists the folder as a
 * linked worktree of the repository. `removable` says why the folder cannot
 * be removed: the daemon keeps no run folder (`store` is null), git reads
 * nothing in the repository, a store stands at `store` already, which can
 * only be one of no work item the daemon lists, since a work item that has a
 * store is archived, the folder is gone, is the main checkout or is no worktree git
 * lists, the worktree is locked, a rebase, a merge, a cherry-pick, a revert
 * or a `git am` is under way in it, a stage planted a repository in it
 * (`planted-gitlinks-kept.ts#whyNoGit`), it holds a conflict git has not
 * resolved, a submodule's files or its repository stand in it, a
 * deinitialized one's among them, of which the store keeps neither, or git
 * cannot open a folder of it that it does not ignore, whose files the store
 * would lack and a removal leaves on the disk with git's entry of the worktree
 * gone. The ignored entries git lists as a folder are left out, the first
 * `LEFT_OUT_LISTED` of them, and an ignored file is kept. With
 * `sizes`, each left-out folder is measured with `DU`, or with the program `du` names in its place, and so is the folder,
 * less the kept files, for what the removal frees; without it no size is
 * read, which the act of the archive does not need. The stamp is read from
 * why the folder cannot be removed and from `held`: git's lists, the index's
 * staged entries and each kept file's kind, size and time of change, so a
 * file changed in place, or one that appears, moves it, and no size does.
 */
export async function readArchive(repo: string, worktree: string, options: { store: string | null; sizes: boolean; du?: string }): Promise<ArchiveRead> {
  const empty = { worktree, head: null, paths: { changed: [], deleted: [], staged: [], intentToAdd: [], untracked: [], ignored: [] }, folders: [], kept: NO_KEPT, leftOut: [], leftOutCount: 0, freesKilobytes: null };
  let listed: string | null;
  try {
    listed = await git(repo, MAIN_CHECKOUT, BRANCH_OUTPUT_BYTES);
  } catch {
    listed = null;
  }
  const own = listed === null ? undefined : linkedAt(listed, worktree);
  const linked = own !== undefined;
  const refused = (removable: string): ArchiveRead => {
    const stamp = createHash("sha256").update(removable).digest("hex");
    return { ...empty, linked, removable, stamp, held: stamp };
  };
  if (options.store === null) return refused("The daemon keeps no run folder, so it has nowhere to keep the files, and the archive keeps the folder.");
  if (listed === null) return refused(`Git reads nothing in ${repo}, so the archive keeps the folder.`);
  // A work item that is not archived has no store of its own, so a store at its store's folder is one of no work item the daemon lists, which the archive does not take the place of.
  if (existsSync(options.store)) return refused(`${options.store} holds an archive of no work item Owlery lists, so the archive keeps the folder.`);
  if (!existsSync(worktree)) return refused(`The folder ${worktree} is gone.`);
  if (own === undefined) {
    const main = listedWorktrees(listed)[0];
    return refused(main !== undefined && placeOf(main.folder) === placeOf(worktree) ? `${worktree} is the repository's main checkout, so the archive keeps the folder.` : `${worktree} is no worktree git lists, so the archive keeps the folder.`);
  }
  if (own.locked) return refused(`The worktree ${own.folder} is locked, so git does not remove it.`);
  const planted = await whyNoGit(worktree);
  if (planted !== null) return refused(`${planted}. Until then the archive keeps the folder.`);
  const [{ paths, folders, submodules, shut, copied, head, held }, under] = await Promise.all([contentOf(worktree, own), underWay(worktree)]);
  const removable = under !== null ? `${under.charAt(0).toUpperCase()}${under.slice(1)} is under way in the worktree, so the archive keeps the folder.` : paths.conflict ? "The worktree holds a conflict git has not resolved, so the archive keeps the folder." : submodules.length > 0 ? `The worktree holds the submodule ${submodules[0] ?? ""}, and an archive keeps neither its files nor its commits, so the archive keeps the folder.` : shut[0] !== undefined ? `${shut[0]} An archive would leave its files behind and out of the store, so the archive keeps the folder.` : null;
  const stamp = createHash("sha256").update(JSON.stringify([removable, held])).digest("hex");
  const listedFolders = folders.slice(0, LEFT_OUT_LISTED);
  let sizes = new Map<string, number>();
  let whole: number | undefined;
  if (options.sizes) {
    const { du = DU } = options;
    const [ofFolders, ofAll] = await Promise.all([measured(worktree, listedFolders, du), measured(worktree, ["."], du)]);
    sizes = ofFolders;
    whole = ofAll.get(".");
  }
  const keptKilobytes = copied.reduce((sum, path) => sum + Math.ceil(((lstatOrNull(join(worktree, bare(path)))?.blocks ?? 0) * 512) / 1024), 0);
  const { changed, deleted, untracked, ignored } = paths;
  return {
    worktree,
    head,
    paths: { changed, deleted, staged: paths.staged, intentToAdd: paths.intentToAdd, untracked, ignored },
    folders,
    linked,
    removable,
    kept: { changed: changed.length, deleted: deleted.length, staged: paths.staged.length, untracked: untracked.length, ignored: ignored.length },
    leftOut: listedFolders.map((path) => ({ path, kilobytes: sizes.get(path) ?? null })),
    leftOutCount: folders.length,
    freesKilobytes: whole === undefined ? null : Math.max(0, whole - keptKilobytes),
    stamp,
    held,
  };
}

function lstatOrNull(path: string): Stats | null {
  try {
    return lstatSync(path);
  } catch {
    return null;
  }
}

/** Copies a path as it stands, a link as a link with its target as written and a file with its mode, cloned on a volume that clones. */
async function copyPath(source: string, target: string): Promise<void> {
  await rm(target, { recursive: true, force: true });
  await mkdir(dirname(target), { recursive: true });
  await cp(source, target, { recursive: true, verbatimSymlinks: true, preserveTimestamps: true, mode: files.COPYFILE_FICLONE });
}

/**
 * Copies what a work item's directory of records holds into a folder that
 * stands: each file, and each link as a link with its target as written,
 * without the directory's own `SHOTS_FOLDER`. A pipe, a socket and a device
 * are passed over, since their copy would refuse the whole and the daemon
 * reads none. It throws where anything else cannot be read or written.
 */
export async function copyRecord(directory: string, folder: string): Promise<void> {
  // The directory may be a link itself, or stand below one, and the copy is to hold what it leads to.
  const source = await realpath(directory);
  const taken = async (path: string): Promise<boolean> => {
    if (path === join(source, SHOTS_FOLDER)) return false;
    const stats = await lstat(path);
    return stats.isFile() || stats.isDirectory() || stats.isSymbolicLink();
  };
  await cp(source, folder, { recursive: true, verbatimSymlinks: true, preserveTimestamps: true, mode: files.COPYFILE_FICLONE, filter: taken });
}

/**
 * Puts the copy of the directory of records `path`, named from the worktree's
 * top, into a store: `fill` writes it into the folder it is given, beside its
 * place, and one rename puts it at `STORE_RECORD`, so an end of the daemon in
 * the middle leaves no copy there. Where `fill` throws, as on a full disk,
 * what it wrote is removed and the failure is thrown.
 */
export async function putRecord(store: string, path: string, fill: (folder: string) => Promise<void>): Promise<void> {
  const making = join(store, `${STORE_RECORD}.new`);
  try {
    // What a start of the daemon left that ended before its rename.
    await rm(making, { recursive: true, force: true });
    await mkdir(join(making, path), { recursive: true, mode: 0o700 });
    await fill(join(making, path));
    await rename(making, join(store, STORE_RECORD));
  } catch (error) {
    await rm(making, { recursive: true, force: true }).catch(() => undefined);
    throw error;
  }
}

/**
 * Keeps what `read` names in the store `store`, a folder that must not
 * stand: each changed, untracked and ignored file of the worktree as it
 * stands under `files/`, with the ignored folders `keep` names, the bytes of
 * each object the index staged under `staged/`, a bundle of the commits of
 * the worktree's `HEAD` and of its branch that no other local branch, no
 * remote's branch and no tag holds, where there is one, a copy of the work
 * item's directory of records, `about.record` from the worktree's top, and the
 * manifest last, with the work item's issue as the caller read it, written
 * whole by a rename. Nothing of the worktree is changed. A store whose keeping
 * fails is removed, and the failure is thrown.
 *
 * The copy of the records alone fails nothing: where it cannot be made, as on
 * a full disk or at a file that cannot be read, what was made of it goes, the
 * log says why, and the manifest names no copy. A later start of the daemon
 * then makes it from the files the store keeps and from the archived commit,
 * while git holds that (`archived-record.ts`). It is made after everything
 * else the store keeps and after the manifest's bytes are on disk, so it takes
 * no space from them.
 */
export async function keepInStore(store: string, read: ArchiveRead, keep: readonly string[], about: { id: number; repo: string; at: number; issue: WorkItemIssue | null; record: string | null }): Promise<Manifest> {
  if (read.head === null) throw new Error("The worktree's HEAD names no commit, so the archive keeps the folder.");
  if (existsSync(store)) throw new Error(`A store of work item ${String(about.id)} stands already at ${store}.`);
  const { worktree, head, paths } = read;
  const kept = new Set(keep);
  const ignored = [...paths.ignored, ...read.folders.slice(0, LEFT_OUT_LISTED).filter((path) => kept.has(path))];
  const leftOut = read.folders.slice(0, LEFT_OUT_LISTED).filter((path) => !kept.has(path));
  try {
    await mkdir(join(store, STORE_FILES), { recursive: true, mode: 0o700 });
    for (const path of [...paths.changed, ...paths.untracked, ...ignored]) await copyPath(join(worktree, bare(path)), join(store, STORE_FILES, bare(path)));
    await mkdir(join(store, STAGED));
    for (const [number, entry] of paths.staged.entries()) {
      // A submodule's entry names a commit, which no blob holds.
      if (entry.object === null || entry.mode === "160000") continue;
      await writeFile(join(store, STAGED, String(number)), await blobOf(worktree, entry.object));
    }
    const tips = ["HEAD", ...(head.branch === null ? [] : [`refs/heads/${head.branch}`])];
    const not = ["--not", ...(head.branch === null ? [] : [`--exclude=${head.branch}`]), "--branches", "--remotes", "--tags"];
    const count = Number((await git(worktree, ["rev-list", "--count", ...tips, ...not])).trim());
    if (count > 0) await git(worktree, ["bundle", "create", "--quiet", join(store, BUNDLE), ...tips, ...not]);
    const manifest: Manifest = { version: 1, id: about.id, repo: about.repo, worktree, head, archivedAt: about.at, kept: { changed: paths.changed, untracked: paths.untracked, ignored }, deleted: paths.deleted, staged: paths.staged, intentToAdd: paths.intentToAdd, leftOut, bundle: count > 0, issue: about.issue, record: about.record };
    const written = (): Promise<void> => writeFile(join(store, `${MANIFEST}.new`), JSON.stringify(manifest), { mode: 0o600 });
    await written();
    if (about.record !== null) {
      const directory = join(worktree, about.record);
      try {
        await putRecord(store, about.record, (folder) => copyRecord(directory, folder));
      } catch (error) {
        console.error(`the records of work item ${String(about.id)} were not copied into its archive's store, so a start of the daemon is to make the copy: ${error instanceof Error ? error.message : String(error)}`);
        delete manifest.record;
        await written();
      }
    }
    await rename(join(store, `${MANIFEST}.new`), join(store, MANIFEST));
    return manifest;
  } catch (error) {
    await rm(store, { recursive: true, force: true });
    throw error;
  }
}

/** The bytes of an object of the repository. */
function blobOf(cwd: string, object: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    execGit(["cat-file", "blob", object], { cwd, encoding: "buffer", maxBuffer: BRANCH_OUTPUT_BYTES }, (error, stdout, stderr) => {
      if (error) reject(new Error(stderr.toString().trim() || error.message));
      else resolve(stdout);
    });
  });
}

/**
 * Removes the folder of a store's worktree, with `git worktree remove
 * --force`, once the store holds its manifest, and marks the store first so
 * a start finds a removal the daemon's end cut, and again once git removed
 * the folder whole, so neither a start nor a restore takes a worktree git
 * lists at the folder after it for one the removal left. `held` is what the folder
 * held when the store was kept (`ArchiveRead.held`). Where git refuses and
 * the folder still holds what it held, whatever lock was set meanwhile,
 * nothing was removed: the store goes, and git's words are thrown. Where it
 * holds otherwise, the store stays, with everything the folder held, and the
 * sentence says so.
 */
export async function removeArchived(store: string, manifest: Manifest, held: string): Promise<void> {
  await writeFile(join(store, REMOVING), "");
  try {
    await removeWorktree(manifest.repo, manifest.worktree, true);
  } catch (error) {
    const words = error instanceof Error ? error.message : String(error);
    if ((await heldIn(manifest.repo, manifest.worktree)) === held) {
      await removeStore(store);
      throw new Error(words);
    }
    throw new Error(`Git removed the folder in part: ${words} The store keeps every file the archive kept, and the next start of the daemon ends the removal.`);
  }
  await writeFile(join(store, REMOVED), "");
}

/**
 * Removes a store, its manifest first, so a store that keeps its manifest
 * keeps every file the manifest names: an end of the daemon that cuts the
 * removal leaves an incomplete store, which the next start removes and which
 * no start reads as a removal or a restore to end.
 */
export async function removeStore(store: string): Promise<void> {
  await rm(join(store, MANIFEST), { force: true });
  await rm(store, { recursive: true, force: true });
}

/** The issue a manifest's field `issue` names, null where it says the worktree named none, or undefined where the field is missing or holds anything else, as in an earlier build's manifest. */
function issueField(value: unknown): WorkItemIssue | null | undefined {
  if (value === null) return null;
  if (typeof value !== "object") return undefined;
  const { number, title, url } = value as Partial<Record<keyof WorkItemIssue, unknown>>;
  return typeof number === "number" && typeof title === "string" && typeof url === "string" ? { number, title, url } : undefined;
}

/** The path a manifest's field `record` names, null where it says the worktree held no directory of records, or undefined where the field is missing or holds anything else than the path of such a directory, as in an earlier build's manifest. */
function recordField(value: unknown): string | null | undefined {
  if (value === null) return null;
  const [root, threads, name = "", ...deeper] = typeof value === "string" ? value.split("/") : [];
  return root === ROOT && threads === "threads" && !["", ".", ".."].includes(name) && deeper.length === 0 ? (value as string) : undefined;
}

/** The manifest of a store, or null where it holds none, or one that does not read as this build's. */
export function readManifest(store: string): Manifest | null {
  try {
    const value = JSON.parse(readFileSync(join(store, MANIFEST), "utf8")) as Partial<Manifest> | null;
    if (value === null || typeof value !== "object" || value.version !== 1 || typeof value.id !== "number" || typeof value.repo !== "string" || typeof value.worktree !== "string" || typeof value.head?.commit !== "string" || typeof value.archivedAt !== "number" || !value.kept || !Array.isArray(value.deleted) || !Array.isArray(value.staged) || !Array.isArray(value.leftOut)) return null;
    // A manifest written before the store kept intent-to-add entries names none.
    return { ...value, intentToAdd: Array.isArray(value.intentToAdd) ? value.intentToAdd : [], issue: issueField(value.issue), record: recordField(value.record) } as Manifest;
  } catch {
    return null;
  }
}

/** The counts of what a store keeps, as a plan names them. */
export const keptOf = (manifest: Manifest): ArchiveKept => ({ changed: manifest.kept.changed.length, deleted: manifest.deleted.length, staged: manifest.staged.length, untracked: manifest.kept.untracked.length, ignored: manifest.kept.ignored.length });

/** What the store `store` keeps, as a delete's loss names it (`worktree-loss.ts#readLoss`): each tracked path with a change, deleted or staged once, in order, the untracked and the ignored paths as the store keeps them, the archived commit, and whether the store bundles commits. */
export const storedWork = (store: string, manifest: Manifest): StoredWork => ({
  folder: store,
  commit: manifest.head.commit,
  bundle: manifest.bundle,
  uncommitted: [...new Set([...manifest.kept.changed, ...manifest.deleted, ...manifest.staged.map(({ path }) => path)])].sort(),
  untracked: manifest.kept.untracked,
  ignored: manifest.kept.ignored,
});

/** What a store gives the daemon's readers of its work item's records while it stands: the issue, null where none is known, and the copy of the work item's directory of records, by its path from the worktree's top and the folder it stands at. The copy is null where the worktree held no such directory, and undefined where the store holds no copy, so nothing says what the records held (`Manifest.record`). */
export interface StoredRecord {
  issue: WorkItemIssue | null;
  copy: { path: string; folder: string } | null | undefined;
}

/** What the store `store` gives of its work item's records, by its manifest. */
export const storedRecord = (store: string, { issue, record }: Pick<Manifest, "issue" | "record">): StoredRecord => ({ issue: issue ?? null, copy: typeof record === "string" ? { path: record, folder: join(store, STORE_RECORD, record) } : record });

/** A removal the daemon's start leaves for later: the id of the work item the store stands under, the main checkout its manifest names, or null where the store holds none, and the removal. */
export interface StoreEnd {
  id: number;
  repo: string | null;
  end: () => Promise<void>;
}

/**
 * What a daemon finds at its start in the stores of `archives`, each step
 * of an archive or a restore the daemon before it cut ending in one of two
 * places: a store with no manifest, whose keeping was cut, is removed, the
 * folder whole; a store whose removal had not begun and whose folder git
 * still lists is removed, the folder whole; a removal that had begun and not
 * ended, which is not a restore's, is ended by removing what is left of the
 * folder. The read removes nothing itself: `ends` gives each of those
 * removals as a step, which the daemon runs once it listens, each in the queue
 * of its repository's changes, since a removal of a folder that holds its
 * dependencies can last minutes. `stores` gives the manifest of each store that stands after the
 * steps, each an archive whose folder is removed or a restore that was cut,
 * and `unread` each store whose manifest does not read as this build's,
 * which is left as it is. A store whose removal ended gives no step, so a
 * worktree git lists at its folder, as one a person made there, stays.
 */
export async function recoverStores(archives: string): Promise<{ stores: Manifest[]; unread: string[]; ends: StoreEnd[] }> {
  const stores: Manifest[] = [];
  const unread: string[] = [];
  const ends: StoreEnd[] = [];
  let names: string[];
  try {
    names = readdirSync(archives);
  } catch {
    return { stores, unread, ends };
  }
  for (const name of names.sort()) {
    const store = join(archives, name);
    if (!existsSync(join(store, MANIFEST))) {
      ends.push({ id: Number(name), repo: null, end: () => rm(store, { recursive: true, force: true }) });
      continue;
    }
    const manifest = readManifest(store);
    if (manifest === null) {
      unread.push(store);
      continue;
    }
    const restoring = existsSync(join(store, RESTORING));
    const removing = existsSync(join(store, REMOVING));
    if (!restoring && !removing) {
      const listed = await git(manifest.repo, MAIN_CHECKOUT, BRANCH_OUTPUT_BYTES).catch(() => "");
      if (existsSync(manifest.worktree) && linkedAt(listed, manifest.worktree) !== undefined) {
        ends.push({ id: manifest.id, repo: manifest.repo, end: () => removeStore(store) });
        continue;
      }
    }
    if (removing && !restoring && !existsSync(join(store, REMOVED))) ends.push({ id: manifest.id, repo: manifest.repo, end: () => removeWorktree(manifest.repo, manifest.worktree, true).catch(() => undefined) });
    stores.push(manifest);
  }
  return { stores, unread, ends };
}

/** Whether a worktree an earlier step of the store left stands at its folder: one a cut restore put back, or one a removal that did not end left. */
function leftByStore(store: string, listed: string, worktree: string): boolean {
  const cutRemoval = existsSync(join(store, REMOVING)) && !existsSync(join(store, REMOVED));
  return (existsSync(join(store, RESTORING)) || cutRemoval) && linkedAt(listed, worktree) !== undefined;
}

/** The hooks that `git worktree add` runs, in the order it starts them. */
const MAKING_HOOKS = ["reference-transaction", "post-index-change", "post-checkout"];

/** Whether the repository holds the commit. */
async function holds(repo: string, commit: string): Promise<boolean> {
  return !(await gitIn(repo, ["cat-file", "-e", `${commit}^{commit}`])).failed;
}

/**
 * What a restore of the store's work item would put back, read in its
 * repository; nothing is changed. It is `blocked` where git reads nothing in
 * the repository, where a file or a folder stands at the worktree's folder
 * that no cut step of the store left, where another worktree has the branch
 * checked out, and where the archived commit is needed, git holds it no
 * longer and the store holds no bundle of it. `moved` names the archived
 * commit and the branch's tip where the two differ, the tip null where the
 * branch is gone. `hook` names each hook git runs as it makes the worktree,
 * which is given the branch's files before anybody looks at them
 * (`worktree-making.ts`). The setup is the one a new worktree of the repository gets,
 * `own`, what the person set, among it, so the plan's stamp covers it.
 */
export async function planRestore(store: string, manifest: Manifest, own: PersonSetup = { command: null, patterns: null }): Promise<RestorePlan> {
  const { repo, worktree, head } = manifest;
  const setup = newSetup(await readSetup(repo), own);
  let listed: string;
  let blocked: string | null = null;
  let moved: RestorePlan["moved"] = null;
  try {
    listed = await git(repo, MAIN_CHECKOUT, BRANCH_OUTPUT_BYTES);
  } catch {
    listed = "";
    blocked = `Git reads nothing in ${repo}, so the worktree cannot come back.`;
  }
  if (blocked === null) {
    const own = linkedAt(listed, worktree);
    const tip = head.branch === null ? null : await branchHead(repo, head.branch);
    if (head.branch !== null && tip !== head.commit) moved = { from: head.commit, to: tip };
    const elsewhere = head.branch === null ? undefined : listedWorktrees(listed).find((known) => known.branch === head.branch && known.folder !== own?.folder);
    if (lstatOrNull(worktree) !== null && !leftByStore(store, listed, worktree)) blocked = `${worktree} holds a file or folder now, so the worktree cannot come back there.`;
    else if (elsewhere !== undefined) blocked = `The branch ${head.branch ?? ""} is checked out in ${elsewhere.folder}, so the restore cannot check it out.`;
    else if (tip === null && !manifest.bundle && !(await holds(repo, head.commit))) blocked = `The archived commit ${head.commit.slice(0, 7)} stands in no branch and in no bundle of the store, so the worktree cannot come back.`;
  }
  const hooks = blocked === null ? await hooksNamed({ cwd: repo, env: { ...process.env } as Record<string, string>, limitMs: gitLimitMs() }, MAKING_HOOKS) : [];
  const hook = hooks.length === 0 ? null : hooks.join("\n");
  const plan = { folder: worktree, blocked, moved, kept: keptOf(manifest), hook, setupCommand: setup.command, includes: setup.includes };
  return { ...plan, stamp: createHash("sha256").update(JSON.stringify(plan)).digest("hex") };
}

/**
 * Puts the store's worktree back at its folder and removes the store once
 * the worktree holds everything it kept, its manifest first
 * (`removeStore`). It marks the store first, so a
 * start keeps a store whose restore was cut, and a restore asked again
 * removes the worktree that cut restore left before it begins. The worktree
 * comes back on its branch's tip; where the branch is gone, the branch is
 * made again at the archived commit, which the store's bundle gives back
 * where git no longer holds it; a worktree that had no branch comes back
 * detached at its commit. Then each deleted path goes, each kept path is
 * copied back as the store holds it, each staged entry is written to the
 * index with its object, which must hash as it did at the archive, and each
 * intent-to-add entry is added again with `git add --intent-to-add`, each
 * path as itself and not as a pattern, an ignored one too. The
 * caller reads `planRestore` first, and a blocked plan is not restored.
 *
 * Where git does not finish making the worktree, which is
 * `worktree-making.ts#addWorktree`'s to answer, or the branch, it throws git's
 * words, with the store as it stood. The worktree is taken back, and so is
 * the branch made here where it stands at the archived commit still and no
 * worktree is on it (`branch-making.ts#branchTakenBack`), so a restore asked again meets the state this one met. `ended`,
 * the signal of the daemon's close, ends either making.
 */
export async function restoreFromStore(store: string, manifest: Manifest, ended?: AbortSignal): Promise<void> {
  const { repo, worktree, head } = manifest;
  await writeFile(join(store, RESTORING), "");
  // `git worktree add` refuses a folder git lists until its worktree goes. The plan the caller read blocks a folder that holds anything no step of the store left, so a worktree git lists here is one a cut step of the store left, or one whose folder is gone, as after a removal of the folder by hand, which holds nothing.
  const listed = await git(repo, MAIN_CHECKOUT, BRANCH_OUTPUT_BYTES);
  if (linkedAt(listed, worktree) !== undefined) await removeWorktree(repo, worktree, true);
  await mkdir(dirname(worktree), { recursive: true });
  const needed = async (): Promise<void> => {
    if (await holds(repo, head.commit)) return;
    if (!manifest.bundle) throw new Error(`The archived commit ${head.commit.slice(0, 7)} stands in no branch and in no bundle of the store, so the worktree cannot come back.`);
    await git(repo, ["bundle", "unbundle", join(store, BUNDLE)], BRANCH_OUTPUT_BYTES);
  };
  const add = (options: readonly string[], at: string): Promise<void> => addWorktree(repo, worktree, options, at, ended);
  if (head.branch === null) {
    await needed();
    await add(["--detach"], head.commit);
  } else if (await branchExists(repo, head.branch)) await add([], head.branch);
  else {
    await needed();
    const made = await commitRunner({ limitMs: gitLimitMs(), ended, aborted: endedAtClose })(repo, ["branch", "--quiet", "--no-track", head.branch, head.commit]);
    // A making git refused by itself made none, and a branch that stands then is another process's.
    if (made.code !== 0 && made.ended === null) throw new Error(made.said || "git branch failed");
    try {
      if (made.code !== 0) throw new Error(made.ended ?? "");
      await add([], head.branch);
    } catch (error) {
      // The branch holds no settings of the config, so no turn of that file is taken.
      const left = await branchTakenBack(repo, head.branch, (commit) => commit === head.commit);
      if (left !== "") console.error(`a refused restore:${left}`);
      throw error;
    }
  }
  for (const path of manifest.deleted) await rm(join(worktree, path), { recursive: true, force: true });
  for (const path of [...manifest.kept.changed, ...manifest.kept.untracked, ...manifest.kept.ignored]) await copyPath(join(store, STORE_FILES, bare(path)), join(worktree, bare(path)));
  await restoreStaged(store, worktree, manifest.staged, head.commit.length);
  // Each entry is the path itself and no pattern (`--literal-pathspecs`), so `app/[id]/page.tsx` adds no `app/i/page.tsx`, and an entry an ignore file covers now is added as the index held it (`--force`).
  if (manifest.intentToAdd.length > 0) await git(worktree, ["--literal-pathspecs", "add", "--intent-to-add", "--force", "--", ...manifest.intentToAdd]);
  await removeStore(store);
}

/** Writes each staged entry to the worktree's index: an object the store holds is written to the repository first, and must hash to the object the index held. An entry the index no longer held is taken out of it, by the object of zeros of the repository's hash's length. */
async function restoreStaged(store: string, worktree: string, staged: readonly StagedEntry[], hashLength: number): Promise<void> {
  if (staged.length === 0) return;
  const blobs = staged.flatMap((entry, number) => (entry.object === null || entry.mode === "160000" ? [] : [{ entry, file: join(store, STAGED, String(number)) }]));
  if (blobs.length > 0) {
    const written = (await git(worktree, ["hash-object", "-w", "--no-filters", "--", ...blobs.map(({ file }) => file)], BRANCH_OUTPUT_BYTES)).split("\n").filter((line) => line !== "");
    const wrong = blobs.find(({ entry }, number) => written[number] !== entry.object);
    if (wrong !== undefined) throw new Error(`The store's staged ${wrong.entry.path} no longer hashes to ${wrong.entry.object ?? ""}, so its staged state was not put back.`);
  }
  const zero = "0".repeat(hashLength);
  const input = staged.map(({ path, mode, object }) => (object === null || mode === null ? `0 ${zero}\t${path}` : `${mode} ${object}\t${path}`)).join("\0");
  const result = await gitWith(worktree, ["update-index", "-z", "--index-info"], `${input}\0`);
  if (result.code !== 0) throw new Error(result.stderr.trim() || `git update-index ended with ${String(result.code)}`);
}
