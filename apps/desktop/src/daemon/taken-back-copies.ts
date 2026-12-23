// The copies the daemon keeps of what a crafter, a hook or a person wrote in
// a merge of the base before it takes that merge back (#1875, H1): where they
// stand in the daemon's run folder (`takenBackFolder`), the making of one
// (`keepCopy`), its removal where the take-back failed and lost nothing
// (`removeCopy`), and the clause a sentence names one with (`copySays`, H2).
// What a copy holds is decided in `merge-take-back.ts`. The module runs no
// git and writes nothing outside the run folder.
import { constants } from "node:fs";
import { chmod, copyFile, mkdir, mkdtemp, readdir, readlink, rename, rm, symlink, writeFile } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { listedWords } from "./chain/says";

/** The folder of the run folder that holds a folder for each work item a copy was kept for, named by the work item's id. */
const TAKEN_BACK_FOLDER = "taken-back";
/** The folder of a copy that holds each file as it stood, at its path from the worktree's top. */
const FILES = "files";
/** The folder of a copy that holds each staged text that differs from its file, at its path from the worktree's top. */
const STAGED = "staged";
/** What opens the name of a copy that is not whole: one being made, or being removed. */
const PART = "part-";

/** One file or link of the worktree, by its path from the worktree's top. */
export interface StandingText {
  path: string;
  link: boolean;
}

/** One staged text: its path from the worktree's top, the mode and the object the index names, and its bytes. */
export interface StagedText {
  path: string;
  mode: string;
  object: string;
  bytes: Buffer;
}

/** What a copy holds. */
export interface WrittenText {
  files: StandingText[];
  staged: StagedText[];
}

/** A copy that stands whole: its folder, and each path it holds, once, in the order of their names. */
export interface KeptCopy {
  folder: string;
  paths: string[];
}

/** The folder that holds a work item's copies, or null for a daemon with no run folder, which keeps none. */
export function takenBackFolder(runDir: string | undefined, workItemId: number): string | null {
  return runDir === undefined ? null : join(runDir, TAKEN_BACK_FOLDER, String(workItemId));
}

/** The file of a copy that holds the worktree's file at `path`. */
export function copiedFile(copy: KeptCopy, path: string): string {
  return join(copy.folder, FILES, path);
}

/** Copies one file with its mode, or one link as a link with its target as written, to a path where nothing stands. */
async function copyText(source: string, target: string, link: boolean): Promise<void> {
  await mkdir(dirname(target), { recursive: true, mode: 0o700 });
  if (link) await symlink(await readlink(source, { encoding: "buffer" }), target);
  else await copyFile(source, target, constants.COPYFILE_EXCL | constants.COPYFILE_FICLONE);
}

/** Writes one staged text to a path where nothing stands, a link as a link, and a file as one its owner may run where the index has it so. */
async function writeStaged(target: string, { mode, bytes }: StagedText): Promise<void> {
  await mkdir(dirname(target), { recursive: true, mode: 0o700 });
  if (mode === "120000") return symlink(bytes, target);
  await writeFile(target, bytes, { flag: "wx" });
  if (mode === "100755") await chmod(target, 0o755);
}

/**
 * Keeps a copy of `text`, read from `worktree`, in the folder `kept` of the
 * work item (`takenBackFolder`): under the first number from 1 that no folder
 * there has, `files/` with each file as it stands and `staged/` with each
 * staged text. The copy is made beside that name and renamed to it once it is
 * whole, so a numbered folder holds no half of one, and what an earlier
 * daemon's end left of one is removed first. Where the copy cannot be made,
 * what was made of it is removed, and it throws why.
 */
export async function keepCopy(kept: string, worktree: string, text: WrittenText): Promise<KeptCopy> {
  await mkdir(kept, { recursive: true, mode: 0o700 });
  const names = await readdir(kept);
  for (const name of names.filter((each) => each.startsWith(PART))) await rm(join(kept, name), { recursive: true, force: true });
  let number = 1;
  while (names.includes(String(number))) number += 1;
  // `mkdtemp` makes a folder only its owner can read.
  const part = await mkdtemp(join(kept, PART));
  try {
    for (const { path, link } of text.files) await copyText(join(worktree, path), join(part, FILES, path), link);
    for (const staged of text.staged) await writeStaged(join(part, STAGED, staged.path), staged);
    const folder = join(kept, String(number));
    await rename(part, folder);
    return { folder, paths: [...new Set([...text.files, ...text.staged].map(({ path }) => path))].sort() };
  } catch (error) {
    await rm(part, { recursive: true, force: true });
    throw error;
  }
}

/** Removes a copy, which loses its number first, so an end of the daemon that cuts the removal leaves no half of it under one. */
export async function removeCopy(copy: KeptCopy): Promise<void> {
  const part = join(dirname(copy.folder), `${PART}${basename(copy.folder)}`);
  await rename(copy.folder, part);
  await rm(part, { recursive: true, force: true });
}

/** A path as a sentence of one line names it: between backticks, and quoted as a string where it holds a quote, a backslash or a control character, such as a newline. */
function pathSaid(path: string): string {
  return /["\\\p{Cc}]/u.test(path) ? `\`${JSON.stringify(path)}\`` : `\`${path}\``;
}

/** The clause that names a copy after `Owlery took it back`, or after why it could not (H2), and nothing where none stands. */
export function copySays(copy: KeptCopy | null): string {
  return copy === null ? "" : ` and keeps for the person a copy of what was written in it, at ${listedWords(copy.paths.map(pathSaid))}, in \`${copy.folder}\``;
}
