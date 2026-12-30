// layer: process
// The list of a repository's worktrees that a poll reads while another git adds or removes one (`worktrees-listed.ts`).
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, expect, it } from "vitest";
import { git, temporaryRepository } from "./repositories";
import { untilWorktreesHold, worktreesListed } from "./worktrees-listed";

let made: ReturnType<typeof temporaryRepository> | undefined;
afterEach(() => {
  made?.remove();
  made = undefined;
});

it("gives nothing while an entry's commondir is empty, as `git worktree add` leaves it for a moment, and the list once it is written", () => {
  made = temporaryRepository();
  const worktree = join(made.root, "beside");
  git(made.repo, "worktree", "add", "--quiet", "--detach", worktree);
  const commondir = join(made.repo, ".git", "worktrees", "beside", "commondir");
  const written = readFileSync(commondir, "utf8");
  writeFileSync(commondir, "");
  expect(worktreesListed(made.repo)).toBeUndefined();
  writeFileSync(commondir, written);
  expect(worktreesListed(made.repo)).toContain(`worktree ${worktree}\n`);
});

it("gives nothing where `.git/worktrees` went with the last worktree during the list, as git words it", () => {
  const list = (): string => {
    throw new Error("Command failed: git worktree list --porcelain\nfatal: Invalid path '/r/project/.git/worktrees': No such file or directory\n");
  };
  expect(worktreesListed("/r/project", list)).toBeUndefined();
});

it.each(["fatal: failed to read .git/worktrees/beside/commondir: No such file or directory", "fatal: failed to read '.git/worktrees/beside/locked': No such file or directory"])("gives nothing where a file of an entry went during the list, as git words it: %s", (words) => {
  const list = (): string => {
    throw new Error(`Command failed: git worktree list --porcelain\n${words}\n`);
  };
  expect(worktreesListed("/r/project", list)).toBeUndefined();
});

it("waits until a worktree is listed and until it is listed no more, and names git's words where every list fails", async () => {
  made = temporaryRepository();
  const worktree = join(made.root, "beside");
  git(made.repo, "worktree", "add", "--quiet", "--detach", worktree);
  await untilWorktreesHold(made.repo, `worktree ${worktree}`, true, "the worktree listed");
  // Bounds shorter than `STATE_MS` whose running out is the fact.
  await expect(untilWorktreesHold(made.repo, `worktree ${worktree}`, false, "the worktree removed", 200)).rejects.toThrow(/waiting for the worktree removed; the last value read was .*beside/u);
  const commondir = join(made.repo, ".git", "worktrees", "beside", "commondir");
  const written = readFileSync(commondir, "utf8");
  writeFileSync(commondir, "");
  await expect(untilWorktreesHold(made.repo, `worktree ${worktree}`, false, "the worktree removed", 200)).rejects.toThrow(/waiting for the worktree removed; the last value read was .*failed to read .*commondir/u);
  writeFileSync(commondir, written);
  git(made.repo, "worktree", "remove", "--force", worktree);
  await untilWorktreesHold(made.repo, `worktree ${worktree}`, false, "the worktree removed");
});

it.each([
  ["another path git cannot read", "fatal: Invalid path '/r/project/.git/objects': No such file or directory"],
  ["a lock git may not read", "fatal: failed to read '.git/worktrees/beside/locked': Permission denied"],
  ["a commondir git may not read", "fatal: failed to read .git/worktrees/beside/commondir: Permission denied"],
])("throws at %s", (_what, words) => {
  const list = (): string => {
    throw new Error(`Command failed: git worktree list --porcelain\n${words}\n`);
  };
  expect(() => worktreesListed("/r/project", list)).toThrow(words);
});
