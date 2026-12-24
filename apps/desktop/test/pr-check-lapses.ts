// What the test files that read a cleared inspection over a history of two
// branches share, `pr-check-shared-commits.test.ts` and
// `pr-check-base-gained.test.ts`: the merges and the commits that build such a
// history, how the base takes the other branch, a git that refuses a command,
// and both readers' answers for the head, the pull request check's, run as
// GitHub runs it, and the daemon's (`commit-reads.ts#pathsSinceCleared`),
// which name the same path first. The histories hold a branch `feature` with
// the records of the work item `DIRECTORY`, a branch `other` and the base
// `main`.
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { expect } from "vitest";
import { closingRecord } from "../src/daemon/chain/step";
import { pathsSinceCleared } from "../src/daemon/commit-reads";
import { readBaseWord, readInspection } from "../src/daemon/inspection-records";
import { check, commitAll } from "./pr-check-cases";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { withEnvironment } from "./with-environment";

/** The work item's directory, from the repository's top. */
export const DIRECTORY = "agentory/threads/1-x";

/** Merges `branch` into the checked-out branch, `writes` writing what the merge commit itself holds, over a conflict too. */
export function merge(repo: string, branch: string, options: readonly string[] = [], writes?: () => void): void {
  try {
    execFileSync("git", ["merge", "--quiet", "--no-ff", "--no-commit", ...options, branch], { cwd: repo, encoding: "utf8", stdio: "pipe" });
  } catch (error) {
    if (writes === undefined) throw error;
  }
  writes?.();
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "--no-edit");
}

/** Commits on `branch` what `change` writes, and checks `feature` out again. */
export function on(repo: string, branch: string, change: () => void): void {
  git(repo, "checkout", "--quiet", branch);
  change();
  commitAll(repo, `feat: ${branch} moves`);
  git(repo, "checkout", "--quiet", "feature");
}

/** Has `main` take the branch `other`, by a merge commit or by a fast-forward of it once `other` has merged `main`. */
export function baseTakesOther(repo: string, how: "a merge commit" | "a fast-forward" = "a merge commit", writes?: () => void): void {
  if (how === "a fast-forward") {
    git(repo, "checkout", "--quiet", "other");
    merge(repo, "main");
    git(repo, "checkout", "--quiet", "main");
    git(repo, "merge", "--quiet", "--ff-only", "other");
  } else {
    git(repo, "checkout", "--quiet", "main");
    merge(repo, "other", [], writes);
  }
  git(repo, "checkout", "--quiet", "feature");
}

/** How many commits a name shares with `main`, neither of which holds another. */
export const shared = (repo: string, name: string): number => git(repo, "merge-base", "--all", name, "main").trim().split("\n").length;

/** What the check prints at the head. It throws where the check ended in an exception, which names no inspection, as one that holds does. */
export function printed(made: { base: string; repo: string }): string {
  const { output } = check(made, "ready", false, false);
  if (output.includes("Traceback (most recent call last)")) throw new Error(`the check ended in an exception: ${output}`);
  return output;
}

/** Where the inspection lapsed as the check's inspection arm says it in `output`, the first path it names, or null where it holds. */
export function checkSays(output: string): { path: string; on: string } | null {
  const line = output.split("\n").find((said) => said.startsWith(`${DIRECTORY}/inspection.md`));
  if (line === undefined) return null;
  for (const [form, named] of [[/lapsed: the base's `([^`]+)` changed/u, "base"], [/lapsed: the resolution of merge `[^`]+` changed `([^`]+)`/u, "resolution"], [/lapsed: `([^`]+)` changed after/u, "head"]] as const) {
    const path = form.exec(line)?.[1];
    if (path !== undefined) return { path, on: named };
  }
  throw new Error(`the check says something else of the inspection: ${line}`);
}

/** Where the inspection of `cleared` lapsed at the head as the daemon reads it (`commit-reads.ts#pathsSinceCleared`), each path but the closing records. */
export async function daemonSays(repo: string, cleared: string): Promise<{ path: string | null; on: string }[]> {
  const verdict = readInspection(git(repo, "show", `HEAD:${DIRECTORY}/inspection.md`)).verdicts.at(-1);
  return (await pathsSinceCleared(repo, cleared, "HEAD", "main", DIRECTORY, readBaseWord(verdict?.base ?? "").commit)).filter(({ path }) => path === null || !closingRecord(path, DIRECTORY)).map(({ path, on: where }) => ({ path, on: where }));
}

/** Both readers' answers for the head, where the check printed `output`, which agree on the first path: the daemon's list. */
export async function lapsedAt(made: { base: string; repo: string; cleared: string }, output = printed(made)): Promise<string[]> {
  const daemon = await daemonSays(made.repo, made.cleared);
  expect(checkSays(output)).toEqual(daemon[0] ?? null);
  return daemon.map(({ path, on: where }) => `${path ?? ""}: ${where}`);
}

/** Runs `work` with a git ahead of the real one on `PATH` that fails as `refuses`, a line of `/bin/sh` over the arguments, says. */
export async function under(made: { base: string }, refuses: string, work: () => Promise<void>): Promise<void> {
  const bin = join(made.base, "older-git");
  mkdirSync(bin);
  const real = execFileSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
  standIn(join(bin, "git"), [`for a in "$@"; do ${refuses}; done`, `exec '${real}' "$@"`].join("\n"));
  await withEnvironment({ PATH: `${bin}:${process.env.PATH ?? ""}` }, work);
}
