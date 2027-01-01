// layer: process
// The head that the screenshot run's stand-in for `gh` gives
// (`fixtures/sample-gh/gh`): that of the worktree of the pull request's work
// item. Owlery starts `gh` in the main checkout (`src/daemon/worktree-starts.ts`),
// so the stand-in reads which worktree that is from a file the run writes
// (`screenshots-app.ts`).
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, expect, it } from "vitest";
import { ghCall, viewPullRequest } from "../src/daemon/github";
import { readComments } from "../src/daemon/pull-request-comments";
import { commitFile, git, temporaryRepository } from "./repositories";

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
