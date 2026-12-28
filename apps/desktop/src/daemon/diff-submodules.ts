// What the Changes tab's source `unstaged` says of the submodules in a
// worktree beside what git's own diff says, which compares a submodule's
// commit and nothing inside it (`submodule-pointers.ts`): the entry of each
// one with a change inside, or with something Owlery could not look at
// (`withSubmodules`), and what stands under such a place (`insideOf`). Both
// read `submodule-look.ts`, whose git runs nothing a submodule's
// configuration names.
import { lstat } from "node:fs/promises";
import { join } from "node:path";
import type { DiffFileEntry, SubmoduleInside } from "../shared/protocol-diff";
import { lookInside } from "./submodule-look";

/** How many changed files of a submodule its place lists, and how many sentences of what Owlery could not look at stand there, at most. */
export const INSIDE_LISTED = 500;

/** The entries git's diff gave with one more for each submodule of the worktree that `lookInside` found a change in, or something it could not look at, and whose commit did not move. The entry of a submodule whose commit moved stays as git gave it. */
export async function withSubmodules(worktree: string, files: readonly DiffFileEntry[]): Promise<DiffFileEntry[]> {
  const listed = new Set(files.map(({ path }) => path));
  const looks = (await lookInside(worktree)).filter(({ path, changes, unread }) => !listed.has(path) && changes.length + unread.length > 0);
  return [...files, ...looks.map(({ path, changes }): DiffFileEntry => ({ path, status: "modified", binary: false, added: null, removed: null, submodule: changes.length > 0 ? "changed" : "unread" }))];
}

/** What changed inside the submodule at a path of the worktree, by the bytes of the paths inside it, and what Owlery could not look at there, or null where the path is no initialized submodule or a clean one. */
export async function insideOf(worktree: string, path: string): Promise<SubmoduleInside | null> {
  // Only a folder can be a submodule, so a file's read starts no git for it. Where the disk does not say what stands there, the look says why.
  const folder = await lstat(join(worktree, path)).then((stats) => stats.isDirectory(), (error: NodeJS.ErrnoException) => !["ENOENT", "ENOTDIR"].includes(error.code ?? ""));
  if (!folder) return null;
  const look = (await lookInside(worktree, path)).find((each) => each.path === path);
  if (look === undefined || look.changes.length + look.unread.length === 0) return null;
  const files = look.changes.map((change) => ({ path: change.path.slice(path.length + 1), status: change.status })).sort((one, other) => Buffer.compare(Buffer.from(one.path), Buffer.from(other.path)));
  const more = look.unread.length - INSIDE_LISTED;
  return { files: files.slice(0, INSIDE_LISTED), count: files.length, unread: [...look.unread.slice(0, INSIDE_LISTED), ...(more > 0 ? [`Owlery could not look at ${String(more)} more.`] : [])] };
}
