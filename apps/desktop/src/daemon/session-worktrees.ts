// The worktrees Owlery makes for one session of its own, each a kind known by
// the start of its folder's name and by the reason of git's lock: a settle's
// (`release-settle-worktree.ts`) and a judgment's (`judgment-worktree.ts`).
// Each is a detached, locked worktree of the person's clone below Owlery's
// folder of worktrees, made with no hook of the repository. This module makes
// one, removes one, and reads those a daemon that ended left in the clone's
// list. Which commit it stands at, what works in it and when it goes are the
// kind's own module's.
import { randomBytes } from "node:crypto";
import { mkdirSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { type CommitBounds, commitRunner, gitLimitMs } from "./bounded-git";
import { BRANCH_OUTPUT_BYTES, git } from "./worktree-git";
import { listedWorktrees, placeOf } from "./worktree-loss";
import { addWorktree } from "./worktree-making";
import { MAIN_CHECKOUT } from "./worktree-repository";

/** One kind of these worktrees: the start of its folder's name, whose dot keeps it apart from every folder a title's slug gives, as a ready worktree's does; the reason git's lock gives, which `git worktree list --porcelain` prints after `locked`; and what a line of the daemon's log calls it. */
export interface SessionWorktree {
  prefix: string;
  reason: string;
  named: string;
}

/**
 * Makes a worktree of the kind in the repository whose main checkout is
 * `repo`, at the commit `at` as git reads it there, and gives its folder:
 * `<root>/<the repository's folder name>/<prefix><eight hexadecimal digits>`,
 * `root` being Owlery's folder of worktrees. Git makes it detached, so it
 * holds no branch, and locked with the kind's reason, so no prune of the
 * clone's worktrees takes it while a session works in it, and with no hook of
 * the repository, since no person works in it. Where git fails or `making`
 * ends it, it throws with git's words, and what git left of the worktree is
 * taken back (`worktree-making.ts#addWorktree`).
 */
export async function makeSessionWorktree(kind: SessionWorktree, repo: string, root: string, at: string, making: Pick<CommitBounds, "ended" | "limitMs"> & { env: Record<string, string> }): Promise<string> {
  const folder = join(root, basename(repo), `${kind.prefix}${randomBytes(4).toString("hex")}`);
  mkdirSync(dirname(folder), { recursive: true });
  await addWorktree(repo, folder, ["--detach", "--lock", "--reason", kind.reason], at, making.ended, { env: { ...making.env, GIT_TERMINAL_PROMPT: "0" }, limitMs: making.limitMs, hooks: "none" }).catch((error: unknown) => {
    const said = error instanceof Error ? error.message : String(error);
    throw new Error(said.startsWith("git worktree add") ? said : `git worktree add failed: ${said}`);
  });
  return folder;
}

/**
 * Removes a worktree of the kind, with its lock, and its entry in git's list
 * of the clone's worktrees. No signal ends it, and the daemon's close waits
 * for it as for every git that deletes a worktree's files
 * (`bounded-git.ts`). It runs no hook, so it starts also where the session's
 * process ended after the close had ended its reads, the reading of the hooks'
 * names among them. A removal git refuses is named in the daemon's log, and
 * throws nothing.
 */
export async function removeSessionWorktree(kind: SessionWorktree, repo: string, folder: string, env?: Record<string, string>): Promise<void> {
  const { code, ended, said } = await commitRunner({ limitMs: gitLimitMs(), env, hooks: "none" })(repo, ["worktree", "remove", "--force", "--force", folder]);
  if (code !== 0) console.error(`${kind.named} ${folder} was not removed: ${ended ?? (said || "git worktree remove failed")}`);
}

/**
 * The worktrees of the kind that git's list of the clone's worktrees holds
 * below Owlery's folder of worktrees `root`, as a daemon that ended while a
 * session ran leaves them: each that stands where `makeSessionWorktree` makes
 * one, bears the kind's name and is locked with the kind's reason, whether
 * its folder still stands or not, in the order git lists them. It throws
 * git's words where git fails.
 */
export async function leftSessionWorktrees(kind: SessionWorktree, repo: string, root: string, env?: Record<string, string>): Promise<string[]> {
  const place = placeOf(root);
  return listedWorktrees(await git(repo, MAIN_CHECKOUT, BRANCH_OUTPUT_BYTES, env))
    .slice(1)
    .filter(({ folder, lockReason }) => lockReason === kind.reason && basename(folder).startsWith(kind.prefix) && dirname(placeOf(dirname(folder))) === place)
    .map(({ folder }) => folder);
}
