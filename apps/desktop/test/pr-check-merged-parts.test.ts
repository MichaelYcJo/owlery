// layer: process
// The pull request check on a work item merged in more than one pull request
// (`pr-check/lib/merged_rounds.py`, read by `chain_check.py#records`). An
// earlier part, `feature`, takes two rounds and merges into `main`, by a
// squash, a rebase or a merge commit; a later part, `feature-2`, is cut from
// `main` after it, with the same records and the new branch in `routing.md`.
// Each case runs the check as the workflow on GitHub does, on the later
// part's head, as a ready pull request with no body.
import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { check, cleanups, commitAll, DAEMONS_LINES, declaredBuild, gated, manyLines, mergeMain, routing, runsTheCheck, write } from "./pr-check-cases";
import { DIRECTORY, merge } from "./pr-check-lapses";
import { git } from "./repositories";
import { world } from "./worlds";

runsTheCheck(__filename);

/** A repository and the commits of `feature` its records name: `targets` and `fixes` of rounds 1 and 2, `fixes[1]` the one that touched the work item's records alone. */
type Part = { base: string; repo: string; targets: string[]; fixes: string[] };
type Finding = { at: string; verdict: string; closedAt?: string };

const NOTES = `${DIRECTORY}/notes.md`;
const roundPath = (number: number): string => `${DIRECTORY}/trail/rounds/round-${String(number)}.md`;
const head = (repo: string, name = "HEAD"): string => git(repo, "rev-parse", name).trim();
const ROUND_OWED = "a verifying round is owed";
const OFF = "HEAD does not descend from";

/** Commits files on the checked-out branch, and gives the commit. */
function commit(repo: string, files: Record<string, string>, subject = "fix: a change of the work"): string {
  for (const [path, text] of Object.entries(files)) write(repo, path, text);
  commitAll(repo, subject, "1-x");
  return head(repo);
}

/** Commits round `number`, which read `target`, confirms the references given and found the findings given. */
function round(repo: string, number: number, target: string, confirms: string[], findings: Finding[]): void {
  const found = findings.flatMap(({ at, verdict, closedAt }, index) => [`### ${String(index + 1)}. A symptom`, "", "```aicd", "severity: should", `location: \`${at}\``, `evidence: read \`${at}\``, "```", "", "```aicd", `verdict: ${verdict}`, ...(closedAt === undefined ? [] : [`location: \`${closedAt}\``]), "answer: Done.", "```", ""]);
  const confirmed = confirms.flatMap((said) => ["```aicd", `confirms: ${said}`, "```", ""]);
  commit(repo, { [roundPath(number)]: [`# Review round ${String(number)}: 1-x`, "", "```aicd", `target: ${target} against main`, "```", "", "## Findings", "", ...found, "## Confirmations", "", ...confirmed].join("\n") }, `chore: record review round ${String(number)}`);
}

/** Records the broad gate's run at the head and one cleared verdict there, whose block holds the `confirms:` lines given. */
function closes(repo: string, confirms: string[] = []): void {
  const gate = head(repo);
  gated({ repo, gate });
  commit(repo, { [`${DIRECTORY}/inspection.md`]: ["# Inspection: 1-x", "", "## Run 1", "", "```aicd", `target: ${gate} against main`, ...confirms.map((said) => `confirms: ${said}`), "Verdict: cleared", ...DAEMONS_LINES, "```", ""].join("\n") }, "chore: record the inspector's verdict");
}

/**
 * The earlier part on `feature`: round 1 found a defect in `x`, whose fix is
 * large; round 2 confirmed it, and found one in the records, fixed in them
 * alone, and one in `x`, whose small fix the inspector confirmed.
 */
const earlierPart = (): Part => {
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
function merged(repo: string, how: "a squash" | "a rebase" | "a merge commit", branch = "feature"): void {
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
function laterPart(repo: string, branch = "feature-2"): void {
  git(repo, "checkout", "--quiet", "-b", branch, "main");
  commit(repo, { [`${DIRECTORY}/routing.md`]: routing("1-x", branch) }, "docs: the next part's branch");
}

/** The later part's own chain on the checked-out branch: a large change, a round of its own that confirms the last round's fixes, a gate run and a cleared inspection. */
function wholeChain(repo: string, file = "y", number = 3, confirms = ["round-2#1", "round-2#2"]): void {
  round(repo, number, commit(repo, { [file]: manyLines(90) }), confirms, []);
  closes(repo);
}

/** Rewrites a record on the checked-out branch, each pair's first text, which it holds, by the second. */
function edited(repo: string, number: number, ...pairs: [string, string][]): void {
  let text = readFileSync(join(repo, roundPath(number)), "utf8");
  for (const [from, to] of pairs) {
    expect(text, from).toContain(from);
    text = text.replace(from, to);
  }
  commit(repo, { [roundPath(number)]: text }, "docs: edit a record");
}

/** The lines the check prints of the round records, and its exit code. */
function answer(made: { base: string; repo: string }): { exit: number | null; rounds: string[]; output: string } {
  const { exit, output } = check(made, "ready", false, false);
  expect(output).not.toContain("Traceback");
  return { exit, output, rounds: output.split("\n").filter((line) => line.startsWith(`${DIRECTORY}/trail/rounds/`)) };
}

/** Holds that the check refuses nothing. */
function passes(made: { base: string; repo: string }): void {
  const said = answer(made);
  expect(said.exit, said.output).toBe(0);
}

/** The opening of the refusal of finding `finding` of round `number`, whose close names `commit`. */
const refusal = (finding: number, said: string): string => `### ${String(finding)}. A symptom — reads \`verdict: fixed ${said}\`, and ${OFF} \`${said}\``;

/** Holds that the check refuses the closes given, each by its round, finding and commit, in the words for a commit off the branch, and no other close so. */
function refuses(made: { base: string; repo: string }, ...expected: [round: number, finding: number, commit: string][]): string[] {
  const { exit, rounds, output } = answer(made);
  expect(exit, output).toBe(1);
  const off = rounds.filter((line) => line.includes("reads `verdict: fixed") && line.includes(OFF));
  expect(off, output).toHaveLength(expected.length);
  expected.forEach(([number, finding, said], index) => {
    expect(off[index]).toContain(`${roundPath(number)}:`);
    expect(off[index]).toContain(refusal(finding, said));
  });
  return rounds;
}

describe("the pull request check on a work item merged in parts", () => {
  afterEach(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  });

  const unmerged = world(earlierPart);
  const squashed = world(() => {
    const made = earlierPart();
    merged(made.repo, "a squash");
    return made;
  });

  /** A copy of the world with the earlier part squashed and the later one cut. */
  const later = async (): Promise<Part> => {
    const made = await squashed.copy(cleanups);
    laterPart(made.repo);
    return made;
  };

  /** A clone of the later part's branch and of `main`, which holds no commit of the branches named, as the runner's is once they are deleted. */
  const cloned = (made: Part, branch: string, ...gone: string[]): Part => {
    const repo = join(made.base, "clone");
    execFileSync("git", ["clone", "--quiet", "--no-local", "--single-branch", "--branch", branch, `file://${made.repo}`, repo], { stdio: "pipe" });
    git(repo, "fetch", "--quiet", "origin", "main:main");
    for (const name of gone) expect(spawnSync("git", ["cat-file", "-e", head(made.repo, name)], { cwd: repo }).status, name).not.toBe(0);
    return { ...made, repo };
  };

  it("refuses nothing of a later part with a round, a gate and an inspection of its own, where the earlier part merged by a squash, in a clone without its commits too, and by a rebase (S1, S2, S3, #1824)", async () => {
    const squash = await later();
    wholeChain(squash.repo);
    expect(git(squash.repo, "branch", "--contains", squash.fixes[0] ?? "")).not.toContain("feature-2");
    passes(squash);
    passes(cloned(squash, "feature-2", "feature"));

    const rebase = await unmerged.copy(cleanups);
    merged(rebase.repo, "a rebase");
    laterPart(rebase.repo);
    wholeChain(rebase.repo);
    expect(git(rebase.repo, "branch", "--contains", rebase.fixes[0] ?? "")).not.toContain("feature-2");
    passes(rebase);
  });

  it("refuses nothing of a third part after two merged by a squash, in a clone that holds no commit of either, and nothing of a later part that takes the base by a merge (S1, S2, #1824)", async () => {
    const made = await later();
    const { repo } = made;
    const target = commit(repo, { y: manyLines(90) });
    const fix = commit(repo, { y: manyLines(140) });
    round(repo, 3, target, ["round-2#1", "round-2#2"], [{ at: "y", verdict: `fixed ${fix}` }]);
    round(repo, 4, head(repo), ["round-3#1"], []);
    closes(repo);
    passes(made);
    merged(repo, "a squash", "feature-2");
    laterPart(repo, "feature-3");
    wholeChain(repo, "z", 5, []);
    passes(made);
    passes(cloned(made, "feature-3", "feature", "feature-2"));

    const takes = await later();
    commit(takes.repo, { z: manyLines(90) });
    git(takes.repo, "checkout", "--quiet", "main");
    write(takes.repo, "base.txt", manyLines(200));
    commitAll(takes.repo, "feat: the base moves");
    git(takes.repo, "checkout", "--quiet", "feature-2");
    merge(takes.repo, "main");
    wholeChain(takes.repo);
    passes(takes);
  });

  it("judges a later part that holds the earlier commits, by a merge commit into the base and by a session's join, as one branch: a fix is held to its finding's places, whatever the base's record says (S4, #1824)", async () => {
    for (const how of ["a merge commit", "a join"] as const) {
      for (const misplaced of [false, true]) {
        const made = await unmerged.copy(cleanups);
        const { repo } = made;
        // A place the fix did not touch, which the base takes with the record.
        if (misplaced) edited(repo, 1, ["location: `x`", "location: `z`"]);
        merged(repo, how === "a join" ? "a squash" : how);
        const squash = head(repo, "main~1");
        laterPart(repo);
        if (how === "a join") {
          git(repo, "merge", "--quiet", "--no-edit", git(repo, "commit-tree", `${squash}^{tree}`, "-p", squash, "-p", "feature", "-m", "chore: join the first part's commits").trim());
        }
        expect(git(repo, "merge-base", "--is-ancestor", "feature", "HEAD")).toBe("");
        wholeChain(repo);
        if (!misplaced) {
          passes(made);
          continue;
        }
        const { exit, rounds, output } = answer(made);
        expect(exit, output).toBe(1);
        expect(rounds, how).toHaveLength(1);
        expect(rounds[0]).toContain(`touches no path its \`location:\` names (\`z\`): it changed \`x\``);
      }
    }
  });

  it("refuses the close whose commit, whose finding's place or whose close's place the later part changed, each in the words for a commit off the branch (S5, #1824)", async () => {
    const made = await later();
    wholeChain(made.repo);
    const [fix = "", records = "", small = ""] = made.fixes;
    const whole = head(made.repo);
    const cases: { edit: [number, ...[string, string][]]; off: [number, number, string][] }[] = [
      // Another commit of the earlier branch, and the same commit written shorter.
      { edit: [1, [`fixed ${fix}`, `fixed ${small}`]], off: [[1, 1, small]] },
      { edit: [1, [`fixed ${fix}`, `fixed ${fix.slice(0, 12)}`]], off: [[1, 1, fix.slice(0, 12)]] },
      { edit: [1, ["location: `x`", "location: `y`"]], off: [[1, 1, fix]] },
      { edit: [1, ["location: `x`", "location: `x`, `y`"]], off: [[1, 1, fix]] },
      { edit: [1, ["answer: Done.", "location: `y`\nanswer: Done."]], off: [[1, 1, fix]] },
      // The two closes of round 2 change places, so each number names another finding.
      { edit: [2, ["### 1. A symptom", "### 9. A symptom"], ["### 2. A symptom", "### 1. A symptom"], ["### 9. A symptom", "### 2. A symptom"]], off: [[2, 2, records], [2, 1, small]] },
    ];
    for (const { edit: [number, ...pairs], off } of cases) {
      git(made.repo, "checkout", "--quiet", "-B", "feature-2", whole);
      edited(made.repo, number, ...pairs);
      refuses(made, ...off);
    }
  });

  it("refuses a close of the later part by a commit it does not hold where the base holds the finding open, deferred, or with the same paths divided otherwise between the finding and its close, and takes one by a commit of its own (S5, #1824)", async () => {
    const bases: { to: (fix: string) => string; closed: (fix: string) => string }[] = [
      { to: () => "", closed: (fix) => `\`\`\`aicd\nverdict: fixed ${fix}\nanswer: Done.\n\`\`\`\n` },
      { to: () => "```aicd\nverdict: deferred #41\nanswer: Done.\n```\n", closed: (fix) => `\`\`\`aicd\nverdict: fixed ${fix}\nanswer: Done.\n\`\`\`\n` },
    ];
    for (const { to, closed } of bases) {
      const made = await unmerged.copy(cleanups);
      const [fix = ""] = made.fixes;
      edited(made.repo, 1, [closed(fix), to(fix)]);
      merged(made.repo, "a squash");
      laterPart(made.repo);
      git(made.repo, "checkout", made.targets[1] ?? "", "--", roundPath(1));
      commitAll(made.repo, "docs: close the finding", "1-x");
      wholeChain(made.repo);
      refuses(made, [1, 1, fix]);
      edited(made.repo, 1, [`fixed ${fix}`, `fixed ${commit(made.repo, { x: manyLines(82) })}`]);
      expect(answer(made).rounds.filter((line) => line.includes(OFF))).toEqual([]);
    }

    const divided = await unmerged.copy(cleanups);
    edited(divided.repo, 1, ["location: `x`", "location: `x`, `y`"]);
    merged(divided.repo, "a squash");
    laterPart(divided.repo);
    edited(divided.repo, 1, ["location: `x`, `y`", "location: `x`"], ["answer: Done.", "location: `y`\nanswer: Done."]);
    wholeChain(divided.repo);
    refuses(divided, [1, 1, divided.fixes[0] ?? ""]);
  });

  it("refuses the closes of a record copied or renamed to another number, and the last round of one that names another commit than the base's (S5, S6, #1824)", async () => {
    const copied = await later();
    const [fix = "", records = "", small = ""] = copied.fixes;
    const [first = "", second = ""] = copied.targets;
    const cut = head(copied.repo);
    commit(copied.repo, { [roundPath(3)]: readFileSync(join(copied.repo, roundPath(1)), "utf8") }, "docs: copy a record");
    expect(refuses(copied, [3, 1, fix]).join("\n")).toContain(`${roundPath(3)}:0  the last round's \`target:\` names \`${first}\`, which HEAD does not descend from`);

    git(copied.repo, "checkout", "--quiet", "-B", "feature-2", cut);
    git(copied.repo, "mv", roundPath(2), roundPath(3));
    commitAll(copied.repo, "docs: rename a record", "1-x");
    expect(refuses(copied, [3, 1, records], [3, 2, small]).join("\n")).toContain(`${roundPath(3)}:0  the last round's \`target:\` names \`${second}\`, which HEAD does not descend from`);

    git(copied.repo, "checkout", "--quiet", "-B", "feature-2", cut);
    edited(copied.repo, 2, [`target: ${second}`, `target: ${first}`]);
    expect(refuses(copied).join("\n")).toContain(`${roundPath(2)}:0  the last round's \`target:\` names \`${first}\`, which HEAD does not descend from`);
  });

  it("refuses each close, and the last round, where the base's tip holds the records and the branch has not taken that commit, and refuses none once the branch merges the base (S6, #1824)", async () => {
    const made = await squashed.copy(cleanups);
    const { repo, targets } = made;
    const [fix = "", records = "", small = ""] = made.fixes;
    git(repo, "checkout", "--quiet", "-b", "feature-2", "main~2");
    git(repo, "checkout", "main", "--", "agentory/threads/1-x", "x");
    commit(repo, { [`${DIRECTORY}/routing.md`]: routing("1-x", "feature-2") }, "docs: the records of the base's tip");
    const rounds = refuses(made, [1, 1, fix], [2, 1, records], [2, 2, small]);
    expect(rounds.join("\n")).toContain(`the last round's \`target:\` names \`${targets[1] ?? ""}\`, which HEAD does not descend from`);

    merge(repo, "main", [], () => write(repo, `${DIRECTORY}/routing.md`, routing("1-x", "feature-2")));
    wholeChain(repo);
    passes(made);
  });

  it("takes no close and no last round of a record the reader refuses at the shared commit, though the later part repairs it (S7, #1824)", async () => {
    for (const number of [1, 2]) {
      const made = await unmerged.copy(cleanups);
      const [fix = "", records = "", small = ""] = made.fixes;
      // A line the close block's grammar does not name, below the closes the case reads.
      edited(made.repo, number, ["## Confirmations", "```aicd\nno-such-key: x\n```\n\n## Confirmations"]);
      merged(made.repo, "a squash");
      laterPart(made.repo);
      edited(made.repo, number, ["```aicd\nno-such-key: x\n```\n\n## Confirmations", "## Confirmations"]);
      const rounds = refuses(made, ...(number === 1 ? ([[1, 1, fix]] as [number, number, string][]) : ([[2, 1, records], [2, 2, small]] as [number, number, string][])));
      expect(rounds.some((line) => line.includes("the last round's `target:` names")), String(number)).toBe(number === 2);
    }
  });

  it("takes no close of a record at which the two commits the branch shares with the base conflict, and takes those of the record beside it, with the last round read from the branch's own commits (S7, #1824)", async () => {
    for (const clash of [true, false]) {
      const made = await squashed.copy(cleanups);
      const { repo } = made;
      // A line outside every block, so git's marks around it leave each block of the record reading whole.
      const titled = (text: string): void => {
        write(repo, roundPath(1), readFileSync(join(repo, roundPath(1)), "utf8").replace("# Review round 1: 1-x", `# Review round 1: 1-x, ${text}`));
        commitAll(repo, `docs: ${text}`);
      };
      git(repo, "checkout", "--quiet", "-b", "side");
      if (clash) titled("as the side says");
      else commit(repo, { "side.txt": "side\n" });
      git(repo, "checkout", "--quiet", "main");
      titled("as main says");
      const mains = readFileSync(join(repo, roundPath(1)), "utf8");
      laterPart(repo);
      git(repo, "branch", "main-before", "main");
      merge(repo, "side", [], () => write(repo, roundPath(1), mains));
      git(repo, "checkout", "--quiet", "main");
      merge(repo, "side", [], () => write(repo, roundPath(1), mains));
      git(repo, "checkout", "--quiet", "feature-2");
      expect(git(repo, "merge-base", "--all", "HEAD", "main").trim().split("\n")).toHaveLength(2);
      closes(repo, ["round-2#2"]);
      if (!clash) {
        passes(made);
        continue;
      }
      // The merge's own resolution of the record is under the work item's directory, so it owes no round.
      expect(refuses(made, [1, 1, made.fixes[0] ?? ""])).toHaveLength(1);
    }
  });

  it("owes a verifying round for a later part with none, and counts its own commits alone (S8, #1824)", async () => {
    const made = await later();
    commit(made.repo, { y: manyLines(40), z: manyLines(30) });
    closes(made.repo, []);
    const { exit, rounds, output } = answer(made);
    expect(exit, output).toBe(1);
    expect(output).not.toContain(OFF);
    const count = "the commits after it change 2 files outside the work item's records and its tests, with 70 lines added and deleted";
    expect(rounds).toEqual([expect.stringContaining(`${ROUND_OWED}; ${count}`), expect.stringContaining(`${ROUND_OWED}; ${count}`)]);
    // The fix of the records alone owes no line, and the clone without its commit says the same.
    expect(rounds.join("\n")).not.toContain("### 1.");
    expect(answer(cloned(made, "feature-2", "feature")).rounds).toEqual(rounds);
  });

  it("owes the inspector's confirmation of the last round's fix, and no round, for a later part small by count and for one of the records alone, and a round where a merge's resolution wrote a path of the work (S9, #1824)", async () => {
    for (const files of [{ y: manyLines(10) }, { [NOTES]: manyLines(200) }] as Record<string, string>[]) {
      const made = await later();
      commit(made.repo, files);
      const built = head(made.repo);
      closes(made.repo, []);
      const { exit, rounds, output } = answer(made);
      expect(exit, output).toBe(1);
      expect(rounds).toEqual([expect.stringContaining("the inspector's confirmation is owed, a `confirms: round-2#2` line")]);
      git(made.repo, "checkout", "--quiet", "-B", "feature-2", built);
      closes(made.repo, ["round-2#2"]);
      passes(made);
    }

    const made = await later();
    git(made.repo, "branch", "-M", "feature", "earlier");
    git(made.repo, "branch", "-m", "feature-2", "feature");
    mergeMain(made.repo, (repo) => write(repo, "base.txt", "base\n"), [], (repo) => write(repo, "x", "x, edited in the merge\n"));
    git(made.repo, "branch", "-m", "feature", "feature-2");
    closes(made.repo, ["round-2#2"]);
    expect(answer(made).rounds.join("\n")).toContain(`changed \`x\`, outside the work item's records; ${ROUND_OWED}`);
  });
});
