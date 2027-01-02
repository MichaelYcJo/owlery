// What the built-app cases that create work items through the "New work item"
// form share, so a creation that is slow fails its own case and no other
// (#512). The daemon makes the creations of one repository one after another,
// in an order it keeps for the name of the repository's folder
// (`src/daemon/change-queue.ts`), so a slow one holds every later creation in a
// repository of that name. Each creating case therefore takes a repository of
// its own, in a folder of a name no other case uses (`ownRepositories`), and
// waits for the worktree and then for the view, so a wait that runs out names
// what did not come. A creation answered after its case failed would still
// bring its own view to the front under the case then running, or have the
// status line speak of it where that case has the form open, so the files have
// the window's page loaded anew after a failed case (`built-app.ts`,
// `atRestAfterFailure`), and the answer goes to a connection that has gone.
import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { MARKER } from "../src/shared/protocol-repository";
import type { BuiltApp } from "./built-app";
import { git } from "./repositories";
import { STATE_MS, until } from "./waits";
import { world } from "./worlds";

/**
 * The repositories of a file's cases, each a copy of the one `build` makes
 * once (`worlds.ts#world`), whose folder `take` gives the name a case asks for.
 * It refuses a name that was taken, since two repositories whose folders bear
 * one name share the daemon's order. `remove` removes every copy, once the app
 * whose daemon reads them has stopped.
 */
export function ownRepositories<T extends { base: string; repo: string }>(build: () => T): { take(name: string): Promise<T>; remove(): Promise<void> } {
  const built = world(build);
  const cleanups: (() => Promise<void> | void)[] = [];
  const taken = new Set<string>();
  return {
    take: async (name) => {
      const key = name.toLowerCase();
      if (taken.has(key)) throw new Error(`a case took the repository ${name} already, and the daemon makes the creations of two repositories of one name one after another`);
      taken.add(key);
      const copy = await built.copy(cleanups);
      const repo = join(dirname(copy.repo), name);
      renameSync(copy.repo, repo);
      return { ...copy, repo };
    },
    remove: async () => {
      for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
    },
  };
}

/** Commits the records place on the branch the repository has checked out, which a creation from an issue writes the issue's record into. */
export function commitRecordsPlace(repo: string): void {
  mkdirSync(join(repo, "agentory"));
  writeFileSync(join(repo, "agentory", "README.md"), `${MARKER}\n`);
  git(repo, "add", "agentory");
  git(repo, "commit", "--quiet", "-m", "chore: the records place");
}

/** Types the repository's folder into the open form, where the form does not hold it from its last opening. The form lets go what it showed of another folder at the letters. */
export async function typeRepository(app: BuiltApp, folder: string): Promise<void> {
  if ((await app.evaluate<string>(`document.getElementById("work-item-repo").value`)) === folder) return;
  await app.click("#work-item-repo");
  await app.evaluate(`document.getElementById("work-item-repo").select()`);
  await app.type("#work-item-repo", folder);
}

/** Waits until the daemon has made a creation's worktree, `STATE_MS` unless the case names another bound: the file every repository of these cases starts with stands in it, and stays. */
export async function worktreeMade(worktree: string, ms = STATE_MS): Promise<void> {
  await until(() => existsSync(join(worktree, "README.md")) || undefined, `the worktree ${worktree} with the files of its base, which the creation makes first`, { ms });
}
