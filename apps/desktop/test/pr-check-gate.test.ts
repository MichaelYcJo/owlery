// layer: process
// The pull request check's gate arm and inspection arm over the commits after
// the gate's run and the cleared commit (`pr-check/`): each merge of the base
// after the inspection, each declaration of the broad gate's input in `Check
// inputs`, the commit the inspection is owed on, and each history of a work
// item's head, with the daemon's reading of the same inspection beside the
// check's.
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { workItemInspection } from "../src/daemon/inspection-state";
import { gateHolds, stepOwed } from "../src/daemon/chain/step";
import { standingOf } from "../src/daemon/chain/standing";
import { gateText } from "../src/daemon/inspection-records";
import { workflowText } from "../src/daemon/records-place";
import { commitInspection, commitVerdict, inspectionWith, roundRecord } from "./chain-roles";
import { git } from "./repositories";
import { standIn } from "./stand-ins";
import { VERSION } from "./records-place-cases";
import { world } from "./worlds";
import { check, cleanups, commitAll, DAEMONS_LINES, featureBuild, gated, inspected, mergeMain, nine, REFUSED_CALLS, rootedBuild, routing, run, runsTheCheck, section, write } from "./pr-check-cases";

runsTheCheck(__filename);

describe("the pull request check", () => {
  afterEach(async () => {
    for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
  });

  // The worlds of the file's cases, each built once (`worlds.ts#world`). A case takes a copy of the one it starts from, removed when it ends.
  const rootedWork = world(rootedBuild);
  const featureWork = world(() => featureBuild());
  /** The branch `feature` once the records of a chain that cleared it are committed with no option given, which most cases start from. */
  const clearedWork = world(() => {
    const built = featureBuild();
    return { ...built, gate: commitInspection(built.repo, { workItem: "1-x", branch: "feature", base: built.baseCommit }) };
  });

  /** A copy of the repository `rootedBuild` builds. */
  const rootedRepository = (): Promise<{ base: string; repo: string }> => rootedWork.copy(cleanups);

  /**
   * A branch `feature` as `featureBuild` builds it, then the records of a
   * chain that cleared it, as the daemon writes and commits them; `gate` is
   * the cleared commit, and `item` the work item as the daemon's reader
   * takes it. With no option given it is a copy of `clearedWork`.
   */
  const clearedHistory = async (given: { inspection?: boolean; verdict?: string; target?: string } = {}) => {
    if (Object.keys(given).length === 0) {
      const { baseCommit: base, ...made } = await clearedWork.copy(cleanups);
      return { ...made, item: { worktree: made.repo, branch: "feature", baseBranch: "main", baseCommit: base } };
    }
    const { baseCommit: base, ...made } = await featureWork.copy(cleanups);
    const gate = commitInspection(made.repo, { workItem: "1-x", branch: "feature", base, ...given });
    return { ...made, gate, item: { worktree: made.repo, branch: "feature", baseBranch: "main", baseCommit: base } };
  };
  type Cleared = Awaited<ReturnType<typeof clearedHistory>>;

  const GATE_AT = "agentory/threads/1-x/trail/gate.md";

  /** Commits a run of the broad gate at the head, below the runs the gate's record holds, as the daemon's gate stage writes it. */
  const gatedAtHead = (repo: string): void => {
    write(repo, GATE_AT, gateText(git(repo, "show", `HEAD:${GATE_AT}`), "1-x", { head: git(repo, "rev-parse", "HEAD").trim(), base: git(repo, "rev-parse", "main").trim() }));
    commitAll(repo, "chore: record the broad gate's run");
  };

  /** The check's line for a newest gate run, at the cleared commit `gate`, that a merge left behind HEAD at `path`. */
  const GATE_BEHIND = (path: string, gate: string): string => `${GATE_AT}:0  the newest gate run is behind HEAD: \`${path}\` changed after the commit it names, \`${gate.slice(0, 7)}\`, ${UNDECLARED}`;
  /** The check's line for a cleared inspection that lapsed where the head's content of `path` moved since the cleared commit and a commit changed it. */
  const LAPSED_AT = (path: string, gate: string): string => `agentory/threads/1-x/inspection.md:0  the inspection lapsed: \`${path}\` changed after the cleared commit \`${gate.slice(0, 7)}\`, outside the closing records; a new inspection is owed at HEAD`;
  /** The check's line for a cleared inspection that lapsed where the resolution of `merge` changed `path`. */
  const RESOLVED_AT = (path: string, gate: string, merge: string): string => `agentory/threads/1-x/inspection.md:0  the inspection lapsed: the resolution of merge \`${merge.slice(0, 7)}\` changed \`${path}\` after the cleared commit \`${gate.slice(0, 7)}\`, outside the closing records; a new inspection is owed at HEAD`;
  /** The check's line for a cleared inspection that lapsed where the resolution of `merge` cannot be read. */
  const UNREAD_AT = (gate: string, merge: string, why: string): string => `agentory/threads/1-x/inspection.md:0  the inspection lapsed: the resolution of merge \`${merge.slice(0, 7)}\` after the cleared commit \`${gate.slice(0, 7)}\` cannot be read: ${why}; a new inspection is owed at HEAD`;
  /** The check's line for a cleared inspection that lapsed where the base's content of `path` moved and the head does not hold it. */
  const DROPPED_AT = (path: string, gate: string): string => `agentory/threads/1-x/inspection.md:0  the inspection lapsed: the base's \`${path}\` changed after the cleared commit \`${gate.slice(0, 7)}\` forked from it, and HEAD does not hold the base's content there; a new inspection is owed at HEAD`;
  /** The check's line for the last round record behind HEAD, where a commit of the branch's own after its target touched `path`. */
  const ROUND_BEHIND = (commit: string, path: string): string => `agentory/threads/1-x/trail/rounds/round-1.md:0  the last round's \`target:\` is behind HEAD: commit ${commit.slice(0, 8)} after it touches \`${path}\`, outside the work item's records; a verifying round is owed`;
  /** The check's line for the last round record behind HEAD, where the resolution of `merge` changed `path`. */
  const ROUND_MERGE = (merge: string, path: string): string => `agentory/threads/1-x/trail/rounds/round-1.md:0  the last round's \`target:\` is behind HEAD: the resolution of merge \`${merge.slice(0, 8)}\` after it changed \`${path}\`, outside the work item's records; a verifying round is owed`;
  /** The check's line for the last round record behind HEAD, where the resolution of `merge` cannot be read. */
  const ROUND_UNREAD = (merge: string, why: string): string => `agentory/threads/1-x/trail/rounds/round-1.md:0  the last round's \`target:\` is behind HEAD: the resolution of merge \`${merge.slice(0, 8)}\` after it cannot be read: ${why}; a verifying round is owed`;
  /** The daemon's sentences of the same. */
  const GATE_OWED = (gate: string): string => `The broad gate is owed after the cleared commit \`${gate.slice(0, 7)}\`.`;
  const CHANGED_AFTER = (path: string, gate: string): string => `\`${path}\` changed after the cleared commit \`${gate.slice(0, 7)}\`.`;
  const RESOLVED_SAYS = (path: string, gate: string, merge: string): string => `The resolution of merge \`${merge.slice(0, 7)}\` changed \`${path}\` after the cleared commit \`${gate.slice(0, 7)}\`.`;
  const UNREAD_SAYS = (gate: string, merge: string, why: string): string => `The resolution of merge \`${merge.slice(0, 7)}\` after the cleared commit \`${gate.slice(0, 7)}\` cannot be read: ${why}.`;
  const DROPPED_SAYS = (path: string, gate: string): string => `The base's \`${path}\` changed after the cleared commit \`${gate.slice(0, 7)}\` forked from it, and the head does not hold the base's content there.`;
  /** The daemon's sentence where the inspection holds but a verifying round is owed first. */
  const ROUND_OWED = (gate: string): string => `Review round 2 is owed after the cleared commit \`${gate.slice(0, 7)}\`.`;
  /** Why a merge of three parents cannot be read, as both readers say it. */
  const THREE_PARENTS = "it has 3 parents, and git reads the resolution of a merge of two parents alone";

  /**
   * The nine lines of `nine` with sixty more between the second and the third, so a commit that writes the file with them is past the bound of `Small change`, fewer than 50 lines at one counted path, and the check's rounds arm owes the round over it as the daemon's order does (`frame/plan.md` *Alternatives considered* A15).
   */
  const padded = (first: string, last: string): string => nine(first, last).replace("two\n", `two\n${Array.from({ length: 60 }, (_, at) => `filler ${at + 1}\n`).join("")}`);
  /** The check's words after a round line over a commit that is past the bound: its `lines` at the one counted path of `padded`. */
  const PAST_THE_BOUND = (lines: number): string => `; the commits after it change 1 file outside the work item's records and its tests, with ${lines} lines added and deleted, and a change is small by count at one such file or none and fewer than 50 lines, the \`lines\` of \`Small change\``;

  /** The newest merge commit the head holds. */
  const newestMerge = (repo: string): string => git(repo, "rev-list", "--merges", "-n", "1", "HEAD").trim();

  /** Has the merge commit at the head stand with a third parent, the commit `main` was cut from, which the branch already holds: the same tree, read as a merge of three parents. */
  const threeParents = (repo: string): void => {
    const third = git(repo, "rev-parse", "main~1").trim();
    git(repo, "reset", "--quiet", "--hard", git(repo, "commit-tree", "HEAD^{tree}", "-p", "HEAD^1", "-p", "HEAD^2", "-p", third, "-m", "merge main and the commit it was cut from").trim());
  };

  /**
   * The merges of the base after a cleared inspection, each with the lines
   * the check prints of the work item's records and the sentence the daemon
   * says, given the cleared commit and the newest merge, or no line and null
   * where the inspection holds at the head: a merge whose resolution git
   * made keeps it, and the gate is owed again at the merge.
   */
  const MERGES: [string, (made: Cleared) => void, (gate: string, merge: string, made: Cleared) => string[], ((gate: string, merge: string) => string) | null][] = [
    ["a merge of a base that gained another file, with no run of the gate at the merge", ({ repo }) => mergeMain(repo, (at) => write(at, "other.txt", "Another file\n")), (gate) => [GATE_BEHIND("other.txt", gate)], GATE_OWED],
    ["the same merge, with a run of the gate at the merge", ({ repo }) => {
      mergeMain(repo, (at) => write(at, "other.txt", "Another file\n"));
      gatedAtHead(repo);
    }, () => [], null],
    // The head of #452 the issue names: the merge of #450, which brought one line of `CLAUDE.md`.
    ["a merge of a base that changed a line of CLAUDE.md, with a run of the gate at the merge", ({ repo }) => {
      mergeMain(repo, (at) => write(at, "CLAUDE.md", "# Working in this repository\n\nA heavy check runs where its input changed.\n"));
      gatedAtHead(repo);
    }, () => [], null],
    ["the same merge of CLAUDE.md, with no run of the gate at the merge", ({ repo }) => mergeMain(repo, (at) => write(at, "CLAUDE.md", "# Working in this repository\n\nA heavy check runs where its input changed.\n")), (gate) => [GATE_BEHIND("CLAUDE.md", gate)], GATE_OWED],
    ["a merge commit that itself changes a source file, with a run of the gate at the merge", ({ repo }) => {
      mergeMain(repo, () => undefined, [], (at) => write(at, "x", "x, edited in the merge\n"));
      gatedAtHead(repo);
    }, (gate, merge) => [ROUND_MERGE(merge, "x"), RESOLVED_AT("x", gate, merge)], (gate, merge) => RESOLVED_SAYS("x", gate, merge)],
    // S3: a conflict of the branch's line and the base's, resolved by hand.
    ["a merge whose conflict in a file the branch changed is resolved by hand, with a run of the gate at the merge", ({ repo }) => {
      mergeMain(repo, (at) => write(at, "shared.txt", nine("one, on the base", "nine")), ["-X", "ours"], (at) => write(at, "shared.txt", nine("one, on both", "nine")));
      gatedAtHead(repo);
    }, (gate, merge) => [ROUND_MERGE(merge, "shared.txt"), RESOLVED_AT("shared.txt", gate, merge)], (gate, merge) => RESOLVED_SAYS("shared.txt", gate, merge)],
    // The base never changed the path, so the head holds it as the base does only because the resolution took the work's change back.
    ["a merge commit that itself writes a file the branch changed back to the base's content, with a run of the gate at the merge", ({ repo }) => {
      mergeMain(repo, () => undefined, [], (at) => write(at, "shared.txt", nine("one", "nine")));
      gatedAtHead(repo);
    }, (gate, merge) => [ROUND_MERGE(merge, "shared.txt"), LAPSED_AT("shared.txt", gate)], (gate) => CHANGED_AFTER("shared.txt", gate)],
    ["a merge commit that itself removes a file the branch added, with a run of the gate at the merge", ({ repo }) => {
      mergeMain(repo, () => undefined, [], (at) => git(at, "rm", "--quiet", "x"));
      gatedAtHead(repo);
    }, (gate, merge) => [ROUND_MERGE(merge, "x"), LAPSED_AT("x", gate)], (gate) => CHANGED_AFTER("x", gate)],
    // S1: git merged the branch's hunk and the base's hunk of one file, and no party wrote its content.
    ["a clean merge of a branch hunk and a base hunk of one file, with a run of the gate at the merge", ({ repo }) => {
      mergeMain(repo, (at) => write(at, "shared.txt", nine("one", "nine, on the base")));
      expect(git(repo, "show", "HEAD:shared.txt")).toBe(nine("one, on the branch", "nine, on the base"));
      gatedAtHead(repo);
    }, () => [], null],
    ["the same clean merge, with no run of the gate at the merge", ({ repo }) => mergeMain(repo, (at) => write(at, "shared.txt", nine("one", "nine, on the base"))), (gate) => [GATE_BEHIND("shared.txt", gate)], GATE_OWED],
    // S6: a commit of the branch's own after the inspection changes the file, and a later clean merge brings the base's hunk into it; the round over that commit is owed as well.
    ["a commit of the branch's own that changes a file after the inspection, then a clean merge of the base's change of the same file, with a run of the gate at the merge", ({ repo }) => {
      write(repo, "shared.txt", padded("one, on the branch again", "nine"));
      commitAll(repo, "fix: the branch's line again, and more");
      mergeMain(repo, (at) => write(at, "shared.txt", nine("one", "nine, on the base")));
      gatedAtHead(repo);
    }, (gate, merge, { repo }) => [ROUND_BEHIND(git(repo, "rev-parse", `${merge}^1`).trim(), "shared.txt") + PAST_THE_BOUND(62), LAPSED_AT("shared.txt", gate)], (gate) => CHANGED_AFTER("shared.txt", gate)],
    // S6, the commit's content the base's coming content, past the bound: the head ends up holding the base's own content at the file, and the inspected change of it is gone.
    ["a commit of the branch's own that writes the base's coming change of a file after the inspection, then a merge git made of that change, with a run of the gate at the merge", ({ repo }) => {
      write(repo, "shared.txt", padded("one, on the base", "nine"));
      commitAll(repo, "fix: the base's coming change ahead of the base");
      mergeMain(repo, (at) => write(at, "shared.txt", padded("one, on the base", "nine")));
      gatedAtHead(repo);
    }, (gate, merge, { repo }) => [ROUND_BEHIND(git(repo, "rev-parse", `${merge}^1`).trim(), "shared.txt") + PAST_THE_BOUND(62), LAPSED_AT("shared.txt", gate)], (gate) => CHANGED_AFTER("shared.txt", gate)],
    // The same commit at a file the inspected commit did not change, a cherry-pick of the base's own: the inspection holds, and the round over the commit is owed.
    ["a commit of the branch's own that writes a file the base is about to gain, which the inspected commit did not change, then a merge git made of that file, with a run of the gate at the merge", ({ repo }) => {
      write(repo, "other.txt", padded("one", "nine"));
      commitAll(repo, "feat: the base's file ahead of the base");
      mergeMain(repo, (at) => write(at, "other.txt", padded("one", "nine")));
      gatedAtHead(repo);
    }, (gate, merge, { repo }) => [ROUND_BEHIND(git(repo, "rev-parse", `${merge}^1`).trim(), "other.txt") + PAST_THE_BOUND(69)], (gate) => ROUND_OWED(gate)],
    // S3: a conflict resolved to the base's side, so the head holds the base's content and the pull request no longer changes the file.
    ["a merge whose conflict in a file the branch changed is resolved to the base's side, with a run of the gate at the merge", ({ repo }) => {
      mergeMain(repo, (at) => write(at, "shared.txt", nine("one, on the base", "nine")), ["-X", "ours"], (at) => write(at, "shared.txt", nine("one, on the base", "nine")));
      gatedAtHead(repo);
    }, (gate, merge) => [ROUND_MERGE(merge, "shared.txt"), RESOLVED_AT("shared.txt", gate, merge)], (gate, merge) => RESOLVED_SAYS("shared.txt", gate, merge)],
    // S12: a commit of one parent, small by count, then a merge whose resolution wrote a path: the merge owes the round whatever the count.
    ["a small commit of the branch's own after the last round, then a merge commit that itself writes a file, with a run of the gate at the merge", ({ repo }) => {
      write(repo, "small.txt", "one line\n");
      commitAll(repo, "fix: a small one");
      mergeMain(repo, () => undefined, [], (at) => write(at, "x", "x, edited in the merge\n"));
      gatedAtHead(repo);
    }, (gate, merge) => [ROUND_MERGE(merge, "x"), LAPSED_AT("small.txt", gate)], (gate) => CHANGED_AFTER("small.txt", gate)],
    // S4: the resolution changes a record of the work item's directory that is no closing record, which the inspector reads; no round is owed and the gate's input holds no such record.
    ["a merge commit that itself writes a record of the work item's directory", ({ repo }) => mergeMain(repo, () => undefined, [], (at) => write(at, "agentory/threads/1-x/notes.md", "notes\n")), (gate, merge) => [RESOLVED_AT("agentory/threads/1-x/notes.md", gate, merge)], (gate, merge) => RESOLVED_SAYS("agentory/threads/1-x/notes.md", gate, merge)],
    // S5: a merge of three parents, which neither reader reads a resolution of.
    ["a merge of three parents, with a run of the gate at the merge", ({ repo }) => {
      mergeMain(repo, (at) => write(at, "other.txt", "Another file\n"));
      threeParents(repo);
      gatedAtHead(repo);
    }, (gate, merge) => [ROUND_UNREAD(merge, THREE_PARENTS), UNREAD_AT(gate, merge, THREE_PARENTS)], (gate, merge) => UNREAD_SAYS(gate, merge, THREE_PARENTS)],
    ["a merge that keeps the cleared content of a file over the base's change of it, with a run of the gate at the merge", ({ repo }) => {
      mergeMain(repo, (at) => write(at, "shared.txt", nine("one", "nine, on the base")), ["-s", "ours"]);
      gatedAtHead(repo);
    }, (gate, merge) => [ROUND_MERGE(merge, "shared.txt"), DROPPED_AT("shared.txt", gate)], (gate) => DROPPED_SAYS("shared.txt", gate)],
    // The head's tree is the cleared tree, so the gate holds at the cleared commit; the daemon owes the gate again, since no inspection of that commit can hold at the head.
    ["the same keeping merge, with no run of the gate at the merge", ({ repo }) => mergeMain(repo, (at) => write(at, "shared.txt", nine("one", "nine, on the base")), ["-s", "ours"]), (gate, merge) => [ROUND_MERGE(merge, "shared.txt"), DROPPED_AT("shared.txt", gate)], (gate) => DROPPED_SAYS("shared.txt", gate)],
    ["a merge of a base that committed the file the branch committed before the inspection, byte for byte", ({ repo }) => mergeMain(repo, (at) => write(at, "x", "x\n")), () => [], null],
    ["a merge of a base that gained a commit and its revert", ({ repo }) => {
      mergeMain(repo, (at) => {
        write(at, "other.txt", "Another file\n");
        commitAll(at, "feat: another file");
        git(at, "rm", "--quiet", "other.txt");
      });
    }, () => [], null],
    // The base's change of a file of the work item's own directory is no part of the work the inspection read.
    ["a merge that keeps the branch's tree over the base's change of a file of the work item's directory", ({ repo }) => mergeMain(repo, (at) => write(at, "agentory/threads/1-x/notes.md", "notes\n"), ["-s", "ours"]), () => [], null],
  ];

  it("gives one answer, in the check and in the daemon, for each merge of the base after the inspection: a merge whose resolution git made keeps the inspection and owes the gate at the merge, a file both sides changed among it, and no round; a path the pull request still changes whose content a commit of the branch's own or the merge's resolution moved, naming the merge, or whose content on the base the head does not hold, lapses it, as does a path at which the merge, or a commit of the branch's own, took the work's change back, to the fork's content where the base never moved it and to the base's content where it did and the inspected commit changed it, and a merge whose resolution cannot be read; and a merge whose resolution changed a path outside the work item's directory, or cannot be read, owes a verifying round in the check's rounds arm and in the daemon's order alike (S1, S2, S3, S4, S5, S6, S8)", async () => {
    const answers = [];
    const owed = [];
    for (const [name, make, lines, says] of MERGES) {
      const made = await clearedHistory();
      make(made);
      const merge = newestMerge(made.repo);
      const head = git(made.repo, "rev-parse", "HEAD").trim();
      const inspection = await workItemInspection(made.item, head);
      // The daemon's order, where the rounds hold: a verifying round is owed where the check's rounds arm says the last round is behind HEAD.
      const step = stepOwed(await standingOf(made.repo, join(made.repo, "agentory/threads/1-x"), head, "main", "head")).is;
      const checked = check(made, "ready", false, false);
      // Every line the check prints of the work item's records: the round's, the gate's and the inspection's among them, so a merge that owes a round, or a gate whose run holds, prints one more.
      const printed = checked.output.split("\n").filter((said) => said.startsWith("agentory/threads/1-x/"));
      answers.push([name, inspection, checked.exit, printed, step === "round"]);
      const expected = lines(made.gate, merge, made);
      owed.push([name, says === null ? { state: "cleared", commit: made.gate, why: null } : { state: "lapsed", commit: made.gate, why: says(made.gate, merge) }, expected.length === 0 ? 0 : 1, expected, expected.some((line) => line.startsWith("agentory/threads/1-x/trail/rounds/"))]);
    }
    expect(answers).toEqual(owed);
    // The case took 30.0 s alone and 93.1 s slowed with `OWLERY_TEST_SLOW=1` on the owner's Mac on 2026-12-07; the limit is about twice the slowed time.
  }, 180_000);

  it("owes no round, in the check's rounds arm and in the daemon's order, for a merge git made after the last round and before an inspection, a file both sides changed among it, and owes the gate at the merge (S2)", async () => {
    const made = await clearedHistory({ inspection: false });
    mergeMain(made.repo, (at) => write(at, "shared.txt", nine("one", "nine, on the base")));
    const head = git(made.repo, "rev-parse", "HEAD").trim();
    expect(stepOwed(await standingOf(made.repo, join(made.repo, "agentory/threads/1-x"), head, "main", "head"))).toEqual({ is: "gate", round: 1, head, check: "broad gate" });
    const checked = check(made, "ready", false, false);
    expect(checked.output.split("\n").filter((said) => said.startsWith("agentory/threads/1-x/trail/"))).toEqual([GATE_BEHIND("shared.txt", made.gate)]);
  });

  it("reads the broad gate's newest run as the newest block with no `check:` line, whichever check ran last, in the check's gate arm and in the daemon's order, and fails a record whose every block names another check (acceptance row 7 of #768)", async () => {
    const made = await clearedHistory();
    const gateLines = (): string[] => check(made, "ready", false, false).output.split("\n").filter((said) => said.startsWith(GATE_AT));
    expect(gateLines()).toEqual([]);
    // A run of `lint` on the base's commit, the newest block: read as the broad gate's newest run, it would leave the gate behind HEAD.
    const main = git(made.repo, "rev-parse", "main").trim();
    write(made.repo, GATE_AT, gateText(git(made.repo, "show", `HEAD:${GATE_AT}`), "1-x", { head: main, base: main, check: "lint" }));
    commitAll(made.repo, "chore: record lint's run", "1-x");
    const head = git(made.repo, "rev-parse", "HEAD").trim();
    expect(gateLines()).toEqual([]);
    const standing = await standingOf(made.repo, join(made.repo, "agentory/threads/1-x"), head, "main", "head");
    expect([standing.gateCommit, gateHolds(standing)]).toEqual([made.gate, true]);
    expect(await workItemInspection(made.item, head)).toEqual({ state: "cleared", commit: made.gate, why: null });
    write(made.repo, GATE_AT, gateText(null, "1-x", { head, base: main, check: "lint" }));
    commitAll(made.repo, "chore: keep lint's run alone", "1-x");
    expect(gateLines()).toEqual([`${GATE_AT}:0  no run block of the broad gate: a passed run of the broad gate stands in an \`aicd\` block holding \`run: <tree> against <base commit>\` and no \`check:\` line, which Owlery's daemon appends below the text already there`]);
  });

  it("lapses the inspection, in the check and in the daemon, at a merge of three parents that changes no path after a cleared commit on a route that takes no rounds, though the gate ran at the cleared commit and the trees outside the closing records did not move, and owes it on that merge, which one cleared inspection settles in both (S5)", async () => {
    const { baseCommit: base, ...made } = await featureWork.copy(cleanups);
    const gate = commitInspection(made.repo, { workItem: "1-x", branch: "feature", base, route: { route: "inspection", destination: "stop", answered: "2026-12-02" } });
    const third = git(made.repo, "rev-parse", "main~1").trim();
    git(made.repo, "reset", "--quiet", "--hard", git(made.repo, "commit-tree", "HEAD^{tree}", "-p", "HEAD", "-p", "main", "-p", third, "-m", "merge main and the commit it was cut from").trim());
    const merge = newestMerge(made.repo);
    const head = git(made.repo, "rev-parse", "HEAD").trim();
    const at = await standingOf(made.repo, join(made.repo, "agentory/threads/1-x"), head, "main", "head");
    expect(at.inspected).toBe(merge);
    expect(stepOwed(at)).toEqual({ is: "inspection", round: 0, commit: merge, run: 2, owed: [] });
    const printed = check(made, "ready", false, false).output.split("\n").filter((said) => said.startsWith("agentory/threads/1-x/"));
    expect(printed).toEqual([UNREAD_AT(gate, merge, THREE_PARENTS)]);
    commitVerdict(made.repo, { workItem: "1-x", at: merge });
    expect(stepOwed(await standingOf(made.repo, join(made.repo, "agentory/threads/1-x"), git(made.repo, "rev-parse", "HEAD").trim(), "main", "head"))).toEqual({ is: "cleared", round: 0, at: merge });
    expect(check(made, "ready", false, false).output.split("\n").filter((said) => said.startsWith("agentory/threads/1-x/"))).toEqual([]);
  });

  it("lapses the inspection and owes a round, in the check and in the daemon, after a merge whose remerge fails, as under a git older than 2.36, naming the merge and git's first line (S5)", async () => {
    const made = await clearedHistory();
    mergeMain(made.repo, (at) => write(at, "other.txt", "Another file\n"));
    gatedAtHead(made.repo);
    const merge = newestMerge(made.repo);
    const head = git(made.repo, "rev-parse", "HEAD").trim();
    // A git that refuses the remerge flag, ahead of the real one on the PATH both readers run git by.
    const bin = join(made.base, "older-git");
    mkdirSync(bin);
    const real = execFileSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
    standIn(join(bin, "git"), [`for a in "$@"; do [ "$a" = "--remerge-diff" ] && { echo "fatal: unrecognized argument: --remerge-diff" >&2; exit 128; }; done`, `exec '${real}' "$@"`].join("\n"));
    const path = process.env.PATH;
    process.env.PATH = `${bin}:${path ?? ""}`;
    try {
      const why = "fatal: unrecognized argument: --remerge-diff";
      expect(await workItemInspection(made.item, head)).toEqual({ state: "lapsed", commit: made.gate, why: UNREAD_SAYS(made.gate, merge, why) });
      expect(stepOwed(await standingOf(made.repo, join(made.repo, "agentory/threads/1-x"), head, "main", "head")).is).toBe("round");
      const printed = check(made, "ready", false, false).output.split("\n").filter((said) => said.startsWith("agentory/threads/1-x/"));
      expect(printed).toEqual([ROUND_UNREAD(merge, why), UNREAD_AT(made.gate, merge, why)]);
    } finally {
      if (path === undefined) delete process.env.PATH;
      else process.env.PATH = path;
    }
  });

  /**
   * The commit the workflow's checkout step names in `text` for a pull request of `feature` into `main`: the head where the step asks for the event's head commit, and otherwise GitHub's own default, the test merge of the head into the base's tip. The repository is left at it.
   */
  const checkedOut = (repo: string, text: string): void => {
    if (text.includes("ref: ${{ github.event.pull_request.head.sha }}\n")) {
      git(repo, "checkout", "--quiet", "--detach", "feature");
      return;
    }
    git(repo, "checkout", "--quiet", "--detach", "main");
    git(repo, "merge", "--quiet", "--no-ff", "--no-edit", "feature");
  };

  it("passes the check at the commit the workflow's checkout names where the base gained a change to `agentory/config.json` and to a source file after the gate's run and the inspection, and the branch has not merged it, as the check ran at GitHub's merge of #1367 did not (S1)", async () => {
    const made = await clearedHistory();
    const head = git(made.repo, "rev-parse", "HEAD").trim();
    git(made.repo, "checkout", "--quiet", "main");
    write(made.repo, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true", "Heavy commands": { test: "true" } }, null, 2)}\n`);
    write(made.repo, "other.txt", "Another file\n");
    commitAll(made.repo, "chore: the base moves a config key and a source file");
    git(made.repo, "checkout", "--quiet", "feature");
    checkedOut(made.repo, workflowText(VERSION));
    const checked = await run(made, { body: null, payload: { head: { sha: head } }, env: { GITHUB_HEAD_REF: "feature" } });
    expect(checked.output.split("\n").filter((said) => said.startsWith("agentory/"))).toEqual([]);
    expect(checked.exit, checked.output).toBe(0);
  });

  it("keeps the inspection and owes no round at the test merge GitHub prepares for a pull request, the base's tip merged with the head as its first parent, where the base moved a file the branch changed and git merged the two, and fails the gate arm where the base moved at the gate's input after the newest run (S7)", async () => {
    const made = await clearedHistory();
    git(made.repo, "checkout", "--quiet", "main");
    write(made.repo, "shared.txt", nine("one", "nine, on the base"));
    commitAll(made.repo, "feat: the base moves");
    git(made.repo, "checkout", "--quiet", "--detach", "main");
    git(made.repo, "merge", "--quiet", "--no-ff", "--no-edit", "feature");
    expect(git(made.repo, "rev-parse", "HEAD^1").trim()).toBe(git(made.repo, "rev-parse", "main").trim());
    expect(git(made.repo, "show", "HEAD:shared.txt")).toBe(nine("one, on the branch", "nine, on the base"));
    const checked = await run(made, { body: null, env: { GITHUB_HEAD_REF: "feature" } });
    expect(checked.output.split("\n").filter((said) => said.startsWith("agentory/threads/1-x/"))).toEqual([GATE_BEHIND("shared.txt", made.gate)]);
    expect(checked.exit).toBe(1);
  });

  /** What the check's gate arm says of a path outside the work item's records where `Check inputs` names no input, where it names one that does not read or that git refuses, and of a path of a declared input. */
  const UNDECLARED = "outside the work item's records, the broad gate's input where `Check inputs` of `agentory/config.json` names none";
  const UNREAD_INPUT = "outside the work item's records, the broad gate's input where `Check inputs` of `agentory/config.json` does not read";
  const DECLARED = "a path of the broad gate's input, which `Check inputs` of `agentory/config.json` names";

  /**
   * A branch `feature` as `featureBuild` builds it, with `config.json`
   * declaring the broad gate's input `inputs` where it is given, in a commit
   * before the routing's, then the records of a chain that cleared it, as
   * `clearedHistory` commits them.
   */
  const declaredHistory = async (inputs: unknown) => {
    const { baseCommit: base, ...made } = await featureWork.copy(cleanups);
    if (inputs !== undefined) {
      write(made.repo, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true", "Check inputs": { "Broad gate": inputs } }, null, 2)}\n`);
      commitAll(made.repo, "chore: name the broad gate's input");
    }
    const gate = commitInspection(made.repo, { workItem: "1-x", branch: "feature", base });
    return { ...made, gate };
  };

  /** Commits a file and gives the commit. */
  const committed = (repo: string, path: string, text: string, subject: string): string => {
    write(repo, path, text);
    commitAll(repo, subject);
    return git(repo, "rev-parse", "HEAD").trim();
  };

  it("gives one answer, in the check's gate arm and in the daemon, for each declaration of the broad gate's input and each commit after the gate's run, and names in the check's refusal the path and the key (S3, S4, S5, S6)", async () => {
    const DECISIONS_AT = "agentory/threads/1-x/decisions.md";
    // Each: the declaration, the commit after the gate's run, whether the gate holds at the head, and the check's line of the gate's arm, given the commit made and the gate's.
    const histories: [string, unknown, (repo: string) => string, boolean, ((made: string, gate: string) => string) | null][] = [
      ["a narrow declaration, and a commit of README.md", ["src/"], (repo) => committed(repo, "README.md", "# Read me\n", "docs: read me"), true, null],
      ["a narrow declaration, and a commit of a file it names", ["src/"], (repo) => committed(repo, "src/a.ts", "export {};\n", "feat: a"), false, (made) => `commit ${made.slice(0, 8)} after it touches \`src/a.ts\`, ${DECLARED}`],
      ["a narrow declaration, and a commit of config.json (S4)", ["src/"], (repo) => committed(repo, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true", "Heavy commands": { test: "true" }, "Check inputs": { "Broad gate": ["src/"] } }, null, 2)}\n`, "chore: name a heavy command"), false, (_, gate) => `\`agentory/config.json\` changed after the commit it names, \`${gate.slice(0, 7)}\`, which holds the broad gate's command and its input, \`Check inputs\``],
      ["a declaration of the records root, and a commit of a closing record alone (S7)", ["agentory/"], (repo) => committed(repo, "agentory/threads/1-x/trail/refusals.md", REFUSED_CALLS, "chore: record the refusals"), true, null],
      ["a declaration of the records root, and a commit of the work item's `pr.md` alone (S5 of #1189)", ["agentory/"], (repo) => committed(repo, "agentory/threads/1-x/pr.md", "The report\n", "chore: write the pull request's report"), true, null],
      ["a declaration of the records root, and a commit of a `pr.<lang>.md` beside it alone (S5 of #1189)", ["agentory/"], (repo) => committed(repo, "agentory/threads/1-x/pr.ko.md", "보고\n", "chore: write the report in Korean"), true, null],
      ["a declaration of the records root, and a commit of a `pr.ko.md` in a folder of the work item's directory", ["agentory/"], (repo) => committed(repo, "agentory/threads/1-x/trail/pr.ko.md", "보고\n", "chore: write a report in a folder"), false, (made) => `commit ${made.slice(0, 8)} after it touches \`agentory/threads/1-x/trail/pr.ko.md\`, ${DECLARED}`],
      ["a declaration of the records root, and a commit of decisions.md", ["agentory/"], (repo) => committed(repo, DECISIONS_AT, "# Decisions and questions: 1-x\n", "chore: record a decision"), false, (made) => `commit ${made.slice(0, 8)} after it touches \`${DECISIONS_AT}\`, ${DECLARED}`],
      ["a narrow declaration, and a merge that keeps the cleared content of a file it does not name over the base's change of it", ["src/"], (repo) => {
        mergeMain(repo, (at) => write(at, "shared.txt", nine("one", "nine, on the base")), ["-s", "ours"]);
        return git(repo, "rev-parse", "HEAD").trim();
      }, true, null],
      ["no declaration, and a commit of decisions.md (S5)", undefined, (repo) => committed(repo, DECISIONS_AT, "# Decisions and questions: 1-x\n", "chore: record a decision"), true, null],
      ["no declaration, and a commit of a source file (S5)", undefined, (repo) => committed(repo, "x", "x, changed\n", "fix: x"), false, (made) => `commit ${made.slice(0, 8)} after it touches \`x\`, ${UNDECLARED}`],
      ["a declaration that does not read, and a commit of decisions.md (S6)", "src/", (repo) => committed(repo, DECISIONS_AT, "# Decisions and questions: 1-x\n", "chore: record a decision"), true, null],
      ["a declaration that does not read, and a commit of a source file (S6)", "src/", (repo) => committed(repo, "x", "x, changed\n", "fix: x"), false, (made) => `commit ${made.slice(0, 8)} after it touches \`x\`, ${UNREAD_INPUT}`],
      ["a declaration git refuses, and a commit of a source file (S6)", [":(nomagic)src/"], (repo) => committed(repo, "x", "x, changed\n", "fix: x"), false, (made) => `commit ${made.slice(0, 8)} after it touches \`x\`, ${UNREAD_INPUT}`],
      ["a declaration git refuses, and a commit of decisions.md (S6)", [":(nomagic)src/"], (repo) => committed(repo, DECISIONS_AT, "# Decisions and questions: 1-x\n", "chore: record a decision"), true, null],
    ];
    const answers = [];
    const owed = [];
    for (const [name, inputs, make, holds, line] of histories) {
      const made = await declaredHistory(inputs);
      const after = make(made.repo);
      const standing = await standingOf(made.repo, join(made.repo, "agentory/threads/1-x"), after, "main", "head");
      const checked = check(made, "ready", false, false);
      const printed = checked.output.split("\n").filter((said) => said.startsWith(`${GATE_AT}:`) || said.startsWith("agentory/config.json:"));
      answers.push([name, gateHolds(standing), printed]);
      const unread = typeof inputs === "string" ? ["agentory/config.json:0  the broad gate's input was not read: `Broad gate` of `Check inputs` holds no list of git pathspecs, each a text that is not white space alone, so it is every path outside the work item's directory"] : Array.isArray(inputs) && String(inputs[0]).startsWith(":(nomagic)") ? ["agentory/config.json:0  the broad gate's input was not read: git refuses a pathspec of `Broad gate` of `Check inputs`, so it is every path outside the work item's directory"] : [];
      owed.push([name, holds, [...unread, ...(line === null ? [] : [`${GATE_AT}:0  the newest gate run is behind HEAD: ${line(after, made.gate)}`])]]);
      // The daemon names the declaration it did not read, git's words with it where git refused it.
      expect(standing.gateInputUnread === null, name).toBe(unread.length === 0);
    }
    expect(answers).toEqual(owed);
  });

  it("reads the change with no pathspec and leaves the work item's directory out by its path where git refuses a list of exclusions alone, so a run behind HEAD fails the gate arm as before `Check inputs` and a record's commit leaves it holding (Q1 (b))", async () => {
    const DECISIONS_AT = "agentory/threads/1-x/decisions.md";
    const REFUSED_NOTICE = "agentory/config.json:0  the broad gate's input was not read: git refuses a pathspec of `Broad gate` of `Check inputs`, so it is every path outside the work item's directory";
    // A git that refuses every list of pathspecs holding exclusions alone, the input of a repository that declares nothing among them, as Q1 (b) supposes a runner's git might.
    const real = execFileSync("/bin/sh", ["-c", "command -v git"], { encoding: "utf8" }).trim();
    const refusing = [
      "seen=0; any=0; positive=0",
      'for a in "$@"; do',
      '  if [ "$seen" = 1 ]; then any=1; case "$a" in \':(\'*exclude*) ;; *) positive=1 ;; esac',
      '  elif [ "$a" = "--" ]; then seen=1; fi',
      "done",
      'if [ "$any" = 1 ] && [ "$positive" = 0 ]; then echo "fatal: a list of exclusions alone" >&2; exit 128; fi',
      `exec '${real}' "$@"`,
    ].join("\n");
    // Each: the declaration, the path a commit after the gate's run changes and its text, and the check's line of the gate's arm, given that commit.
    const histories: [string, unknown, string, string, ((made: string) => string) | null][] = [
      ["no declaration, and a commit of a source file", undefined, "x", "x, changed\n", (made) => `commit ${made.slice(0, 8)} after it touches \`x\`, ${UNDECLARED}`],
      ["no declaration, and a commit of decisions.md", undefined, DECISIONS_AT, "# Decisions and questions: 1-x\n", null],
      ["a declaration of exclusions alone, and a commit of a source file", [":(exclude)docs/"], "x", "x, changed\n", (made) => `commit ${made.slice(0, 8)} after it touches \`x\`, ${UNREAD_INPUT}`],
    ];
    const answers = [];
    const owed = [];
    for (const [name, inputs, path, text, line] of histories) {
      const made = await declaredHistory(inputs);
      const bin = join(made.base, "refusing-git");
      mkdirSync(bin);
      standIn(join(bin, "git"), refusing);
      const after = committed(made.repo, path, text, "fix: a change after the gate's run");
      const checked = await run(made, { body: null, env: { PATH: `${bin}:${process.env.PATH ?? "/usr/bin:/bin"}` } });
      answers.push([name, checked.output.split("\n").filter((said) => said.startsWith(`${GATE_AT}:`) || said.startsWith("agentory/config.json:"))]);
      owed.push([name, [...(inputs === undefined ? [] : [REFUSED_NOTICE]), ...(line === null ? [] : [`${GATE_AT}:0  the newest gate run is behind HEAD: ${line(after)}`])]]);
    }
    expect(answers).toEqual(owed);
  });

  it("names as the commit the inspection is owed on the gate's where the head's tree differs from it in the closing records alone, a change taken back among them, and otherwise the newest commit on the head's own line that changed a path that is no closing record, a merge of the base among them (Q2)", async () => {
    const made = await declaredHistory(undefined);
    const directory = join(made.repo, "agentory/threads/1-x");
    const inspected = async (): Promise<string | null> => (await standingOf(made.repo, directory, git(made.repo, "rev-parse", "HEAD").trim(), "main", "head")).inspected;
    expect(await inspected()).toBe(made.gate);
    committed(made.repo, "agentory/threads/1-x/scratch.md", "A note the person takes back.\n", "docs: note the work");
    git(made.repo, "rm", "--quiet", "agentory/threads/1-x/scratch.md");
    commitAll(made.repo, "docs: take the note back");
    expect(await inspected()).toBe(made.gate);
    const decided = committed(made.repo, "agentory/threads/1-x/decisions.md", "# Decisions and questions: 1-x\n", "chore: record a decision");
    committed(made.repo, "agentory/threads/1-x/trail/refusals.md", REFUSED_CALLS, "chore: record the refusals");
    expect(await inspected()).toBe(decided);
    // A `pr.md` and a `pr.<lang>.md` after it are closing records too (#1189).
    committed(made.repo, "agentory/threads/1-x/pr.md", "The report\n", "chore: write the pull request's report");
    committed(made.repo, "agentory/threads/1-x/pr.ko.md", "보고\n", "chore: write the report in Korean");
    expect(await inspected()).toBe(decided);
    mergeMain(made.repo, (at) => write(at, "other.txt", "Another file\n"));
    const merged = git(made.repo, "rev-parse", "HEAD").trim();
    committed(made.repo, "agentory/threads/1-x/trail/refusals.md", `${REFUSED_CALLS}\n`, "chore: record the refusals again");
    expect(await inspected()).toBe(merged);
  });

  it("passes its gate arm and its inspection arm where a narrow declaration's gate holds across a commit of a document that a verifying round read and the inspector cleared, and the daemon reads that head as cleared at that round's commit and no gate (S3)", async () => {
    const made = await declaredHistory(["src/"]);
    const routed = git(made.repo, "rev-parse", `${made.gate}~1`).trim();
    const readme = committed(made.repo, "README.md", "# Read me\n", "docs: read me");
    write(made.repo, "agentory/threads/1-x/trail/rounds/round-2.md", roundRecord("# Review round 2: 1-x", `${readme}, fixes ${routed}..${readme}`));
    commitAll(made.repo, "chore: record review round 2", "1-x");
    const read = git(made.repo, "rev-parse", "HEAD").trim();
    const directory = join(made.repo, "agentory/threads/1-x");
    // Before the verdict: the gate holds, and the inspection is owed on the round's commit.
    expect(stepOwed(await standingOf(made.repo, directory, read, "main", "head"))).toEqual({ is: "inspection", round: 2, commit: read, run: 2, owed: [] });
    write(made.repo, "agentory/threads/1-x/inspection.md", inspectionWith(git(made.repo, "show", "HEAD:agentory/threads/1-x/inspection.md"), "1-x", 2, `${read} against main`));
    commitAll(made.repo, "chore: record the inspector's verdict", "1-x");
    const head = git(made.repo, "rev-parse", "HEAD").trim();
    expect(stepOwed(await standingOf(made.repo, directory, head, "main", "head"))).toEqual({ is: "cleared", round: 2, at: read });
    const checked = check(made, "ready", false, false);
    expect(checked.output).not.toContain(`${GATE_AT}:`);
    expect(checked.output).not.toContain("inspection.md:");
    expect(checked.exit, checked.output).toBe(0);
  });

  it("compares the trees of the cleared commit and HEAD where the cleared commit shares no commit with the base, as a line of another history that a merge took in leaves it, and names the first path that differs", async () => {
    const made = await rootedRepository();
    git(made.repo, "checkout", "--quiet", "--orphan", "feature");
    git(made.repo, "rm", "--quiet", "-r", "-f", ".");
    write(made.repo, "agentory/threads/1-x/routing.md", routing("1-x", "feature"));
    write(made.repo, "x", "x\n");
    commitAll(made.repo, "feat: x on a line of its own", "1-x");
    const target = git(made.repo, "rev-parse", "HEAD").trim();
    write(made.repo, "agentory/threads/1-x/trail/rounds/round-1.md", ["# Review round 1: 1-x", "", "```iadd", `target: ${target} against main`, "```", "", "## Findings", "", "## Confirmations", ""].join("\n"));
    commitAll(made.repo, "chore: record review round 1", "1-x");
    const gate = git(made.repo, "rev-parse", "HEAD").trim();
    gated({ repo: made.repo, gate });
    inspected(made, section(1, gate, ...DAEMONS_LINES));
    git(made.repo, "merge", "--quiet", "--no-edit", "--allow-unrelated-histories", "main");
    // Git names no commit the cleared one shares with the base.
    expect(() => git(made.repo, "merge-base", gate, "main")).toThrow();
    const merged = check(made, "ready", false, false);
    expect(merged.output).toContain(LAPSED_AT("README.md", gate));
    expect(merged.exit).toBe(1);
  });

  it("gives the daemon's answer for each history of a work item's head: it passes where the daemon reads the inspection as cleared, and fails where the daemon reads it as lapsed or reads none", async () => {
    const INSPECTION_AT = "agentory/threads/1-x/inspection.md";
    // The merges of the base are the case above's, which holds the two readers' sentences too.
    const histories: [string, (made: Cleared) => void, "cleared" | "lapsed" | null, { inspection?: boolean; verdict?: string; target?: string }?][] = [
      ["the cleared head", () => undefined, "cleared"],
      ["a commit that changes the inspection below its block", ({ repo }) => {
        write(repo, INSPECTION_AT, `${git(repo, "show", `HEAD:${INSPECTION_AT}`)}\nThe inspector's notes end here.\n`);
        commitAll(repo, "docs: note below the verdict");
      }, "cleared"],
      ["a commit of the refused calls", ({ repo }) => {
        write(repo, "agentory/threads/1-x/trail/refusals.md", REFUSED_CALLS);
        commitAll(repo, "chore: record the refusals");
      }, "cleared"],
      ["a commit that changes a source file", ({ repo }) => {
        write(repo, "x", "x, changed\n");
        commitAll(repo, "fix: x");
      }, "lapsed"],
      ["a commit that changes decisions.md", ({ repo }) => {
        write(repo, "agentory/threads/1-x/decisions.md", "# Decisions and questions: 1-x\n");
        commitAll(repo, "chore: record a decision");
      }, "lapsed"],
      ["a commit that adds a round record", ({ repo }) => {
        const at = git(repo, "rev-parse", "HEAD").trim();
        write(repo, "agentory/threads/1-x/trail/rounds/round-2.md", roundRecord("# Review round 2: 1-x", `${at}, fixes ${at}..${at}`));
        commitAll(repo, "chore: record review round 2");
      }, "lapsed"],
      ["a merge of a base whose commits add and take back a file of the work item's directory alone", ({ repo }) => {
        git(repo, "checkout", "--quiet", "main");
        write(repo, "agentory/threads/1-x/notes.md", "notes\n");
        commitAll(repo, "docs: notes");
        git(repo, "rm", "--quiet", "agentory/threads/1-x/notes.md");
        git(repo, "commit", "--quiet", "-m", "revert: notes");
        git(repo, "checkout", "--quiet", "feature");
        git(repo, "merge", "--quiet", "--no-ff", "--no-edit", "main");
      }, "cleared"],
      ["two commits of which the second takes the first back", ({ repo }) => {
        write(repo, "x", "x, changed\n");
        commitAll(repo, "fix: x");
        write(repo, "x", "x\n");
        commitAll(repo, "revert: x");
      }, "lapsed"],
      ["a merge of a side line of the branch's own whose commits change a source file and take it back", ({ repo }) => {
        git(repo, "checkout", "--quiet", "-b", "side");
        write(repo, "x", "x, changed\n");
        commitAll(repo, "fix: x");
        write(repo, "x", "x\n");
        commitAll(repo, "revert: x");
        git(repo, "checkout", "--quiet", "feature");
        git(repo, "merge", "--quiet", "--no-ff", "--no-edit", "side");
      }, "lapsed"],
      ["a head with no inspection", () => undefined, null, { inspection: false }],
      ["a newest verdict block that reads withheld", () => undefined, null, { verdict: "withheld reason: x" }],
      ["a newest verdict block that reads undecided", () => undefined, null, { verdict: "undecided question: May it?" }],
      ["an inspection followed by a withheld verdict", ({ repo, gate }) => {
        write(repo, INSPECTION_AT, inspectionWith(git(repo, "show", `HEAD:${INSPECTION_AT}`), "1-x", 2, `${gate} against main`, "withheld reason: x"));
        commitAll(repo, "chore: record the inspector's verdict");
      }, null],
      ["an inspection with a line the reader refuses", ({ repo }) => {
        write(repo, INSPECTION_AT, git(repo, "show", `HEAD:${INSPECTION_AT}`).replace("Verdict: cleared\n", "Verdict: cleared\ngate: passed\n"));
        commitAll(repo, "chore: write a line the reader refuses");
      }, null],
      ["a branch reset to the commit before the inspection", ({ repo }) => git(repo, "reset", "--quiet", "--hard", "HEAD~1"), null],
      ["an inspection of a commit the head does not hold", ({ repo }) => {
        git(repo, "checkout", "--quiet", "-b", "aside", "main");
        write(repo, "aside.txt", "Aside\n");
        commitAll(repo, "feat: aside");
        const aside = git(repo, "rev-parse", "HEAD").trim();
        git(repo, "checkout", "--quiet", "feature");
        write(repo, INSPECTION_AT, inspectionWith(null, "1-x", 1, `${aside} against main`));
        commitAll(repo, "chore: record the inspector's verdict");
      }, "lapsed", { inspection: false }],
      ["an inspection of no commit of the repository", () => undefined, "lapsed", { target: "d".repeat(40) }],
    ];
    const answers = [];
    for (const [name, make, , given] of histories) {
      const made = await clearedHistory(given);
      make(made);
      const inspection = await workItemInspection(made.item, git(made.repo, "rev-parse", "HEAD").trim());
      answers.push([name, inspection?.state ?? null, check(made, "ready", false, false).exit]);
    }
    expect(answers).toEqual(histories.map(([name, , state]) => [name, state, state === "cleared" ? 0 : 1]));
  });
});
