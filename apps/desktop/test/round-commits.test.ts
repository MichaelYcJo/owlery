// layer: process
// What a verifying round reads of the commits after the last round's target
// when a merge stands among them (`src/daemon/round-commits.ts`): the merges
// with their resolutions, the merges that owe a round, and the paths and the
// diff of the branch's own commits and each resolution with none of the
// content the base alone brought. Each case runs git in a temporary
// repository.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { roundStage } from "../src/daemon/build-stages";
import type { Standing, Step } from "../src/daemon/chain/step";
import { mergesAfter, owingRound, roundChanges } from "../src/daemon/round-commits";
import { git } from "./repositories";
import { cleanups, commitOf, repository } from "./worktrees-cases";

afterEach(() => {
  for (const cleanup of cleanups.splice(0).reverse()) cleanup();
});

const nine = (first: string, last: string): string => `${[first, "two", "three", "four", "five", "six", "seven", "eight", last].join("\n")}\n`;

const DIRECTORY = "agentory/threads/1-x";

/**
 * A repository whose branch `work` left `main` at a shared file, took a round's
 * target there (`target`), then a commit of its own that wrote `own.txt`, and
 * merged `main`, which wrote `base-only.txt` and moved the last line of the
 * shared file, with what `resolve` writes before the merge commit is made.
 * Gives the repository, the target, the commit `main` and the branch last
 * shared, and the merge.
 */
function history(resolve?: (repo: string) => void): { repo: string; target: string; shared: string; merge: string } {
  const { repo } = repository();
  writeFileSync(join(repo, "shared.txt"), nine("one", "nine"));
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", "a shared file");
  git(repo, "checkout", "--quiet", "-b", "work");
  writeFileSync(join(repo, "shared.txt"), nine("one, on the branch", "nine"));
  git(repo, "commit", "--quiet", "-am", "the branch's line");
  const target = commitOf(repo, "HEAD");
  writeFileSync(join(repo, "own.txt"), "own\n");
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", "the branch's own file");
  git(repo, "checkout", "--quiet", "main");
  writeFileSync(join(repo, "base-only.txt"), "only the base has this\n");
  writeFileSync(join(repo, "shared.txt"), nine("one", "nine, on the base"));
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", "the base's file and line");
  git(repo, "checkout", "--quiet", "work");
  git(repo, "merge", "--quiet", "--no-ff", "--no-commit", "main");
  resolve?.(repo);
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "--no-edit");
  return { repo, target, shared: commitOf(repo, "main"), merge: commitOf(repo, "HEAD") };
}

describe("the commits a verifying round reads where a merge stands among them", () => {
  it("lists each merge after the target with the paths its resolution changed, leaves the commits the base brought out, and owes a round for a merge whose resolution changed a path outside the work item's directory or cannot be read, naming those paths alone (H3)", async () => {
    const clean = history();
    // `shared` is `main`'s tip, which the merge brought, so the base's own commit is not listed.
    expect(await mergesAfter(clean.repo, clean.target, "HEAD", clean.shared)).toEqual([{ merge: clean.merge, paths: [], why: null }]);
    expect(owingRound(await mergesAfter(clean.repo, clean.target, "HEAD", clean.shared), DIRECTORY)).toEqual([]);
    const edited = history((repo) => {
      writeFileSync(join(repo, "own.txt"), "own, edited in the merge\n");
      writeFileSync(join(repo, "notes.txt"), "a note\n");
    });
    expect(owingRound(await mergesAfter(edited.repo, edited.target, "HEAD", edited.shared), DIRECTORY)).toEqual([{ merge: edited.merge, paths: ["notes.txt", "own.txt"], why: null }]);
    // A resolution inside the work item's directory owes none.
    const inside = history((repo) => {
      mkdirSync(join(repo, DIRECTORY), { recursive: true });
      writeFileSync(join(repo, DIRECTORY, "notes.md"), "n\n");
    });
    expect(owingRound(await mergesAfter(inside.repo, inside.target, "HEAD", inside.shared), DIRECTORY)).toEqual([]);
    const octopus = git(clean.repo, "commit-tree", `${clean.merge}^{tree}`, "-p", `${clean.merge}^1`, "-p", `${clean.merge}^2`, "-p", clean.target, "-m", "a merge of three parents").trim();
    git(clean.repo, "reset", "--quiet", "--hard", octopus);
    const unread = owingRound(await mergesAfter(clean.repo, clean.target, "HEAD", clean.shared), DIRECTORY);
    expect(unread).toEqual([{ merge: octopus, paths: [], why: "it has 3 parents, and git reads the resolution of a merge of two parents alone" }]);
  });

  it("gives the changes of the branch's own commits and each resolution, and no path or line that only the base brought (H4)", async () => {
    const made = history((repo) => writeFileSync(join(repo, "own.txt"), "own, edited in the merge\n"));
    const merges = await mergesAfter(made.repo, made.target, "HEAD", made.shared);
    const { paths, text } = await roundChanges(made.repo, made.target, "HEAD", made.shared, merges);
    expect(paths).toEqual(["own.txt"]);
    expect(text).toContain("+own\n");
    expect(text).toContain("+own, edited in the merge\n");
    expect(text).not.toContain("only the base has this");
    expect(text).not.toContain("nine, on the base");
    // The same commits, read as a diff of two trees, hold the base's content.
    expect(git(made.repo, "diff", made.target, "HEAD")).toContain("only the base has this");
  });

  it("gives the resolution's paths and diff of a merge that took the branch's side over the base's change, where no commit of the branch's own wrote that path", async () => {
    const made = history((repo) => writeFileSync(join(repo, "shared.txt"), nine("one, on the branch", "nine")));
    const merges = await mergesAfter(made.repo, made.target, "HEAD", made.shared);
    const { paths, text } = await roundChanges(made.repo, made.target, "HEAD", made.shared, merges);
    expect(paths.sort()).toEqual(["own.txt", "shared.txt"]);
    expect(text).toContain("-nine, on the base");
  });
});

describe("a verifying round's prompt", () => {
  /** The prompt `roundStage` writes for the verifying round after `target` at the head of `repo`. */
  async function prompt(repo: string, target: string): Promise<{ shown: string; diff: string }> {
    const head = commitOf(repo, "HEAD");
    const standing = { rounds: [], head, base: "main", directory: DIRECTORY, verdicts: [], clearedCommit: null } as unknown as Standing;
    const step: Extract<Step, { is: "round" }> = { is: "round", round: 2, target: `${head}, fixes ${target}..${head}`, from: target };
    return roundStage({ worktree: repo, branch: "work", directory: join(repo, DIRECTORY) }, standing, step, { named: "main", commit: commitOf(repo, "main"), reads: "main", branch: "main" });
  }

  it("names the merge and the path its resolution changed, and holds no path that only the base changed (S10)", async () => {
    const made = history((repo) => writeFileSync(join(repo, "own.txt"), "own, edited in the merge\n"));
    const given = await prompt(made.repo, made.target);
    expect(given.shown).toContain(`- merge \`${made.merge.slice(0, 7)}\`, whose resolution changed \`own.txt\``);
    expect(given.shown).toContain("The reviewed commits changed these paths:\n- `own.txt`\n");
    expect(given.shown).not.toContain("base-only.txt");
    expect(given.diff).toContain("+own, edited in the merge");
    expect(given.diff).not.toContain("only the base has this");
  });

  it("gives the prompt it gives today, the two trees' diff, where no merge stands among the commits", async () => {
    const { repo } = repository();
    writeFileSync(join(repo, "shared.txt"), "one\n");
    git(repo, "add", "--all");
    git(repo, "commit", "--quiet", "-m", "a file");
    const base = commitOf(repo, "HEAD");
    git(repo, "checkout", "--quiet", "-b", "work");
    writeFileSync(join(repo, "own.txt"), "own\n");
    git(repo, "add", "--all");
    git(repo, "commit", "--quiet", "-m", "own");
    const given = await prompt(repo, base);
    expect(given.shown).not.toContain("merge");
    expect(given.shown).toContain("The reviewed commits changed these paths:\n- `own.txt`\n");
    expect(given.diff).toBe(`Their diff:\n\n${git(repo, "diff", `${base}..HEAD`)}`);
  });
});
