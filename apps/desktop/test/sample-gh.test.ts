// layer: process
// The head that the screenshot run's stand-in for `gh` gives
// (`fixtures/sample-gh/gh`): that of the worktree of the pull request's work
// item. Owlery starts `gh` in the main checkout (`src/daemon/worktree-starts.ts`),
// so the stand-in reads which worktree that is from a file the run writes
// (`screenshots-app.ts`). And which file answers for it: the run's own, as the
// daemon finds it from what the run's login shell prints (`sample-shell.ts`).
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, expect, it } from "vitest";
import { ghCall, viewPullRequest } from "../src/daemon/github";
import { readComments } from "../src/daemon/pull-request-comments";
import { findClaude } from "../src/daemon/claude-in-shell";
import { claudeFile } from "../src/daemon/claude-program";
import { findOnPath } from "../src/daemon/gh-on-path";
import { pathAt } from "../src/daemon/git-hooks";
import { loginPath } from "../src/daemon/login-shell";
import { commitFile, git, temporaryRepository } from "./repositories";
import { sampleShell } from "./sample-shell";
import { STATE_MS } from "./waits";

const cleanups: (() => void)[] = [];
afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

it("is the head of the work item's worktree, for a pull request's view and for the line its comment stands on", async () => {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const worktree = join(made.base, "item");
  const runDir = join(made.base, "run");
  mkdirSync(runDir);
  git(made.repo, "worktree", "add", "-q", "-b", "feat/item", worktree);
  commitFile(worktree, "item.md");
  const head = git(worktree, "rev-parse", "HEAD").trim();
  expect(git(made.repo, "rev-parse", "HEAD").trim()).not.toBe(head);
  writeFileSync(join(runDir, "sample-gh.of-12"), worktree);
  writeFileSync(join(runDir, "sample-gh.comments"), "");
  const url = "https://github.com/owner/project/pull/12";
  const cli = { gh: [join(__dirname, "fixtures", "sample-gh", "gh")] as [string], env: { PATH: process.env.PATH ?? "/usr/bin:/bin", OWLERY_RUN_DIR: runDir }, cwd: worktree, limitMs: 10_000 };
  expect((await viewPullRequest(cli, url)).head).toBe(head);
  expect(JSON.stringify(await readComments((args) => ghCall(cli, "api", "graphql", args), url, 12))).toContain(head);
});

it("is the tree's own where the daemon looks for it, with the stand-in for `claude`, whether or not the tree is a linked worktree", async () => {
  const made = temporaryRepository();
  cleanups.push(made.remove);
  const folder = join(made.base, "stand-ins");
  const { shell, gh } = sampleShell(folder);
  const env = { SHELL: shell, HOME: made.base };
  const path = await loginPath(env, STATE_MS);
  expect([gh, findOnPath("gh", pathAt(made.repo, { PATH: path ?? "" }))]).toEqual([join(folder, "sample-gh", "gh"), gh]);
  const { cli } = await findClaude(env, STATE_MS);
  expect([cli, await claudeFile(cli)]).toEqual([join(folder, "sample-cli.sh"), cli]);
  // The stand-in made there does what the tree's file says.
  expect(execFileSync(gh, ["pr", "list"], { env: { PATH: "/usr/bin:/bin" }, encoding: "utf8" })).toBe("[]\n");
});
