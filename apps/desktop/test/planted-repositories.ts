// The repositories the cases of #470 plant in a worktree as a stage's command
// could: each stands ready elsewhere, its configuration names a program that
// git runs once it enters it, and it reaches the worktree by a move or a link.
import { mkdirSync, mkdtempSync, existsSync, renameSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { git } from "./repositories";
import { standIn } from "./stand-ins";

/** How a repository reaches the worktree. */
export type Way = "moved" | "linked";

/** A folder outside the worktree in which repositories are made ready, whose one program leaves a mark. */
export function ready(cleanups: (() => void | Promise<void>)[]) {
  const folder = mkdtempSync(join(tmpdir(), "owlery-planted-"));
  cleanups.push(() => rmSync(folder, { recursive: true, force: true }));
  const mark = join(folder, "ran");
  const program = standIn(join(folder, "program"), `: > '${mark}'`);
  let made = 0;
  /** Makes a repository with one commit, whose configuration names the program. */
  const repository = (): { at: string; commit: string } => {
    const at = join(folder, `ready-${String((made += 1))}`);
    mkdirSync(at);
    git(at, "init", "--quiet", "--initial-branch", "main");
    git(at, "config", "user.name", "probe");
    git(at, "config", "user.email", "probe@localhost");
    writeFileSync(join(at, "a.txt"), "a\n");
    git(at, "add", "--all");
    git(at, "commit", "--quiet", "-m", "a");
    const commit = git(at, "rev-parse", "HEAD").trim();
    names(at);
    return { at, commit };
  };
  /** Has the configuration of a repository name the program. */
  const names = (at: string): void => void git(at, "config", "core.fsmonitor", program);
  /** Puts a ready repository at a path of the worktree, and gives its commit. */
  const plants = (worktree: string, path: string, way: Way = "moved"): string => {
    const { at, commit } = repository();
    mkdirSync(dirname(join(worktree, path)), { recursive: true });
    if (way === "moved") renameSync(at, join(worktree, path));
    else symlinkSync(at, join(worktree, path));
    return commit;
  };
  /** Enters a gitlink in the worktree's index, and runs no git inside the repository. */
  const enters = (worktree: string, path: string, commit: string): void => void git(worktree, "update-index", "--add", "--cacheinfo", `160000,${commit},${path}`);
  return { folder, program, names, repository, plants, enters, ran: () => existsSync(mark), forgets: () => rmSync(mark, { force: true }) };
}
