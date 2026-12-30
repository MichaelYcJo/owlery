// What the built-app cases that create work items through the "New work item"
// form share, so a creation that is slow fails its own case and no other
// (#512). The daemon makes the creations of one repository one after another,
// in an order it keeps for the name of the repository's folder
// (`src/daemon/change-queue.ts`), so a slow one holds every later creation in a
// repository of that name. Each creating case therefore takes a repository of
// its own, in a folder of a name no other case uses (`ownRepositories`), and
// waits for the worktree and then for the view, so a wait that runs out names
// what did not come. A creation answered after its case failed would still
// bring its own view to the front under the case then running, and close that
// case's form where the case created nothing yet, so after such a failure the
// window's page is loaded again (`answersOwed`).
import { existsSync, mkdirSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { MARKER } from "../src/shared/protocol-repository";
import { alive, type BuiltApp } from "./built-app";
import { git } from "./repositories";
import { CASE_MS, STATE_MS, until } from "./waits";
import { world } from "./worlds";

/** The page's expression that holds once a screen stands in front, as it does once the window has taken the daemon's lists. */
export const SCREEN = `["summary-screen", "inbox-screen", "history-screen"].some((id) => document.getElementById(id)?.hidden === false)`;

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

/**
 * Keeps a creation whose answer the window did not show from the cases after
 * it. `owed` runs a creation from its press to the last wait on its answer.
 * Where that failed or its case was ended, `hook`, which a file spreads into
 * an `afterEach`, loads the window's page again. The daemon then answers a
 * connection that has gone, and the new page learns of the work item from the
 * lists alone.
 */
export function answersOwed(app: () => BuiltApp | undefined): { owed: <T>(creation: () => Promise<T>) => Promise<T>; hook: [hook: () => Promise<void>, limit: number] } {
  let owing = false;
  return {
    owed: async (creation) => {
      owing = true;
      const answer = await creation();
      owing = false;
      return answer;
    },
    hook: [
      async () => {
        const started = app();
        if (!owing || started === undefined || !alive(started.pid)) return;
        owing = false;
        await started.reload(SCREEN, "a screen in front, once the page was loaded again after a creation that was not answered");
      },
      CASE_MS,
    ],
  };
}
