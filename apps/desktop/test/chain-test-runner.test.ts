// layer: process
// A work item's chain where its base names the check on GitHub that runs the
// broad gate (`Test runner` of `agentory/config.json`, #1795): the standing
// and the step owed over it (`src/daemon/chain/standing.ts#standingOf`,
// `chain/step.ts#stepOwed`), the inspection a branch's head holds
// (`src/daemon/inspection-state.ts`), what the branch changed of the check
// (`src/daemon/test-runner-changes.ts`), and the chain command of a pane from
// its start to a cleared inspection with no run of the broad gate. Each case
// commits the key on `main` of a copy of the file's world, and starts no
// daemon and no agent. The daemon's own chain under a name stands in
// `chain-gate.test.ts`, and the key's reader in `test-runner.test.ts`.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { type ChainBase, standingOf } from "../src/daemon/chain/standing";
import { stepOwed } from "../src/daemon/chain/step";
import { NOTE_RULE_LEAD } from "../src/daemon/chain/prompts";
import { type RunnerChanges, runnerChanges } from "../src/daemon/test-runner-changes";
import { sharedState } from "../src/daemon/shared-state";
import { refusedAt, routeAt, workItemInspection } from "../src/daemon/inspection-state";
import { inspectionStage } from "../src/daemon/stage-records";
import { TEST_RUNNER_KEY } from "../src/daemon/test-runner";
import type { Workflow } from "../src/daemon/workflow";
import { clean, commitGateRun, commitInspection, commitVerdict, gateRecord, givenInspection, givenRound, runSection } from "./chain-roles";
import { BRANCH, MODULE_M, commandOn, commandWorld, moduleOnMain } from "./chain-command-run";
import { DIRECTORY as COMMAND_DIRECTORY, cleanups, read as textOf } from "./chain-command-cases";
import { DIRECTORY, NAME, commitAll, head, write } from "./chain-work-item";
import { dated } from "./dated-commits";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { world } from "./worlds";

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A repository on `BRANCH`, one commit after `main`, whose broad gate is `true`, built once for the file. */
const builtWork = world(() => commandWorld());
const CONFIG = "agentory/config.json";
const GATE = `${DIRECTORY}/trail/gate.md`;

/** Writes `value` under `Test runner` of the worktree's `config.json`, or takes the key out where it is undefined, and commits it on the branch checked out. */
function setRunner(repo: string, value: unknown): string {
  const file = join(repo, CONFIG);
  writeFileSync(file, `${JSON.stringify({ ...(JSON.parse(readFileSync(file, "utf8")) as object), [TEST_RUNNER_KEY]: value }, null, 2)}\n`);
  return commitAll(repo, `chore: set the test runner to ${JSON.stringify(value) ?? "none"}`);
}

/** Commits on `main` what `change` does to the worktree, and gives the branch back. */
function onMain(repo: string, change: () => void): void {
  git(repo, "checkout", "--quiet", "main");
  change();
  git(repo, "checkout", "--quiet", BRANCH);
}

const mergeMain = (repo: string): void => {
  git(repo, "merge", "--quiet", "--no-edit", "main");
};

/** The standing at the head of the repository, as the order reads it against `main`. */
const read = (repo: string) => standingOf(repo, join(repo, DIRECTORY), head(repo), "main", "worktree");

/** A copy of the world whose branch holds the routing and a clean round 1, with no run of the broad gate, and whose `main` holds `value` under the key. Gives the commit of round 1's record. */
async function settled(value: unknown) {
  const { repo, main } = await builtWork.copy(cleanups);
  if (value !== undefined) onMain(repo, () => setRunner(repo, value));
  const round = commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main, inspection: false });
  // The helper commits a run of the broad gate after the round, which these cases begin without.
  git(repo, "reset", "--quiet", "--hard", round);
  return { repo, main, round };
}

describe("the order where the base names the check that runs the suite (#1795)", () => {
  it("owes the inspection with no run of the broad gate, on the newest commit only the closing records follow, and is cleared once the verdict stands; a base that names no check, or holds `local`, owes the gate at the same head (acceptance row 24)", async () => {
    const { repo, round } = await settled("suite");
    expect(await read(repo)).toMatchObject({ testRunner: "suite", testRunnerUnread: null, gateCommit: null, inspected: round });
    expect(stepOwed(await read(repo))).toEqual({ is: "inspection", round: 1, commit: round, run: 1, owed: [] });
    write(repo, `${DIRECTORY}/trail/refusals.md`, "# Refusals\n");
    commitAll(repo, "chore: record the refusals");
    expect(stepOwed(await read(repo))).toMatchObject({ is: "inspection", commit: round });
    commitVerdict(repo, { workItem: NAME, at: round });
    expect(stepOwed(await read(repo))).toEqual({ is: "cleared", round: 1, at: round });

    for (const value of [undefined, "local"]) {
      const none = await settled(value);
      expect(await read(none.repo), String(value)).toMatchObject({ testRunner: null, testRunnerUnread: null, inspected: null });
      expect(stepOwed(await read(none.repo)), String(value)).toEqual({ is: "gate", round: 1, head: none.round, check: "broad gate" });
      // With no name the inspection is owed on the gate's commit, a path that a later commit changed and another took back among what follows it.
      commitGateRun(none.repo, { workItem: NAME, base: none.main });
      write(none.repo, `${DIRECTORY}/notes.md`, "A note\n");
      commitAll(none.repo, "docs: a note");
      git(none.repo, "revert", "--no-edit", "HEAD");
      expect(await read(none.repo), String(value)).toMatchObject({ gateCommit: none.round, inspected: none.round });
    }
  });

  it("owes the broad gate where the branch alone names a check, and none where the branch takes away the name its base holds, so no branch takes its own run away (acceptance row 4)", async () => {
    const own = await settled(undefined);
    const named = setRunner(own.repo, "mine");
    // The change of the config is outside the records, so a round reads it first.
    expect(await read(own.repo)).toMatchObject({ testRunner: null, testRunnerUnread: null });
    expect(stepOwed({ ...(await read(own.repo)), changed: [] })).toEqual({ is: "gate", round: 1, head: named, check: "broad gate" });
    const taken = await settled("suite");
    mergeMain(taken.repo);
    setRunner(taken.repo, "local");
    expect(await read(taken.repo)).toMatchObject({ testRunner: "suite" });
  });

  it("owes the broad gate where the base's value does not read or git gives no commit for the base, and says why (acceptance row 3)", async () => {
    const { repo, round } = await settled(" suite");
    const unread = await read(repo);
    expect(unread).toMatchObject({ testRunner: null, testRunnerUnread: "At the work item's base, `Test runner` of `agentory/config.json` holds \" suite\", which has a blank at an end, and its value is `local` or the name of one check, as GitHub lists it on a pull request" });
    expect(stepOwed(unread)).toEqual({ is: "gate", round: 1, head: round, check: "broad gate" });
    // The base round 1 records is read before the stored ones, of which the commit before the key names no check.
    const recorded = await settled("suite");
    expect(await standingOf(recorded.repo, join(recorded.repo, DIRECTORY), recorded.round, "main", "worktree", [recorded.main])).toMatchObject({ testRunner: "suite" });
    // Round 1 names `main`, which is gone, and the work item stores no other base.
    const gone = await settled("suite");
    git(gone.repo, "branch", "-m", "main", "trunk");
    const unreadable = await standingOf(gone.repo, join(gone.repo, DIRECTORY), gone.round, gone.round, "worktree");
    expect(unreadable.testRunner).toBeNull();
    expect(unreadable.testRunnerUnread).toMatch(/^Owlery could not read `Test runner` of `agentory\/config\.json` at the work item's base, .*: git gives no commit for main$/u);
    // A stored base is read where round 1's names no commit.
    expect(await standingOf(gone.repo, join(gone.repo, DIRECTORY), gone.round, gone.round, "worktree", ["trunk", null])).toMatchObject({ testRunner: "suite", testRunnerUnread: null });
  });

  it("keeps a cleared inspection across a merge of the base git made, with nothing owed for the broad gate, and owes the round where the branch's own later commit changed a source file (acceptance row 26)", async () => {
    const { repo, round } = await settled("suite");
    commitVerdict(repo, { workItem: NAME, at: round });
    onMain(repo, () => {
      write(repo, "other.txt", "Another file\n");
      commitAll(repo, "feat: another file");
    });
    mergeMain(repo);
    // The merge is the newest commit that brought a path, and the inspection of the commit before it holds.
    expect((await read(repo)).inspected).toBe(head(repo));
    expect(stepOwed(await read(repo))).toEqual({ is: "cleared", round: 1, at: round });
    const item = { worktree: repo, branch: BRANCH, baseBranch: "main", baseCommit: null };
    expect(await workItemInspection(item, head(repo))).toEqual({ state: "cleared", commit: round, why: null });
    write(repo, "feature.txt", "Another greeting\n");
    commitAll(repo, "feat: greet again");
    expect(stepOwed(await read(repo))).toMatchObject({ is: "round", round: 2 });
    expect(await workItemInspection(item, head(repo))).toMatchObject({ state: "lapsed", commit: round });
  });

  it("owes the broad gate again at a head cleared with no run once the base stops naming a check or its value stops reading, and the inspection the head holds says so (acceptance row 27)", async () => {
    for (const value of [undefined, ""]) {
      const { repo, round } = await settled("suite");
      commitVerdict(repo, { workItem: NAME, at: round });
      onMain(repo, () => setRunner(repo, value));
      expect(stepOwed(await read(repo)), String(value)).toEqual({ is: "gate", round: 1, head: head(repo), check: "broad gate" });
      expect(await workItemInspection({ worktree: repo, branch: BRANCH, baseBranch: "main", baseCommit: null }, head(repo)), String(value)).toEqual({ state: "lapsed", commit: round, why: `The broad gate is owed after the cleared commit \`${round.slice(0, 7)}\`.` });
      // The run at the head clears the way again, on the commit already inspected.
      commitGateRun(repo, { workItem: NAME, base: git(repo, "merge-base", "main", BRANCH).trim() });
      expect(stepOwed(await read(repo)), String(value)).toEqual({ is: "cleared", round: 1, at: round });
    }
    // With no run in the record and no name at the base, a path the branch changed since still gives the reason.
    const { repo, round } = await settled("suite");
    commitVerdict(repo, { workItem: NAME, at: round });
    onMain(repo, () => setRunner(repo, undefined));
    write(repo, "feature.txt", "Another greeting\n");
    commitAll(repo, "feat: greet again");
    expect(await workItemInspection({ worktree: repo, branch: BRANCH, baseBranch: "main", baseCommit: null }, head(repo))).toEqual({ state: "lapsed", commit: round, why: `\`feature.txt\` changed after the cleared commit \`${round.slice(0, 7)}\`.` });
  });

  /** A copy of the world whose branch changes `path`, cleared with a run of the broad gate against a `main` that holds `value` under the key. Gives the cleared commit. */
  async function clearedWith(path: string, value?: string) {
    const { repo, main } = await builtWork.copy(cleanups);
    if (value !== undefined) onMain(repo, () => setRunner(repo, value));
    if (value !== undefined) mergeMain(repo);
    write(repo, path, "name: check\n");
    commitAll(repo, "ci: change the check");
    const at = commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main });
    return { repo, at };
  }
  const WORKFLOW = ".github/workflows/check.yml";
  const inspectionOf = (repo: string) => workItemInspection({ worktree: repo, branch: BRANCH, baseBranch: "main", baseCommit: null }, head(repo));

  it("owes the inspection again, once, where a merge of the base brings the name of a check, or another name, to a cleared branch that changes a workflow or an action, and says why; a name the branch has not merged owes nothing (acceptance row 27a)", async () => {
    for (const [value, path] of [[undefined, WORKFLOW], ["", WORKFLOW], ["earlier", ".github/actions/run/action.yml"]] as const) {
      const { repo, at } = await clearedWith(path, value);
      expect(stepOwed(await read(repo)), String(value)).toEqual({ is: "cleared", round: 1, at });
      onMain(repo, () => setRunner(repo, "suite"));
      // The head stands on the base the inspection was made on, and no inspection of this head could change that.
      expect(stepOwed(await read(repo)), String(value)).toEqual({ is: "cleared", round: 1, at });
      expect(await inspectionOf(repo), String(value)).toEqual({ state: "cleared", commit: at, why: null });
      mergeMain(repo);
      const merged = head(repo);
      expect(stepOwed(await read(repo)), String(value)).toEqual({ is: "inspection", round: 1, commit: merged, run: 2, owed: [] });
      expect(await inspectionOf(repo), String(value)).toEqual({ state: "lapsed", commit: at, why: `A merge of the base after the cleared commit \`${at.slice(0, 7)}\` brought \`suite\` as the check that runs the suite, and the branch changes \`${path}\`, which that check may run from.` });
      // The inspection of the merged head settles it, and a later merge under the same name owes none.
      commitVerdict(repo, { workItem: NAME, at: merged });
      expect(stepOwed(await read(repo)), String(value)).toEqual({ is: "cleared", round: 1, at: merged });
      onMain(repo, () => {
        write(repo, "other.txt", "Another file\n");
        commitAll(repo, "feat: another file");
      });
      mergeMain(repo);
      expect(stepOwed(await read(repo)), String(value)).toEqual({ is: "cleared", round: 1, at: merged });
      expect(await inspectionOf(repo), String(value)).toEqual({ state: "cleared", commit: merged, why: null });
    }
  });

  /** Commits on `branch` what `change` does, dated so the one of two commits that is `newer` is the later one, and gives `BRANCH` back. */
  function datedOn(repo: string, branch: string, newer: boolean, change: () => void): void {
    dated(newer ? "2040-01-02T00:00:00Z" : "2040-01-01T00:00:00Z", () => {
      git(repo, "checkout", "--quiet", branch);
      change();
      git(repo, "checkout", "--quiet", BRANCH);
    });
  }

  /**
   * A copy of the world whose branch holds a commit that the branch `other` holds
   * too, and changes a workflow, while `main` holds a commit of its own that
   * names the check `suite`; the branch merged `main` before its inspection where
   * `held`, and after it otherwise. Then `main` takes `other`, so the branch and
   * `main` share two commits. `common` writes the common commit, and `base` more of
   * the base's own. `first` says which of the two git names first by its id, either
   * where it is not given. Gives the cleared commit.
   */
  async function sharing(given: { held: boolean; newer: "common" | "base"; common?: (repo: string) => void; base?: (repo: string) => void; first?: "common" | "base" }) {
    const { repo, main } = await builtWork.copy(cleanups);
    datedOn(repo, BRANCH, given.newer === "common", () => {
      (given.common ?? ((at) => write(at, "common.txt", "A commit two branches hold\n")))(repo);
      commitAll(repo, "feat: the common commit");
    });
    git(repo, "branch", "other");
    datedOn(repo, "main", given.newer === "base", () => {
      given.base?.(repo);
      setRunner(repo, "suite");
      const common = git(repo, "rev-parse", "other").trim();
      for (let tries = 1; given.first !== undefined && (head(repo) < common) !== (given.first === "base"); tries += 1) git(repo, "commit", "--quiet", "--amend", "-m", `chore: name the check, try ${String(tries)}`);
    });
    write(repo, WORKFLOW, "name: check\n");
    commitAll(repo, "ci: change the check");
    const taken = (): void => void git(repo, "merge", "--quiet", "--no-edit", "-X", "theirs", "main");
    if (given.held) taken();
    const at = commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main });
    if (!given.held) taken();
    onMain(repo, () => git(repo, "merge", "--quiet", "--no-ff", "--no-edit", "-X", "ours", "other"));
    expect(git(repo, "merge-base", "--all", "HEAD", "main").trim().split("\n")).toHaveLength(2);
    return { repo, at };
  }

  /** The name of the check that lapsed the inspection at the head, or null where none did. */
  const broughtTo = async (repo: string): Promise<string | null> => ((await read(repo)).sinceCleared ?? []).flatMap((lapse) => (lapse.on === "runner" ? [`${lapse.check} at ${lapse.path}`] : []))[0] ?? null;

  it("lapses the inspection by the name a merge brought after it where the branch and its base share two commits, and by none the inspected commit already held, whichever of the two is the newer (S3, L7)", async () => {
    for (const newer of ["common", "base"] as const) {
      const after = await sharing({ held: false, newer });
      expect(await broughtTo(after.repo), newer).toBe(`suite at ${WORKFLOW}`);
      const before = await sharing({ held: true, newer });
      expect(await broughtTo(before.repo), newer).toBeNull();
      mergeMain(before.repo);
      expect(await broughtTo(before.repo), newer).toBeNull();
      // What the branch changed of the check is its own workflow alone, and the name is the base's.
      expect(await runnerChanges(before.repo, CONFIG, before.at, "main"), newer).toEqual({ key: null, workflows: [WORKFLOW] });
    }
  });

  /** Writes into the config a key at the line the base's commit writes the name at. */
  const clash = (repo: string): void => writeFileSync(join(repo, CONFIG), `${JSON.stringify({ ...(JSON.parse(readFileSync(join(repo, CONFIG), "utf8")) as object), Other: "suite" }, null, 2)}\n`);

  it("names the key's change against either of the two shared commits where they conflict at the config, whichever git names first (L7)", async () => {
    for (const first of ["common", "base"] as const) {
      // The branch holds the base's side, so the key differs from the common commit alone.
      const { repo } = await sharing({ held: true, newer: "common", common: clash, first });
      expect(await runnerChanges(repo, CONFIG, "HEAD", "main"), first).toEqual({ key: { before: null, after: JSON.stringify("suite") }, workflows: [WORKFLOW] });
    }
  });

  it("names a workflow file the two shared commits add with two contents where the branch holds the side git's merge of them wrote whole, whichever git names first (L7)", async () => {
    const LINT = ".github/workflows/lint.yml";
    const sides = { common: "\0the common commit's\n", base: "\0the base's\n" };
    for (const first of ["common", "base"] as const) {
      const { repo } = await sharing({ held: true, newer: "common", common: (at) => write(at, LINT, sides.common), base: (at) => write(at, LINT, sides.base), first });
      write(repo, LINT, sides[first]);
      git(repo, "add", "--", LINT);
      git(repo, "commit", "--quiet", "--allow-empty", "-m", "ci: hold one side of the lint");
      const { state, conflicts } = await sharedState(repo, "HEAD", "main");
      expect([git(repo, "show", `${state ?? ""}:${LINT}`), conflicts], first).toEqual([sides[first], [LINT]]);
      expect(await runnerChanges(repo, CONFIG, "HEAD", "main"), first).toEqual({ key: null, workflows: [WORKFLOW, LINT] });
    }
  });

  it("lapses it by that name too where the two shared commits conflict at the config, and where git cannot merge them, and holds again once that head is inspected (L7, N2)", async () => {
    const conflicting = await sharing({ held: false, newer: "common", common: clash });
    expect(await broughtTo(conflicting.repo)).toBe(`suite at ${WORKFLOW}`);
    commitVerdict(conflicting.repo, { workItem: NAME });
    expect(await broughtTo(conflicting.repo)).toBeNull();
    const { repo } = await sharing({ held: false, newer: "common" });
    const bin = join(repo, "..", "older-git");
    mkdirSync(bin);
    const real = execFileSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
    standIn(join(bin, "git"), [`for a in "$@"; do [ "$a" = "--write-tree" ] && exit 129; done`, `exec '${real}' "$@"`].join("\n"));
    const path = process.env.PATH;
    process.env.PATH = `${bin}:${path ?? ""}`;
    try {
      expect(await broughtTo(repo)).toBe(`suite at ${WORKFLOW}`);
      commitVerdict(repo, { workItem: NAME });
      expect(await broughtTo(repo)).toBeNull();
    } finally {
      if (path === undefined) delete process.env.PATH;
      else process.env.PATH = path;
    }
  });

  /** Merges `main` and a branch beside it into the branch in one commit of three parents, whose resolution no reader reads. */
  function mergeOfThree(repo: string): void {
    const empty = (says: string): string => git(repo, "commit", "--quiet", "--allow-empty", "-m", says);
    git(repo, "checkout", "--quiet", "-b", "beside");
    empty("chore: nothing beside the branch");
    git(repo, "checkout", "--quiet", BRANCH);
    empty("chore: nothing on the branch");
    git(repo, "merge", "--quiet", "--no-edit", "main", "beside");
  }

  it("is cleared at the next read once an inspection clears the commit the step names, whatever the merges after the earlier inspection brought, a run that withheld between them too, and under a name or none (acceptance row 27a)", async () => {
    const withFile = (path: string) => (repo: string): void => {
      onMain(repo, () => {
        write(repo, path, "From the base\n");
        commitAll(repo, "feat: a file of the base");
      });
      mergeMain(repo);
    };
    const twice = (path: string) => (repo: string): void => {
      mergeMain(repo);
      withFile(path)(repo);
    };
    const leftOut = (repo: string): void => {
      onMain(repo, () => {
        write(repo, "feature.txt", "From the base\n");
        commitAll(repo, "feat: the base's greeting");
      });
      git(repo, "merge", "--quiet", "--no-edit", "-s", "ours", "main");
    };
    const alone = { route: { route: "inspection", destination: "stop", answered: "2026-12-04" } } as const;
    // The branch holds the key already, so the merge that brings the name changes no path of the branch's tree.
    for (const { brings, merge, route = {}, value = "suite" } of [
      { brings: "no path", merge: mergeMain },
      { brings: "no path, where the route takes no review round", merge: mergeMain, route: alone },
      { brings: "a closing record", merge: withFile(`${DIRECTORY}/trail/refusals.md`) },
      { brings: "a path of the work item's directory", merge: withFile(`${DIRECTORY}/notes.md`) },
      { brings: "no path, and a closing record in a second merge", merge: twice(`${DIRECTORY}/trail/refusals.md`) },
      { brings: "no path, and a file in a second merge", merge: twice("other.txt") },
      { brings: "no path, in a merge whose resolution cannot be read", merge: mergeOfThree, route: alone },
      { brings: "no path, in such a merge under no name", merge: mergeOfThree, route: alone, value: "local" },
      { brings: "a file its resolution left out", merge: leftOut, route: alone },
    ]) {
      const { repo, main } = await builtWork.copy(cleanups);
      write(repo, WORKFLOW, "name: check\n");
      setRunner(repo, value);
      commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main, ...route });
      onMain(repo, () => setRunner(repo, value));
      merge(repo);
      const merged = head(repo);
      expect(stepOwed(await read(repo)), brings).toMatchObject({ is: "inspection", commit: merged, run: 2 });
      // A run that withholds, which leaves no cleared commit to read, changes neither the commit nor what a cleared one settles.
      commitVerdict(repo, { workItem: NAME, at: merged, verdict: "withheld reason: the changelog is missing" });
      expect(stepOwed(await read(repo)), brings).toMatchObject({ is: "inspection", commit: merged, run: 3 });
      commitVerdict(repo, { workItem: NAME, at: merged });
      expect(stepOwed(await read(repo)), brings).toMatchObject({ is: "cleared", at: merged });
      expect(await inspectionOf(repo), brings).toEqual({ state: "cleared", commit: merged, why: null });
    }
  });

  it("hands the inspection after a merge that brought the name and no path the merge as its target, on a new session and a resumed one, with the earlier run's records alone changed since and the workflow the branch changed (acceptance row 27a)", async () => {
    const { repo, main } = await builtWork.copy(cleanups);
    write(repo, WORKFLOW, "name: check\n");
    setRunner(repo, "suite");
    const at = commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main });
    onMain(repo, () => setRunner(repo, "suite"));
    mergeMain(repo);
    const standing = await read(repo);
    const step = stepOwed(standing);
    if (step.is !== "inspection") throw new Error(`the records owe ${step.is}`);
    const base: ChainBase = { named: "main", commit: git(repo, "rev-parse", "main").trim(), reads: "main", branch: "main" };
    const { prompt, target, mayResume } = await inspectionStage({ worktree: repo, branch: BRANCH, directory: join(repo, DIRECTORY) }, standing, step, base);
    expect(target).toBe(`${head(repo)} against main@${git(repo, "rev-parse", "main").trim()}`);
    // The merge brought nothing, so the records of the earlier run alone changed since its commit.
    expect(prompt.shown).toContain(`The branch changed these paths since the commit run 1 cleared:\n- \`${DIRECTORY}/inspection.md\`\n- \`${DIRECTORY}/trail/gate.md\`\n`);
    expect(prompt.shown.match(/^- `[^`]+`$/gmu)).toHaveLength(3);
    expect(mayResume).not.toBeNull();
    for (const { shown } of [prompt, mayResume!.prompt]) {
      expect(shown).toContain(target);
      expect(shown).toMatch(/they may hold the steps of the check `suite`,[^\n]*\n- `\.github\/workflows\/check\.yml`\n/u);
      expect(shown).not.toContain(`${at} against main`);
    }
  });

  it("keeps the inspection where a merge brings the name and the branch changes no workflow and no action of its own, and owes the broad gate and no inspection where a merge takes the name away or the base's tip names none any more (acceptance rows 26, 27 and 27a)", async () => {
    const other = await clearedWith(".github/dependabot.yml");
    onMain(other.repo, () => {
      write(other.repo, WORKFLOW, "name: the base's\n");
      setRunner(other.repo, "suite");
    });
    mergeMain(other.repo);
    expect(stepOwed(await read(other.repo))).toEqual({ is: "cleared", round: 1, at: other.at });
    expect(await inspectionOf(other.repo)).toEqual({ state: "cleared", commit: other.at, why: null });

    // A merge that brought no name owes nothing for one the base's tip came to hold after it.
    const early = await clearedWith(WORKFLOW);
    onMain(early.repo, () => {
      write(early.repo, "other.txt", "Another file\n");
      commitAll(early.repo, "feat: another file");
    });
    mergeMain(early.repo);
    onMain(early.repo, () => setRunner(early.repo, "suite"));
    expect(await read(early.repo)).toMatchObject({ testRunner: "suite", sinceCleared: expect.not.arrayContaining([expect.objectContaining({ on: "runner" })]) });
    expect(stepOwed(await read(early.repo))).toEqual({ is: "cleared", round: 1, at: early.at });

    const taken = await clearedWith(WORKFLOW, "suite");
    onMain(taken.repo, () => setRunner(taken.repo, undefined));
    mergeMain(taken.repo);
    expect(stepOwed(await read(taken.repo))).toEqual({ is: "gate", round: 1, head: head(taken.repo), check: "broad gate" });
    commitGateRun(taken.repo, { workItem: NAME, base: git(taken.repo, "rev-parse", "main").trim() });
    expect(stepOwed(await read(taken.repo))).toEqual({ is: "cleared", round: 1, at: taken.at });

    // Once the base's tip names none, the run on the machine answers for the merged head, whatever name the merge brought.
    const back = await clearedWith(WORKFLOW);
    onMain(back.repo, () => setRunner(back.repo, "suite"));
    mergeMain(back.repo);
    onMain(back.repo, () => setRunner(back.repo, undefined));
    expect(stepOwed(await read(back.repo))).toEqual({ is: "gate", round: 1, head: head(back.repo), check: "broad gate" });
    commitGateRun(back.repo, { workItem: NAME, base: git(back.repo, "rev-parse", "main").trim() });
    expect(stepOwed(await read(back.repo))).toEqual({ is: "cleared", round: 1, at: back.at });
  });

  it("reads no run of the broad gate that the record holds, one that failed in files failing at the base too among them, which stops the chain once the base names no check", async () => {
    const { repo, main, round } = await settled("suite");
    write(repo, GATE, gateRecord(NAME, [[round, main]]).replace("\n```\n", "\non-base: `a/x.test.ts`\n```\n"));
    commitAll(repo, "chore: record the plugin's gate run");
    expect(stepOwed(await read(repo))).toMatchObject({ is: "inspection", commit: round });
    onMain(repo, () => setRunner(repo, undefined));
    await expect(read(repo)).rejects.toThrow("the broad gate's newest run");
  });

  it("reads the key at the bases the work item stores where the route takes no review round, so no round record names one", async () => {
    const { repo, main } = await builtWork.copy(cleanups);
    onMain(repo, () => setRunner(repo, "suite"));
    const at = commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main, inspection: false, route: { route: "inspection", destination: "pull-request", answered: "2026-12-04" } });
    git(repo, "reset", "--quiet", "--hard", `${at}~1`);
    const routed = head(repo);
    commitVerdict(repo, { workItem: NAME, at: routed });
    const inspected = (baseBranch: string | null) => workItemInspection({ worktree: repo, branch: BRANCH, baseBranch, baseCommit: main }, head(repo));
    expect(await inspected("main")).toEqual({ state: "cleared", commit: routed, why: null });
    // The commit the work starts from names no check, so a work item that stores it alone owes the run.
    expect(await inspected(null)).toMatchObject({ state: "lapsed", why: `The broad gate is owed after the cleared commit \`${routed.slice(0, 7)}\`.` });
  });

  it("reads the key at the stored bases in what the readers refuse of a head and in the head a direct route reads as reviewed, where no round record names a base", async () => {
    const { repo, main } = await builtWork.copy(cleanups);
    onMain(repo, () => setRunner(repo, "suite"));
    const at = commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main, inspection: false, route: { route: "inspection", destination: "stop", answered: "2026-12-04" } });
    git(repo, "reset", "--quiet", "--hard", `${at}~1`);
    write(repo, GATE, gateRecord(NAME, [[head(repo), main]]).replace("\n```\n", "\non-base: `a/x.test.ts`\n```\n"));
    commitAll(repo, "chore: record the plugin's gate run");
    // The chain reads no run of the gate under the name `main` holds, and the commit the work starts from names no check.
    const item = (baseBranch: string | null) => ({ worktree: repo, branch: BRANCH, baseBranch, baseCommit: main });
    expect(await refusedAt(item("main"), head(repo))).toBeNull();
    expect(await refusedAt(item(null), head(repo))).toContain("the broad gate's newest run");
    const routing = `${DIRECTORY}/routing.md`;
    write(repo, routing, readFileSync(join(repo, routing), "utf8").replace("| Inspection | the inspector |", "| Inspection | none |"));
    commitAll(repo, "chore: judge the route direct");
    const reviewed = async (baseBranch: string | null) => (await routeAt(item(baseBranch), head(repo), () => Promise.resolve({ skeleton: "rounds-then-inspection" } as Workflow))).reviewed;
    expect([await reviewed("main"), await reviewed(null)]).toEqual([head(repo), null]);
  });
});

describe("what a branch changed of the check that runs the suite (#1795)", () => {
  it("gives the key with both values and each path under GitHub's folders of workflows and actions since the commit last shared with the base, a removed and a moved file among them, and nothing the base changed itself (acceptance rows 32 and 36)", async () => {
    const { repo } = await builtWork.copy(cleanups);
    const changes = (): Promise<RunnerChanges> => runnerChanges(repo, CONFIG, head(repo), "main");
    onMain(repo, () => {
      setRunner(repo, "suite");
      for (const file of ["check.yml", "gone.yml", "moved.yml"]) write(repo, `.github/workflows/${file}`, `name: ${file}\n`);
      commitAll(repo, "ci: the workflows");
    });
    // The base's own later commits are no change of the branch, before a merge of them and after it.
    expect(await changes()).toEqual({ key: null, workflows: [] });
    mergeMain(repo);
    expect(await changes()).toEqual({ key: null, workflows: [] });
    write(repo, ".github/dependabot.yml", "version: 2\n");
    write(repo, "src/.github/workflows/check.yml", "name: elsewhere\n");
    commitAll(repo, "chore: files GitHub runs no workflow from");
    expect(await changes()).toEqual({ key: null, workflows: [] });
    git(repo, "rm", "--quiet", ".github/workflows/gone.yml");
    git(repo, "mv", ".github/workflows/moved.yml", ".github/moved.yml");
    write(repo, ".github/workflows/check.yml", "name: weaker\n");
    write(repo, ".github/actions/run/action.yml", "name: run\n");
    commitAll(repo, "ci: change what the check runs");
    setRunner(repo, "other");
    expect(await changes()).toEqual({ key: { before: '"suite"', after: '"other"' }, workflows: [".github/actions/run/action.yml", ".github/workflows/check.yml", ".github/workflows/gone.yml", ".github/workflows/moved.yml"] });
    setRunner(repo, undefined);
    expect((await changes()).key).toEqual({ before: '"suite"', after: null });
  });
});

describe("the chain command where the base names the check that runs the suite (#1795)", () => {
  /** Runs the command from its start to a clean round 1's record. */
  async function toSettled(on: Awaited<ReturnType<typeof commandOn>>): Promise<void> {
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(textOf(round.prompt))))]);
  }

  it("reads the key at the pane's base where the route takes no review round, so no round record names one: it owes the inspection under a name and the broad gate under none (acceptance row 29)", async () => {
    for (const value of ["suite", undefined]) {
      const on = await commandOn(cleanups, { world: builtWork, env: { OWLERY_ROUTE: '{"route":"inspection","destination":"stop","answered":"2026-11-29"}' } });
      if (value !== undefined) onMain(on.repo, () => setRunner(on.repo, value));
      await on.said(["start"]);
      expect(await on.said(["owed"]), String(value)).toMatchObject(value === undefined ? { step: "gate", round: 0 } : { step: "inspection", round: 0, commit: head(on.repo) });
    }
  });

  it("prints the inspection as the step owed once the rounds settle, refuses `gate`, hands a prompt that names the check and the branch's changes of it, and records the verdict, with no gate record written; a base that names no check owes the gate at that point (acceptance row 29, and rows 31, 32 and 36)", async () => {
    const on = await commandOn(cleanups, { world: builtWork });
    onMain(on.repo, () => setRunner(on.repo, "suite"));
    mergeMain(on.repo);
    write(on.repo, ".github/workflows/check.yml", "name: check\n");
    commitAll(on.repo, "ci: a workflow");
    setRunner(on.repo, "other");
    await toSettled(on);
    const settledAt = head(on.repo);
    const owed = await on.said(["owed"]);
    expect(owed).toMatchObject({ step: "inspection", round: 1, commit: settledAt });
    expect((await on.run(["gate"])).code).toBe(1);
    const prompt = textOf(owed.prompt);
    expect(prompt).toContain("\n- The broad gate: the work item's base names the check `suite` in `Test runner` of `agentory/config.json` as the one that runs the `Broad gate` command,");
    expect(prompt).not.toContain("The broad gate's record:");
    expect(prompt).toContain('\nThe branch changed `Test runner` of `agentory/config.json` since the commit it last shared with its base: `"suite"` at that commit, `"other"` at your target.');
    expect(prompt).toContain("\n- `.github/workflows/check.yml`\n");
    await on.said(["inspect", on.answer("inspection-1.md", runSection(givenInspection(prompt))), "--inspected-by", "agent-inspector", "--model", "owl-large"]);
    expect(await on.said(["owed"])).toMatchObject({ step: "cleared" });
    expect(existsSync(join(on.repo, COMMAND_DIRECTORY, "trail/gate.md"))).toBe(false);

    const none = await commandOn(cleanups, { world: builtWork });
    await toSettled(none);
    expect(await none.said(["owed"])).toEqual({ step: "gate", round: 1, head: head(none.repo), check: "broad gate" });
  });

  it("prints the inspection again, once, where the pane's branch, cleared with a run of the broad gate, changes a workflow and merges a base that came to name the check, and hands a prompt that names the check and that workflow (acceptance row 27a)", async () => {
    const on = await commandOn(cleanups, { world: builtWork });
    write(on.repo, ".github/workflows/check.yml", "name: check\n");
    commitAll(on.repo, "ci: a workflow");
    await toSettled(on);
    await on.said(["gate"]);
    const inspect = async (run: number, prompt: string | undefined) => on.said(["inspect", on.answer(`inspection-${String(run)}.md`, runSection(givenInspection(textOf(prompt)))), "--inspected-by", `agent-${String(run)}`, "--model", "owl-large"]);
    const first = await on.said(["owed"]);
    expect(textOf(first.prompt)).not.toContain("may hold the steps of the check");
    await inspect(1, first.prompt);
    expect(await on.said(["owed"])).toMatchObject({ step: "cleared" });
    onMain(on.repo, () => setRunner(on.repo, "suite"));
    expect(await on.said(["owed"])).toMatchObject({ step: "cleared" });
    mergeMain(on.repo);
    const second = await on.said(["owed"]);
    expect(second).toMatchObject({ step: "inspection", run: 2, commit: head(on.repo) });
    expect(textOf(second.prompt)).toContain("\n- The broad gate: the work item's base names the check `suite` in `Test runner`");
    expect(textOf(second.prompt)).toMatch(/they may hold the steps of the check `suite`,[^\n]*\n- `\.github\/workflows\/check\.yml`\n/u);
    await inspect(2, second.prompt);
    expect(await on.said(["owed"])).toMatchObject({ step: "cleared" });
  });

  it("runs the module's other check and no broad gate, the inspection waits for it, and a note an earlier run of the broad gate left in the record is named to no inspector (acceptance row 25)", async () => {
    const on = await commandOn(cleanups, { world: builtWork });
    moduleOnMain(on, { "Heavy commands": { lint: "true" }, [TEST_RUNNER_KEY]: "suite" }, { ...MODULE_M, checks: [...MODULE_M.checks, { name: "lint", command: { config: "lint" } }] });
    await toSettled(on);
    const settledAt = head(on.repo);
    write(on.repo, `${COMMAND_DIRECTORY}/trail/gate.md`, gateRecord("1795388700-greet", [[settledAt, on.main]]).replace("\n```aicd\n", "\nOne file failed once and passed alone.\n\n```aicd\n"));
    const noted = commitAll(on.repo, "chore: record a run of the broad gate with a note");
    expect(await on.said(["owed"])).toEqual({ step: "gate", round: 1, head: noted, check: "lint" });
    expect(await on.said(["gate"])).toMatchObject({ check: "lint" });
    const owed = await on.said(["owed"]);
    expect(owed).toMatchObject({ step: "inspection", commit: settledAt });
    expect(textOf(join(on.repo, COMMAND_DIRECTORY, "trail/gate.md")).match(/^(?:run|check): .*$/gmu)).toEqual([`run: ${settledAt} against ${on.main}`, expect.stringMatching(/^run: /u), "check: lint"]);
    expect(textOf(owed.prompt)).not.toContain(NOTE_RULE_LEAD);
  });

  it("runs the broad gate where the base's value does not read, and says on the error output which value it did not read, before the command starts; the module's other check, and a base that names none, say nothing of it (acceptance row 3)", async () => {
    const said = "so Owlery runs the broad gate on this machine.";
    const on = await commandOn(cleanups, { world: builtWork });
    moduleOnMain(on, { "Heavy commands": { lint: "true" }, [TEST_RUNNER_KEY]: "inspection" }, { ...MODULE_M, checks: [...MODULE_M.checks, { name: "lint", command: { config: "lint" } }] });
    await toSettled(on);
    expect(await on.said(["gate"])).toMatchObject({ check: "broad gate" });
    expect(await on.said(["gate"])).toMatchObject({ check: "lint" });
    expect(on.told.filter((line) => line.includes(TEST_RUNNER_KEY))).toEqual([`At the work item's base, \`Test runner\` of \`agentory/config.json\` holds \`inspection\`, Owlery's own check, which runs no suite, and its value is \`local\` or the name of one check, as GitHub lists it on a pull request, ${said}`]);
    const none = await commandOn(cleanups, { world: builtWork });
    await toSettled(none);
    await none.said(["gate"]);
    expect(none.told.filter((line) => line.includes(said))).toEqual([]);
  });
});
