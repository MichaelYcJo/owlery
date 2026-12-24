// What the two test files of a work item merged in more than one pull request
// share, `pr-check-merged-parts.test.ts` and `merged-rounds.test.ts`: the
// histories, and the answer of both readers for the head of one, the pull
// request check's, run as GitHub runs it, and the daemon's
// (`src/daemon/merged-rounds.ts`), which are held to each other. An earlier
// part, `feature`, takes two rounds and merges into `main`, by a squash, a
// rebase or a merge commit; a later part, `feature-2`, is cut from `main`
// after it, with the same records and the new branch in `routing.md`.
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect } from "vitest";
import { mergedRounds } from "../src/daemon/merged-rounds";
import { readRoundRecord } from "../src/daemon/round-record";
import { check, commitAll, DAEMONS_LINES, declaredBuild, gated, manyLines, routing, write } from "./pr-check-cases";
import { DIRECTORY, merge } from "./pr-check-lapses";
import { git } from "./repositories";

/** A repository and the commits of `feature` its records name: `targets` and `fixes` of rounds 1 and 2, `fixes[1]` the one that touched the work item's records alone. */
export type Part = { base: string; repo: string; targets: string[]; fixes: string[] };
export type Finding = { at: string; verdict: string; closedAt?: string };

export const NOTES = `${DIRECTORY}/notes.md`;
export const roundPath = (number: number): string => `${DIRECTORY}/trail/rounds/round-${String(number)}.md`;
export const head = (repo: string, name = "HEAD"): string => git(repo, "rev-parse", name).trim();
export const ROUND_OWED = "a verifying round is owed";
export const OFF = "HEAD does not descend from";

/** Commits files on the checked-out branch, and gives the commit. */
export function commit(repo: string, files: Record<string, string>, subject = "fix: a change of the work"): string {
  for (const [path, text] of Object.entries(files)) write(repo, path, text);
  commitAll(repo, subject, "1-x");
  return head(repo);
}

/** Commits round `number`, which read `target`, confirms the references given and found the findings given. */
export function round(repo: string, number: number, target: string, confirms: string[], findings: Finding[]): void {
  const found = findings.flatMap(({ at, verdict, closedAt }, index) => [`### ${String(index + 1)}. A symptom`, "", "```aicd", "severity: should", `location: \`${at}\``, `evidence: read \`${at}\``, "```", "", "```aicd", `verdict: ${verdict}`, ...(closedAt === undefined ? [] : [`location: \`${closedAt}\``]), "answer: Done.", "```", ""]);
  const confirmed = confirms.flatMap((said) => ["```aicd", `confirms: ${said}`, "```", ""]);
  commit(repo, { [roundPath(number)]: [`# Review round ${String(number)}: 1-x`, "", "```aicd", `target: ${target} against main`, "```", "", "## Findings", "", ...found, "## Confirmations", "", ...confirmed].join("\n") }, `chore: record review round ${String(number)}`);
}

/** Records the broad gate's run at the head and one cleared verdict there, whose block holds the `confirms:` lines given. */
export function closes(repo: string, confirms: string[] = []): void {
  const gate = head(repo);
  gated({ repo, gate });
  commit(repo, { [`${DIRECTORY}/inspection.md`]: ["# Inspection: 1-x", "", "## Run 1", "", "```aicd", `target: ${gate} against main`, ...confirms.map((said) => `confirms: ${said}`), "Verdict: cleared", ...DAEMONS_LINES, "```", ""].join("\n") }, "chore: record the inspector's verdict");
}

/**
 * The earlier part on `feature`: round 1 found a defect in `x`, whose fix is
 * large; round 2 confirmed it, and found one in the records, fixed in them
 * alone, and one in `x`, whose small fix the inspector confirmed.
 */
export const earlierPart = (): Part => {
  const made = declaredBuild();
  const { repo } = made;
  const targets = [head(repo)];
  const fixes = [commit(repo, { x: manyLines(80) })];
  round(repo, 1, targets[0] ?? "", [], [{ at: "x", verdict: `fixed ${fixes[0] ?? ""}` }]);
  targets.push(head(repo));
  fixes.push(commit(repo, { [NOTES]: "Notes\n" }), commit(repo, { x: manyLines(81) }));
  round(repo, 2, targets[1] ?? "", ["round-1#1"], [{ at: NOTES, verdict: `fixed ${fixes[1] ?? ""}` }, { at: "x", verdict: `fixed ${fixes[2] ?? ""}` }]);
  closes(repo, ["round-2#2"]);
  return { ...made, targets, fixes };
};

/** Has `main` take `branch` as the pull request's merge does, and then gain work of another work item. */
export function merged(repo: string, how: "a squash" | "a rebase" | "a merge commit", branch = "feature"): void {
  git(repo, "checkout", "--quiet", "main");
  if (how === "a squash") {
    git(repo, "merge", "--quiet", "--squash", branch);
    git(repo, "commit", "--quiet", "-m", `feat: ${branch}`);
  } else if (how === "a rebase") {
    // A new author date gives each picked commit an id of its own, as a rebase onto a base that moved does.
    commit(repo, { "before.txt": "before\n" }, "feat: main moves before the merge");
    git(repo, "cherry-pick", `${git(repo, "merge-base", "main", branch).trim()}..${branch}`);
  } else merge(repo, branch);
  write(repo, `other-${branch}.txt`, manyLines(300));
  commitAll(repo, "feat: another work item's work");
}

/** Cuts `branch` from `main` and names it in the work item's `routing.md`. */
export function laterPart(repo: string, branch = "feature-2"): void {
  git(repo, "checkout", "--quiet", "-b", branch, "main");
  commit(repo, { [`${DIRECTORY}/routing.md`]: routing("1-x", branch) }, "docs: the next part's branch");
}

/** The later part's own chain on the checked-out branch: a large change, a round of its own that confirms the last round's fixes, a gate run and a cleared inspection. */
export function wholeChain(repo: string, file = "y", number = 3, confirms = ["round-2#1", "round-2#2"]): void {
  round(repo, number, commit(repo, { [file]: manyLines(90) }), confirms, []);
  closes(repo);
}

/** Rewrites a record on the checked-out branch, each pair's first text, which it holds, by the second. */
export function edited(repo: string, number: number, ...pairs: [string, string][]): void {
  let text = readFileSync(join(repo, roundPath(number)), "utf8");
  for (const [from, to] of pairs) {
    expect(text, from).toContain(from);
    text = text.replace(from, to);
  }
  commit(repo, { [roundPath(number)]: text }, "docs: edit a record");
}

/** A clone of the later part's branch and of `main`, which holds no commit of the branches named, as the runner's is once they are deleted. */
export const cloned = (made: Part, branch: string, ...gone: string[]): Part => {
  const repo = join(made.base, "clone");
  execFileSync("git", ["clone", "--quiet", "--no-local", "--single-branch", "--branch", branch, `file://${made.repo}`, repo], { stdio: "pipe" });
  git(repo, "fetch", "--quiet", "origin", "main:main");
  for (const name of gone) expect(spawnSync("git", ["cat-file", "-e", head(made.repo, name)], { cwd: repo }).status, name).not.toBe(0);
  return { ...made, repo };
};

/** Whether the repository's head holds the commit `commit`, which the repository may not hold. */
const holds = (repo: string, commit: string): boolean => spawnSync("git", ["merge-base", "--is-ancestor", commit, "HEAD"], { cwd: repo }).status === 0;

/**
 * The lines the check prints of the round records, and its exit code. The
 * daemon's reader is asked the same of the head's records, and the two agree
 * on each `fixed` close whose commit the head does not hold, and on the last
 * round where the head does not hold its target.
 */
export async function answer(made: { base: string; repo: string }): Promise<{ exit: number | null; rounds: string[]; output: string }> {
  const { base, repo } = made;
  const { exit, output } = check({ base, repo }, "ready", false, false);
  expect(output).not.toContain("Traceback");
  const rounds = output.split("\n").filter((line) => line.startsWith(`${DIRECTORY}/trail/rounds/`));
  const merged = mergedRounds(repo, head(repo), head(repo, "main"));
  const paths = git(repo, "ls-files", `${DIRECTORY}/trail/rounds`).trim().split("\n");
  const off: string[] = [];
  for (const path of paths) {
    const { findings } = readRoundRecord(readFileSync(join(repo, path), "utf8"));
    for (const finding of findings) {
      const said = finding.close?.commit ?? null;
      if (said !== null && !holds(repo, said) && !(await merged.closes(path, finding))) off.push(`${path}: ${finding.heading} ${said}`);
    }
  }
  const refused = rounds.flatMap((line) => {
    const [, path, heading, said] = /^([^:]+):\d+ +(### .+?) — reads `verdict: fixed ([0-9a-f]+)`, and HEAD does not descend from/u.exec(line) ?? [];
    return path === undefined ? [] : [`${path}: ${heading ?? ""} ${said ?? ""}`];
  });
  expect(off.sort(), output).toEqual(refused.sort());
  const last = paths.at(-1) ?? "";
  const target = readRoundRecord(readFileSync(join(repo, last), "utf8")).target?.commit ?? "";
  const since = await merged.since(last, target);
  const leaves = rounds.some((line) => line.includes("the last round's `target:` names") && (line.includes(OFF) || line.includes("cannot resolve")));
  expect(!holds(repo, target) && (since === null || since === target), output).toBe(leaves);
  return { exit, output, rounds };
}
