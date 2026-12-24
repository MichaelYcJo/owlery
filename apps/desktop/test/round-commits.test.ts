// layer: process
// What a verifying round reads of the commits after the last round's target
// when a merge stands among them (`src/daemon/round-commits.ts`): the merges
// with their resolutions, the merges that owe a round, and the paths and the
// diff of the branch's own commits and each resolution with none of the
// content the base alone brought; and the cleared inspection a later commit
// lapsed, which the round's prompt names (`build-stages.ts#lapseOf`), with
// the failure records of the work item's checks and the records of the merges
// the work item's crafter resolved that it names (#920's A4). Each
// case runs git in a temporary repository.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { lapseOf, roundStage } from "../src/daemon/build-stages";
import { FAILURES_LINE, MERGES_LINE, MERGES_READ } from "../src/daemon/chain/prompts";
import { DROPS_OPEN } from "../src/daemon/chain/merge-drops-lines";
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
 * shared file, with what `resolve` writes before the merge commit is made,
 * and `message` as its message where one is given. Gives the repository, the
 * target, the commit `main` and the branch last shared, and the merge.
 */
function history(resolve?: (repo: string) => void, message?: string): { repo: string; target: string; shared: string; merge: string } {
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
  git(repo, "commit", "--quiet", ...(message === undefined ? ["--no-edit"] : ["-m", message]));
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
  async function prompt(repo: string, target: string, failuresAfter: string[] = []): Promise<{ shown: string; diff: string }> {
    const head = commitOf(repo, "HEAD");
    const standing = { rounds: [], head, base: "main", baseHead: commitOf(repo, "main"), directory: DIRECTORY, verdicts: [], clearedCommit: null, failuresAfter } as unknown as Standing;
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

  it("names each failure record of a check whose `fixed` close the last round's target does not hold, as the standing gives them (Scope item 6 of #147)", async () => {
    const made = history((repo) => writeFileSync(join(repo, "own.txt"), "own, edited in the merge\n"));
    const failure = `${DIRECTORY}/trail/gate-failures/failure-1.md`;
    expect((await prompt(made.repo, made.target, [failure])).shown).toContain(`\n- ${FAILURES_LINE} \`${failure}\`. `);
    expect((await prompt(made.repo, made.target)).shown).not.toContain(FAILURES_LINE);
  });

  it("names each merge record the head holds and the last round's target does not, with what the round reads its account against, and none the target holds or whose name is no merge record's (#920's A4)", async () => {
    const made = history((repo) => writeFileSync(join(repo, "shared.txt"), nine("one, on the branch", "nine, on the base")));
    const record = `${DIRECTORY}/trail/merges/merge-1.md`;
    mkdirSync(join(made.repo, DIRECTORY, "trail", "merges"), { recursive: true });
    writeFileSync(join(made.repo, record), "# Merge 1: 1-x\n");
    // Git lists `merge-10.md` before `merge-2.md`, and the prompt names the lowest number first.
    for (const merge of [10, 2]) writeFileSync(join(made.repo, DIRECTORY, "trail", "merges", `merge-${String(merge)}.md`), `# Merge ${String(merge)}: 1-x\n`);
    writeFileSync(join(made.repo, DIRECTORY, "trail", "merges", "notes.md"), "Not a record.\n");
    git(made.repo, "add", "--all");
    git(made.repo, "commit", "--quiet", "-m", "chore: record merge 1 of the base");
    const recorded = commitOf(made.repo, "HEAD");
    expect((await prompt(made.repo, made.target)).shown).toContain(`\n- ${MERGES_LINE} \`${record}\`, \`${DIRECTORY}/trail/merges/merge-2.md\`, \`${DIRECTORY}/trail/merges/merge-10.md\`. ${MERGES_READ}\n`);
    expect((await prompt(made.repo, recorded)).shown).not.toContain(MERGES_LINE);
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

describe("the runs of lines a merge dropped, in a round's prompt (#825)", () => {
  /** The prompt `roundStage` writes at the head of `repo`: for the verifying round after `target`, or for round 1 where `target` is null. */
  async function promptOf(repo: string, target: string | null): Promise<{ shown: string; diff: string }> {
    const head = commitOf(repo, "HEAD");
    const standing = { rounds: target === null ? [] : [{ round: 1 }], head, base: "main", baseHead: commitOf(repo, "main"), directory: DIRECTORY, verdicts: [], clearedCommit: null, failuresAfter: [] } as unknown as Standing;
    const step: Extract<Step, { is: "round" }> = target === null ? { is: "round", round: 1, target: `${head} against main`, from: null } : { is: "round", round: 2, target: `${head}, fixes ${target}..${head}`, from: target };
    return roundStage({ worktree: repo, branch: "work", directory: join(repo, DIRECTORY) }, standing, step, { named: "main", commit: commitOf(repo, "main"), reads: "main", branch: "main" });
  }

  it("names under the merge each run it dropped and quotes its message, in the verifying round after the merge and in round 1 of a branch that merged its base before it, and adds no line for a merge that kept every line the base inserted (A8, A9, A10)", async () => {
    const dropped = history((repo) => git(repo, "rm", "--quiet", "--force", "base-only.txt"), "Merge main\n\nbase-only.txt is not needed on the branch.");
    const lines = [DROPS_OPEN, `- merge \`${dropped.merge.slice(0, 7)}\`, of \`${dropped.shared.slice(0, 7)}\`, whose message reads:`, "  > Merge main", "  >", "  > base-only.txt is not needed on the branch.", `  - \`base-only.txt\`, line 1, added by \`${dropped.shared.slice(0, 7)}\`:`, "    | only the base has this"];
    for (const target of [dropped.target, null]) expect((await promptOf(dropped.repo, target)).shown, String(target)).toContain(`\n${lines.join("\n")}\n`);
    // A resolution that changed a path both sides hold and kept the file the base added.
    const kept = history((repo) => writeFileSync(join(repo, "shared.txt"), nine("one, resolved", "nine, on the base")));
    for (const target of [kept.target, null]) expect((await promptOf(kept.repo, target)).shown, String(target)).not.toContain(DROPS_OPEN);
  });

  it("reads no merge whose resolution changed no path, so a merge git made alone of two sides that share two commits adds no line (A10)", async () => {
    const { repo } = repository();
    const commit = (file: string, subject: string): void => {
      writeFileSync(join(repo, file), `${file}\n`);
      git(repo, "add", "--all");
      git(repo, "commit", "--quiet", "-m", subject);
    };
    commit("a.txt", "a file");
    git(repo, "checkout", "--quiet", "-b", "work");
    commit("x.txt", "the branch's file");
    const own = commitOf(repo, "HEAD");
    git(repo, "checkout", "--quiet", "main");
    commit("y.txt", "the base's file");
    git(repo, "merge", "--quiet", "--no-edit", own);
    git(repo, "checkout", "--quiet", "work");
    git(repo, "merge", "--quiet", "--no-edit", "main~1");
    commit("own.txt", "the branch's own file");
    const target = commitOf(repo, "HEAD");
    git(repo, "merge", "--quiet", "--no-edit", "main");
    expect(git(repo, "merge-base", "--all", "HEAD^1", "HEAD^2").trim().split("\n")).toHaveLength(2);
    expect((await promptOf(repo, target)).shown).not.toContain(DROPS_OPEN);
  });
});

describe("the lapsed inspection a verifying round's prompt names", () => {
  /** Writes the files and commits them on the repository's branch, and gives the commit. */
  const commit = (repo: string, files: Record<string, string>, subject: string): string => {
    for (const [path, text] of Object.entries(files)) {
      mkdirSync(join(repo, path, ".."), { recursive: true });
      writeFileSync(join(repo, path), text);
    }
    git(repo, "add", "--all");
    git(repo, "commit", "--quiet", "-m", subject);
    return commitOf(repo, "HEAD");
  };
  /** The standing of the work item at `head`, whose inspection holds `verdicts` verdict blocks, the newest clearing `cleared`. */
  const standingAt = (head: string, cleared: string | null, verdicts: number): Standing => ({ head, directory: DIRECTORY, clearedCommit: cleared, verdicts: Array.from({ length: verdicts }, () => ({})) }) as unknown as Standing;

  it("names the run of the newest verdict block, its cleared commit and each commit after it on the head's own line that changed more than the closing records, the oldest first, and nothing where only closing records follow it or the head does not hold it (#66, Scope item 5)", async () => {
    const { repo } = repository();
    commit(repo, { "a.txt": "a\n" }, "a file");
    git(repo, "checkout", "--quiet", "-b", "work");
    const cleared = commit(repo, { "a.txt": "a, on the branch\n" }, "the branch's line");
    const closing = commit(repo, { [`${DIRECTORY}/inspection.md`]: "# Inspection\n", [`${DIRECTORY}/trail/gate.md`]: "# Gate\n" }, "chore: record the inspector's verdict");
    expect(await lapseOf(repo, standingAt(closing, cleared, 2))).toBeNull();
    const first = commit(repo, { "b.txt": "b\n" }, "feat: say b");
    commit(repo, { [`${DIRECTORY}/trail/refusals.md`]: "# Refusals\n" }, "chore: record the refused calls");
    // The work item's `pr.md` and a `pr.<lang>.md` beside it are closing records too (#1189).
    commit(repo, { [`${DIRECTORY}/pr.md`]: "The report\n", [`${DIRECTORY}/pr.ko.md`]: "보고\n" }, "chore: write the pull request's report");
    const second = commit(repo, { "a.txt": "a, again\n", [`${DIRECTORY}/inspection.md`]: "# Inspection, again\n" }, "fix: say a again");
    expect(await lapseOf(repo, standingAt(second, cleared, 2))).toEqual({ run: 2, commit: cleared, commits: [{ commit: first, subject: "feat: say b" }, { commit: second, subject: "fix: say a again" }] });
    expect(await lapseOf(repo, standingAt(second, null, 1))).toBeNull();
    // A cleared commit the head's line does not hold, as one of the base after the branch left it.
    git(repo, "checkout", "--quiet", "main");
    const elsewhere = commit(repo, { "c.txt": "c\n" }, "the base's file");
    git(repo, "checkout", "--quiet", "work");
    expect(await lapseOf(repo, standingAt(second, elsewhere, 1))).toBeNull();
  });
});
