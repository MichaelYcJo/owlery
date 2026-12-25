// layer: process
// A submodule pointer that a commit or the index moved is named by each read
// of a change the daemon makes, whatever git's configuration or `.gitmodules`
// says (`src/daemon/submodule-pointers.ts`): the option each command is
// given, by the examples of `submodule-pointer-cases.ts`; what the reads
// answer under no setting and under each of the two that hide a submodule,
// over real repositories; and the prompts the chain command writes for such a branch.
import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { branchChanges, branchCommits, buildCommits } from "../src/daemon/branch-since-base";
import { changedOutside, commitsOutside, diffBetween, lineCommitsOutside, pathsBetween, pathsOfCommit, pathsOfCommits, pathsSinceFork, sentPaths } from "../src/daemon/commit-reads";
import { type DiffPlace, sourceFile, sourceFiles } from "../src/daemon/diff-reads";
import { readFolder } from "../src/daemon/file-reads";
import { commitStaged } from "../src/daemon/hand-commit";
import { changeIndex } from "../src/daemon/index-acts";
import { workItemInspection } from "../src/daemon/inspection-state";
import { mergeSides } from "../src/daemon/merge-sides";
import { releaseGit } from "../src/daemon/release-close-github";
import { roundChanges } from "../src/daemon/round-commits";
import { smallChangeAt } from "../src/daemon/small-change";
import { namingPointers } from "../src/daemon/submodule-pointers";
import type { DiffSource } from "../src/shared/protocol-diff";
import { BRANCH, type CommandWorld, commandOn, commandWorld } from "./chain-command-run";
import { clean, givenInspection, givenRound, runSection } from "./chain-roles";
import { commitAll, write } from "./chain-work-item";
import { cleanups } from "./pr-check-cases";
import { removeFolder } from "./remove-folder";
import { git, temporaryRepository } from "./repositories";
import { POINTER_EXAMPLES, SETTINGS, SUB, type Setting, givenOf, hide, inspectedPointer, movePointer, pointerAt, startedWith, withPointer } from "./submodule-pointer-cases";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

const ITEM = "agentory/threads/1-x";
const HIDING = SETTINGS.filter((setting) => setting !== "no setting");

/** The two lines of a moved pointer's hunk. */
const MOVED = ["1", "2"].map((digit) => `Subproject commit ${digit.repeat(40)}`);

/** The place the reads of the Changes and the Files tab are given of the branch `feature`. */
const placeOf = (repo: string, main: string): DiffPlace => ({ worktree: repo, branch: "feature", baseCommit: main, baseBranch: "main" });

/** The paths a source lists, and the lines of the submodule's hunks in it, or the kind of body it gives instead. */
async function sourceOf(place: DiffPlace, source: DiffSource): Promise<{ paths: string[]; lines: string[] | string }> {
  const body = await sourceFile(place, source, SUB);
  return { paths: (await sourceFiles(place, source)).files.map(({ path }) => path), lines: body.kind === "text" ? body.hunks.flatMap(({ lines }) => lines.map(({ text }) => text)) : body.kind };
}

/** The mark of the submodule's entry in the Files tab. */
const markOf = async (place: DiffPlace) => (await readFolder(place, "")).entries.find(({ name }) => name === SUB)?.change;

describe("what the daemon's git is told of submodules (H1)", () => {
  it.each(POINTER_EXAMPLES.map((each) => [givenOf(each).join(" "), each] as const))("git %s", (_title, each) => {
    const given = givenOf(each);
    expect(namingPointers(given)).toEqual(startedWith(each));
    expect(given).toEqual(givenOf(each));
  });
});

describe.each(SETTINGS)("a pointer the branch moved, under %s", (setting) => {
  it("is named by every read of the branch's commits and by the marks of the Files tab (S5)", async () => {
    const { repo, main } = withPointer(setting);
    const from = git(repo, "rev-parse", "HEAD").trim();
    const head = movePointer(repo);
    const place = placeOf(repo, main);
    const cli = { gh: ["gh"] as const, env: { ...process.env } as Record<string, string>, cwd: repo, limitMs: 60_000 };
    const read = {
      changes: (await branchChanges(repo, main, head))?.list.map(({ path }) => path),
      commits: (await branchCommits(repo, main, head))?.map(({ added, removed }) => [added, removed]),
      prompted: (await diffBetween(repo, from, head, true)).paths,
      outside: (await changedOutside(repo, from, head, ITEM)).paths,
      forked: (await pathsSinceFork(repo, from, head)).paths,
      sent: await sentPaths(repo, from, head),
      between: await pathsBetween(repo, from, head),
      commit: await pathsOfCommit(repo, head),
      walked: await pathsOfCommits(repo, from, head),
      line: (await lineCommitsOutside(repo, from, head, () => false)).map(({ commit }) => commit),
      later: await commitsOutside(repo, from, head, null, ITEM),
      round: (await roundChanges(repo, from, head, null, [])).paths,
      sides: (await mergeSides(repo, from, head, [SUB], "agentory/threads"))[0]?.commits.map(({ commit }) => commit),
      small: (await smallChangeAt(repo, head, "agentory/config.json", ITEM, from, main)).paths,
      release: await releaseGit(repo, cli)(["diff", "--name-only", "--no-renames", "-z", from, head]),
    };
    const only = [SUB];
    expect(read).toEqual({ changes: ["own.txt", SUB], commits: [[1, 1], [1, 0]], prompted: only, outside: [{ path: SUB, added: 1, removed: 1 }], forked: only, sent: only, between: only, commit: only, walked: only, line: [head], later: [head], round: only, sides: [head], small: only, release: `${SUB}\0` });
    for (const { text } of [await diffBetween(repo, from, head, true), await changedOutside(repo, from, head, ITEM), await roundChanges(repo, from, head, null, [])]) expect(text).toContain(`-${MOVED[0] ?? ""}\n+${MOVED[1] ?? ""}\n`);
    expect(await sourceOf(place, { kind: "branch" })).toEqual({ paths: ["own.txt", SUB], lines: MOVED });
    expect(await sourceOf(place, { kind: "commit", commit: head })).toEqual({ paths: only, lines: MOVED });
    expect(await markOf(place)).toBe("modified");
    // A commit that moves the pointer beside a record of the work item is no commit of the records alone.
    write(repo, `${ITEM}/plan.md`, "# Plan\n");
    pointerAt(repo, "3".repeat(40));
    expect(await buildCommits(repo, head, commitAll(repo, "docs: a record, and the submodule"), ITEM)).toBe(1);
  });

  it("lapses the inspection that cleared the branch before it (S7)", async () => {
    const { repo, main, cleared } = inspectedPointer(setting);
    const item = { worktree: repo, branch: "feature", baseBranch: "main", baseCommit: main };
    expect(await workItemInspection(item, git(repo, "rev-parse", "HEAD").trim())).toEqual({ state: "cleared", commit: cleared, why: null });
    expect(await workItemInspection(item, movePointer(repo))).toEqual({ state: "lapsed", commit: cleared, why: `\`${SUB}\` changed after the cleared commit \`${cleared.slice(0, 7)}\`.` });
  });

  it("is named by the source \"staged\" while it stands in the index alone, is taken out of the index by an unstage, and is committed by the person's commit (S8)", async () => {
    const { repo, main } = withPointer(setting);
    const place = placeOf(repo, main);
    pointerAt(repo, "2".repeat(40));
    expect(await sourceOf(place, { kind: "staged" })).toEqual({ paths: [SUB], lines: MOVED });
    await changeIndex(repo, "unstage", SUB, null);
    expect(await sourceOf(place, { kind: "staged" })).toEqual({ paths: [], lines: "gone" });
    pointerAt(repo, "2".repeat(40));
    const commit = await commitStaged(repo, "chore: move the submodule");
    expect(git(repo, "rev-parse", `${commit}:${SUB}`).trim()).toBe("2".repeat(40));
  });

  it("shows the same hunk under each value of `diff.submodule`, in the sources \"branch\", \"staged\" and \"commit\"", async () => {
    const { repo, main } = withPointer(setting);
    const place = placeOf(repo, main);
    pointerAt(repo, "2".repeat(40));
    for (const value of ["log", "diff"]) {
      git(repo, "config", "diff.submodule", value);
      expect((await sourceOf(place, { kind: "staged" })).lines, value).toEqual(MOVED);
    }
    const head = movePointer(repo);
    for (const value of ["log", "diff"]) {
      git(repo, "config", "diff.submodule", value);
      for (const source of [{ kind: "branch" }, { kind: "commit", commit: head }] as const) expect((await sourceOf(place, source)).lines, `${value}, ${source.kind}`).toEqual(MOVED);
    }
  });
});

/** The branch `feature` of a repository whose submodule is checked out at the commit its pointer names, on a branch that changed nothing. */
function checkedOut(): { repo: string; main: string; place: DiffPlace } {
  const [lib, made] = [temporaryRepository("lib"), temporaryRepository()];
  cleanups.push(lib.remove, made.remove);
  const { repo } = made;
  git(repo, "-c", "protocol.file.allow=always", "submodule", "--quiet", "add", lib.repo, SUB);
  const main = commitAll(repo, "chore: a submodule");
  git(repo, "checkout", "--quiet", "-b", "feature");
  return { repo, main, place: placeOf(repo, main) };
}

describe("what the worktree alone holds of a submodule", () => {
  it("is another commit than the index names: the source \"unstaged\" names it under no setting, and under either setting it does not, as git asks (S6)", async () => {
    const { repo, place } = checkedOut();
    git(join(repo, SUB), "-c", "user.name=Owl", "-c", "user.email=owl@owlery.invalid", "commit", "--quiet", "--allow-empty", "-m", "moved");
    const unstaged = async () => (await sourceFiles(place, { kind: "unstaged" })).files.map(({ path }) => path);
    expect(await unstaged()).toEqual([SUB]);
    git(repo, "config", "diff.ignoreSubmodules", "all");
    expect(await unstaged()).toEqual([]);
    git(repo, "config", "--unset", "diff.ignoreSubmodules");
    hide(repo, ".gitmodules");
    // The line of `.gitmodules` is itself a change that is not staged.
    expect(await unstaged()).toEqual([".gitmodules"]);
  });

  it("is an untracked file at the pointer's commit: neither the Changes nor the Files tab marks the submodule (S9)", async () => {
    const { repo, place } = checkedOut();
    writeFileSync(join(repo, SUB, "built.txt"), "a build's output\n");
    expect((await sourceFiles(place, { kind: "unstaged" })).files).toEqual([]);
    expect(await markOf(place)).toBeNull();
  });
});

/** `chain-command-run.ts#commandWorld` with the submodule on `main` under the setting, and `BRANCH` holding one commit after it, which moves the pointer. */
function movedWorld(setting: Setting): CommandWorld {
  const made = commandWorld();
  const { repo } = made;
  git(repo, "checkout", "--quiet", "main");
  git(repo, "config", "--file", ".gitmodules", `submodule.${SUB}.path`, SUB);
  hide(repo, setting);
  pointerAt(repo, "1".repeat(40));
  const main = commitAll(repo, "chore: a submodule");
  git(repo, "checkout", "--quiet", "-B", BRANCH);
  return { ...made, main, built: movePointer(repo) };
}

describe("the prompts the chain command writes for a branch that moved a hidden pointer", () => {
  it.each(HIDING)("name the submodule and carry its diff, in round 1, in the inspection, and in the one a later move owes, under %s (S5, S7)", async (setting) => {
    const on = await commandOn(cleanups, { world: { copy: () => Promise.resolve(movedWorld(setting)) } });
    cleanups.push(() => removeFolder(on.folder));
    const owed = async (what: { step: string; run?: number }, from: string, to: string): Promise<string> => {
      const step = await on.said(["owed"]);
      expect(step).toMatchObject(what);
      const prompt = readFileSync(step.prompt ?? "", "utf8");
      expect(prompt).toContain(`\n- \`${SUB}\``);
      expect(prompt).toContain(`\n-Subproject commit ${from.repeat(40)}\n+Subproject commit ${to.repeat(40)}\n`);
      return prompt;
    };
    await on.said(["start"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(await owed({ step: "round" }, "1", "2"))))]);
    await on.said(["gate"]);
    await on.said(["inspect", on.answer("inspection-1.md", runSection(givenInspection(await owed({ step: "inspection", run: 1 }, "1", "2")))), "--inspected-by", "agent-inspector", "--model", "owl-large"]);
    expect(await on.said(["owed"])).toMatchObject({ step: "cleared" });
    movePointer(on.repo, "3".repeat(40));
    await owed({ step: "round" }, "2", "3");
  }, 60_000);
});
