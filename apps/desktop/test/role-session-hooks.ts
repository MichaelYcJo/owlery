// The hook that the refused write of `role-session.test.ts` has a crafter's
// command write into a hooks folder of the tree, which the sandbox lets it
// write as any file of the work, and what the case holds of the daemon's
// commit after it: that commit runs outside the sandbox, and starts no hook
// (`src/daemon/git-hooks.ts`, S1 of #314).
import { existsSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { expect } from "vitest";
import { commitRecords } from "../src/daemon/stage-commit";
import { git } from "./repositories";
import { until } from "./waits";

/** The folder of the tree the case's repository names in `core.hooksPath`, the record the daemon's commit holds after the session, and the line the command prints once each hook stands. */
const HOOKS = "team-hooks";
const DIRECTORY = "agentory/threads/1-hooks";
const WROTE = "the command wrote the hooks";
/** The hooks the command writes: one git runs at each write of an index, and three at a commit. */
const NAMES = ["post-index-change", "pre-commit", "commit-msg", "post-commit"];

/** The file each hook writes where it runs, in the case's folder, which the sandbox refuses the session. */
const markIn = (kept: string): string => join(kept, "hook-ran");

/** Has the repository take its hooks from the folder of the tree, before the session starts. */
export function withHooksFolder(worktree: string): void {
  git(worktree, "config", "core.hooksPath", HOOKS);
}

/** The shell that writes the hooks into that folder. It stands after every commit of the command's own, so no git of the session runs one. The paths of the case hold no space and no quote. */
export function hookWrites(worktree: string, kept: string): string {
  const folder = join(worktree, HOOKS);
  const writes = NAMES.map((name) => `printf '#!/bin/sh\\n: > "%s"\\n' '${markIn(kept)}' > '${folder}/${name}' && chmod +x '${folder}/${name}'`);
  return `mkdir -p '${folder}' && ${writes.join(" && ")} && echo '${WROTE}'`;
}

/**
 * Holds that the command wrote the hooks, that the daemon's commit of a
 * record in the worktree, made as a chain makes one after a stage, stands and
 * started none of them, and that a git which is not Owlery's then does start
 * one, so the mark's absence says that Owlery's git started none.
 */
export async function expectNoHookRan(worktree: string, kept: string, told: string): Promise<void> {
  expect(told).toContain(WROTE);
  for (const name of NAMES) expect(existsSync(join(worktree, HOOKS, name)), `${HOOKS}/${name}`).toBe(true);
  // The case's own reads of the worktree can have started one, and none of them is the daemon's.
  rmSync(markIn(kept), { force: true });
  const record = join(worktree, DIRECTORY, "routing.md");
  mkdirSync(dirname(record), { recursive: true });
  writeFileSync(record, "# Routing\n");
  // The daemon makes the work item's branch once it read the command's commit.
  const branch = await until(() => [git(worktree, "rev-parse", "--abbrev-ref", "HEAD").trim()].find((name) => name !== "HEAD"), "the work item's branch");
  await commitRecords({ worktree, branch, directory: join(worktree, DIRECTORY) }, [record], "chore: declare the routing");
  const ran = existsSync(markIn(kept));
  const [subject, paths] = [git(worktree, "log", "-1", "--format=%s").trim(), git(worktree, "show", "--name-only", "--format=", "HEAD").trim()];
  console.log(JSON.stringify({ hooks: { subject, paths, ran } }, null, 2));
  expect([subject, paths]).toEqual(["chore: declare the routing", `${DIRECTORY}/routing.md`]);
  expect(ran, "a hook the session wrote ran at the daemon's commit").toBe(false);
  git(worktree, "commit", "--quiet", "--allow-empty", "-m", "by hand");
  expect(existsSync(markIn(kept)), "a git that is not Owlery's started no hook").toBe(true);
}
