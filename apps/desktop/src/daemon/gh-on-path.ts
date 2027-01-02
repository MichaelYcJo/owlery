// The `gh` that a `PATH` holds, and what a person reads where Owlery starts
// none: the `PATH` is the one of the person's login shell, or the daemon's own
// where that shell gave none, as `worktree-starts.ts#outsideWorktrees` maps
// it, and that can pass over the folder their one `gh` stands in.
import { accessSync, constants, statSync } from "node:fs";
import { join } from "node:path";

/** The file of a command's name in the first folder of a `PATH` that holds it as a file the user may run, or null where none does. */
export function findOnPath(name: string, path: string | undefined): string | null {
  for (const folder of (path ?? "").split(":")) {
    if (folder === "") continue;
    const file = join(folder, name);
    try {
      accessSync(file, constants.X_OK);
      if (statSync(file).isFile()) return file;
    } catch {
      // Not here.
    }
  }
  return null;
}

/** Why no `gh` starts, where `worktree-starts.ts#outsideWorktrees` leaves none on the `PATH`: none stands on it, or Owlery passed over the folder that holds the one that does. `does` says what Owlery cannot do without it, and `silent` names the login shell where it gave no `PATH`, so that `path` is the one Owlery was started with. */
export function noGhSays(path: string | undefined, does: string, silent: string | null = null): string {
  const passed = findOnPath("gh", path);
  const gave = silent === null ? "" : `the login shell (${silent}) gave Owlery no PATH, and `;
  const on = silent === null ? "the PATH of the login shell" : "the PATH Owlery was started with";
  if (passed === null) return `${gave}no gh stands on ${on}, so Owlery cannot ${does}${silent === null ? "; GitHub's CLI is at https://cli.github.com" : ""}`;
  return `${gave}Owlery does not start ${passed}, the gh on ${on}, since its folder leads into a linked git worktree or holds a git or a gh that is a link into one, so Owlery cannot ${does}; a gh in a folder of that PATH outside every linked worktree is started`;
}
