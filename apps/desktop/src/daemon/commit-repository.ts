// A git repository of its own that holds one commit of the person's clone: the
// commit with its trees and its files, no history before it, no other ref, no
// stash and no remote, and no path to the clone's store. So a git in it can
// give out nothing but what that commit holds, whatever it is asked. Owlery
// makes one for a session whose words leave the machine
// (`judgment-worktree.ts`). A linked worktree would not do: it shares the
// clone's git folder, and git needs all of that folder to run there.
//
// - The clone is read and not changed. One that leaves out objects by a filter
//   gains those of the commit, which its git fetches from the remote as it does
//   for any read.
// - The files stand as the commit holds them, byte for byte: nothing of the
//   person's or of the repository's runs, neither a hook nor a filter that
//   `.gitattributes` names, and no line end is changed. A filter can fill a
//   committed file from one git ignores, such as a password from a `.env`. The
//   repository's own attributes say so, which stand over every other file of
//   attributes, so a later git in the folder runs no filter either, and sees no
//   change.
// - Each git starts in the main checkout (`made-from.ts`).
import { mkdirSync, realpathSync, writeFileSync } from "node:fs";
import { rm } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { type CommitBounds, commandOf, commitRunner, endedAtClose, gitLimitMs } from "./bounded-git";
import { forgetMadeFrom, keepMadeFrom } from "./made-from";
import { orNull } from "./read-steps";
import { git } from "./worktree-git";

/** The attributes of every file in the repository: no filter, and no change of its line ends, of its encoding or of an `$Id$`. */
const AS_COMMITTED = "* -filter -text -ident !working-tree-encoding\n";

/** The settings of the one fetch, which reads the clone by its path: git is let do so whatever the person's configuration says of it, with the protocol that takes a commit by its id where the clone hides its refs, and takes a commit whose form a stricter check refuses, since the clone holds it. */
const FETCHES = ["protocol.file.allow=always", "protocol.version=2", "fetch.fsckObjects=false", "transfer.fsckObjects=false"].flatMap((setting) => ["-c", setting]);

/** How a making runs: the environment of the person's git; the signal that ends it; and its limit, `gitLimitMs` where none is given. */
export type RepositoryMaking = Pick<CommitBounds, "ended" | "limitMs"> & { env: Record<string, string> };

/**
 * Makes the repository in `folder`, which does not stand yet, from the commit
 * that `HEAD` names in the main checkout `main` as this begins. It is checked
 * out detached. Where a git fails or is ended, or the disk takes no more, it
 * throws with the words of that, and nothing of the folder stays.
 */
export async function makeCommitRepository(main: string, folder: string, { env, ended, limitMs = gitLimitMs() }: RepositoryMaking): Promise<void> {
  // A clone that leaves out objects fetches them with the person's login as it is read, which git does for the reader of a clone only where it is told to.
  const reads = { ...env, GIT_TERMINAL_PROMPT: "0", GIT_NO_LAZY_FETCH: "0", ...(env.GIT_ALLOW_PROTOCOL === undefined ? {} : { GIT_ALLOW_PROTOCOL: `${env.GIT_ALLOW_PROTOCOL}:file` }) };
  const run = commitRunner({ limitMs, ended, aborted: endedAtClose, env: reads, hooks: "none" });
  const ran = async (...args: string[]): Promise<void> => {
    const { code, ended: why, said } = await run(folder, args);
    if (code !== 0) throw new Error(why ?? `${commandOf(args)} failed${said === "" ? "" : `: ${said}`}`);
  };
  mkdirSync(dirname(folder), { recursive: true });
  const commit = (await git(main, ["rev-list", "--max-count=1", "HEAD", "--"], undefined, reads).catch((error: unknown) => {
    throw new Error(`Owlery could not read which commit ${main} stands at: ${error instanceof Error ? error.message : String(error)}`);
  })).trim();
  mkdirSync(folder);
  const real = realpathSync(folder);
  keepMadeFrom(real, main);
  try {
    await ran("init", "--quiet", "--template=", "--initial-branch=main", `--object-format=${commit.length === 64 ? "sha256" : "sha1"}`);
    mkdirSync(join(folder, ".git", "info"), { recursive: true });
    writeFileSync(join(folder, ".git", "info", "attributes"), AS_COMMITTED);
    await ran(...FETCHES, "fetch", "--quiet", "--depth=1", "--no-tags", "--no-write-fetch-head", "--no-auto-maintenance", "--recurse-submodules=no", main, commit);
    await ran("checkout", "--quiet", "--detach", commit);
  } catch (error) {
    await removeCommitRepository(folder).catch((left: unknown) => {
      throw new Error(`${error instanceof Error ? error.message : String(error)}. A part of it still stands in ${folder}: ${left instanceof Error ? left.message : String(left)}`);
    });
    throw error;
  }
}

/** Removes the repository in `folder` with all it holds, and follows no link, `folder` itself among them. It does nothing where none stands, and throws where the system refuses the removal. */
export async function removeCommitRepository(folder: string): Promise<void> {
  const above = orNull(() => realpathSync(dirname(folder)));
  await rm(folder, { recursive: true, force: true });
  if (above !== null) forgetMadeFrom(join(above, basename(folder)));
}
