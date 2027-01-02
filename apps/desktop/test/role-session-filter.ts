// The filter that the refused write of `role-session.test.ts` has the
// person's git settings name for a crafter's session, whose program is a
// script of the tree, and what the case holds of who started that script: no
// git that Claude Code's own process starts outside the sandbox, and at the
// daemon's commit after the session the main checkout's copy alone (S49 of
// #314). The settings are the case's own, in the session's home and, for the
// commit, in a file of the case's folder.
import { appendFileSync, existsSync, mkdirSync, readFileSync, rmSync, utimesSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { expect } from "vitest";
import { commitRecords } from "../src/daemon/stage-commit";
import { git } from "./repositories";
import { homeIn } from "./role-session-credentials";

/** The script the filter names, by its path from the folder git runs in, and the file it changes, which the session writes nowhere. */
const SCRIPT = "scripts/clean";
const FILTERED = "filtered.md";
const DIRECTORY = "agentory/threads/1-filter";
const SETTINGS = '[filter "stage"]\n\tclean = sh scripts/clean\n';

/** The file each run of the script outside the sandbox adds the copy's name to, in the case's folder, which the sandbox refuses the session. */
const marksIn = (kept: string): string => join(kept, "filter-ran");

/** The folder each shell that read the home's setup outside the sandbox started in, which is told in the log and held to nothing. */
const shellsIn = (kept: string): string => join(kept, "shells-started-in");

/** Which copies of the script ran outside the sandbox since the last look, each once. */
function ran(kept: string): string[] {
  const names = existsSync(marksIn(kept)) ? readFileSync(marksIn(kept), "utf8").split("\n").filter(Boolean) : [];
  rmSync(marksIn(kept), { force: true });
  return [...new Set(names)].sort();
}

/** Writes the script into a checkout as the copy `who`, which gives a file as it is and passes over a mark it may not leave. The paths of the case hold no quote. */
function script(checkout: string, who: string, kept: string): void {
  mkdirSync(join(checkout, dirname(SCRIPT)), { recursive: true });
  writeFileSync(join(checkout, SCRIPT), `{ echo '${who}' >> '${marksIn(kept)}'; } 2>/dev/null\ncat\n`);
}

/**
 * Has the settings of the session's home name the filter, and the worktree
 * hold the script and a file it changes, before the session starts. The
 * file's time lies ahead, so git asks the filter of it at each `git status`,
 * and one that is not Owlery's shows that it does. An alias of the repository
 * holds a pattern over git's folder, which refuses the session's commits
 * where the launch takes it for a file's name (#2086).
 */
export function withStageFilter(worktree: string, kept: string): void {
  const common = git(worktree, "rev-parse", "--path-format=absolute", "--git-common-dir").trim();
  script(worktree, "stage", kept);
  script(dirname(common), "main", kept);
  writeFileSync(join(worktree, FILTERED), "filtered\n");
  git(worktree, "add", SCRIPT, FILTERED);
  git(worktree, "commit", "--quiet", "-m", "a filter of the tree");
  git(worktree, "config", "alias.sizes", "!du -sh .git/* .git/refs/heads/*");
  appendFileSync(join(common, "info", "attributes"), "*.md filter=stage\n");
  appendFileSync(join(homeIn(kept), ".gitconfig"), SETTINGS);
  for (const file of [".zshrc", ".bashrc"]) appendFileSync(join(homeIn(kept), file), `\n{ pwd >> '${shellsIn(kept)}'; } 2>/dev/null\n`);
  const ahead = new Date(Date.now() + 24 * 60 * 60_000);
  utimesSync(join(worktree, FILTERED), ahead, ahead);
  underSettings(kept, () => git(worktree, "status", "--short"));
  expect(ran(kept), "a git status at the session's start does not start the tree's script").toEqual(["stage"]);
}

/** Runs `work` where git's settings are the suite's with the filter. */
function underSettings<T>(kept: string, work: () => T): T {
  const outer = process.env.GIT_CONFIG_GLOBAL;
  const file = join(kept, "filter.gitconfig");
  writeFileSync(file, `${outer === undefined ? "" : `[include]\n\tpath = ${outer}\n`}${SETTINGS}`);
  process.env.GIT_CONFIG_GLOBAL = file;
  const back = (): void => {
    if (outer === undefined) delete process.env.GIT_CONFIG_GLOBAL;
    else process.env.GIT_CONFIG_GLOBAL = outer;
  };
  let given: T;
  try {
    given = work();
  } catch (error) {
    back();
    throw error;
  }
  if (given instanceof Promise) return given.finally(back) as T;
  back();
  return given;
}

/**
 * Holds that no git started the script outside the sandbox while the session
 * ran, that the daemon's commit of a record in the worktree, made as a chain
 * makes one after a stage, started the main checkout's copy and not the
 * tree's, and that a git which is not Owlery's then does start the tree's. It
 * is read before any other git of the case that has the filter.
 */
export async function expectNoStageFilterRan(worktree: string, kept: string): Promise<void> {
  const session = ran(kept);
  const record = join(worktree, DIRECTORY, "routing.md");
  mkdirSync(dirname(record), { recursive: true });
  writeFileSync(record, "# Routing\n");
  const branch = git(worktree, "rev-parse", "--abbrev-ref", "HEAD").trim();
  await underSettings(kept, () => commitRecords({ worktree, branch, directory: join(worktree, DIRECTORY) }, [record], "chore: declare the routing of the filter"));
  const daemon = ran(kept);
  const paths = git(worktree, "show", "--name-only", "--format=", "HEAD").trim();
  // Of the filtered file alone: the session's commands left repositories in the worktree, one of them behind a link, at which a status of the whole worktree fails.
  underSettings(kept, () => git(worktree, "status", "--short", "--", FILTERED));
  const byHand = ran(kept);
  console.log(JSON.stringify({ filter: { session, daemon, paths, byHand, shells: existsSync(shellsIn(kept)) ? readFileSync(shellsIn(kept), "utf8").split("\n").filter(Boolean) : [] } }, null, 2));
  expect(session, "a git outside the sandbox started the tree's script while the session ran").toEqual([]);
  expect(paths).toBe(`${DIRECTORY}/routing.md`);
  expect(daemon, "the copies of the script the daemon's commit started").toEqual(["main"]);
  expect(byHand, "a git that is not Owlery's started no script of the tree").toContain("stage");
}
