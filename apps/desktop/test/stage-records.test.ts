// layer: process
// The stage functions of `src/daemon/stage-records.ts`, called with no
// daemon on a repository whose records owe the broad gate or the
// inspection: the run of the gate Owlery commits or refuses (`recordGate`),
// the record of a check's failure it commits or refuses (`recordFailed`),
// the verdict Owlery writes or refuses (`recordVerdict`) and the inspector's
// prompt (`inspectionStage`), and the part of the branch that prompt hands the
// inspector after an inspection a later commit lapsed, and what a later
// inspection is started with to go on from the newest one. Each case gates a copy of the file's world
// with the records a chain commits, and starts no daemon. The gate and the
// inspection the daemon runs from `Daemon#startChain` stand in
// `chain-gate.test.ts` and `chain-inspection.test.ts`, and the text of an
// inspection in `inspection-records.test.ts`.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { promptText } from "../src/daemon/chain/prompts";
import { routingText } from "../src/daemon/chain/routing";
import { ChainStop } from "../src/daemon/chain/says";
import { type ChainBase, standingOf } from "../src/daemon/chain/standing";
import { stepOwed } from "../src/daemon/chain/step";
import { runnerLine } from "../src/daemon/chain/test-runner-lines";
import { gateText } from "../src/daemon/inspection-records";
import { failureRecordText } from "../src/daemon/gate-failure-record";
import { rejectedNoteSays } from "../src/daemon/gate-stage";
import { inspectionStage, recordFailed, recordGate, recordVerdict } from "../src/daemon/stage-records";
import { RESUMED_INSPECTION_LINE } from "../src/daemon/session-resume";
import { readDecisionRecord } from "../src/daemon/decision-record-text";
import { RAN_IN_WORKTREE, ranWhere } from "../src/daemon/gate-where";
import { BROAD_GATE } from "../src/shared/protocol-chain";
import { closeFinding, commitFix, commitGateRun, commitInspection, commitVerdict, gateRecord, roundRecord, runSection, withOwleryLines } from "./chain-roles";
import { BRANCH, commandWorld } from "./chain-command-run";
import { type Cleanups, DIRECTORY, HEADING, NAME, TODAY, TRAILER, VERSION, commitAll, commitsAfterMain, head, status, write } from "./chain-work-item";
import { git } from "./repositories";
import { world } from "./worlds";

const cleanups: Cleanups = [];
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** A repository on the branch `BRANCH` whose one commit after `main` is the build, with the records root on `main`, built once for the file. */
const builtWork = world(() => commandWorld());
/** The same repository whose records root sets no `Small change`, so a fix of one line is small by the defaults. */
const smallWork = world(() => commandWorld("true", null));

const INSPECTION = `${DIRECTORY}/inspection.md`;
const INSPECTION_COMMIT = { subject: "chore: record the inspector's verdict", body: TRAILER, paths: [INSPECTION] };

/**
 * A copy of the world `from`, the built one where none is given, with
 * `before` run on it, then the records `records` commits, the routing,
 * round 1 and the broad gate's run as a chain commits them where none is
 * given, with `after` run on it: the place, the standing at its head and the step it owes, which
 * is the inspection, the base the daemon reads the branch against, and the
 * target of the inspector's prompt.
 */
async function gated(before: (repo: string, main: string) => void = () => undefined, after: (repo: string) => void = () => undefined, records: (repo: string, main: string) => string | Promise<string> = (repo, main) => commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main, inspection: false }), from = builtWork) {
  const made = await from.copy(cleanups);
  const { repo } = made;
  before(repo, made.main);
  const gate = await records(repo, made.main);
  after(repo);
  const place = { worktree: repo, branch: BRANCH, directory: join(repo, DIRECTORY) };
  const standing = await standingOf(repo, place.directory, head(repo), "main", "worktree");
  const step = stepOwed(standing);
  if (step.is !== "inspection") throw new Error(`the records owe ${step.is}, where the case reads an inspection`);
  const base: ChainBase = { named: "main", commit: made.main, reads: "main", branch: "main" };
  const { prompt, target, mayResume } = await inspectionStage(place, standing, step, base);
  /** Owlery's record of the verdict the answer gives, a cleared section of the prompt's run where none is given, from the session and model given. */
  const verdict = (inspectedBy: string | null = "s-2", model: string | null = "owl-large", answer = runSection({ heading: `## Run ${String(step.run)}`, target })) => recordVerdict(place, standing, step, base, { answer, target, inspectedBy, model, version: VERSION });
  return { repo, main: made.main, gate, place, standing, step, base, prompt, target, mayResume, verdict, section: (verdict = "cleared", confirms: readonly string[] = []) => runSection({ heading: `## Run ${String(step.run)}`, target }, verdict, confirms) };
}

/** The inspection as the branch's head holds it, or null where it holds none. */
const inspectionAt = (repo: string): string | null => (git(repo, "ls-tree", "-r", "--name-only", "HEAD").split("\n").includes(INSPECTION) ? git(repo, "show", `HEAD:${INSPECTION}`) : null);
/** Commits a file outside the work item's directory with the trailer lines given in the commit's body. */
const passWith = (repo: string, file: string, subject: string, trailers: string): void => {
  write(repo, file, `${subject}\n`);
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", subject, "-m", trailers);
};

describe("the run of the broad gate Owlery commits (#54)", () => {
  const GATE = `${DIRECTORY}/trail/gate.md`;
  /** A copy of the built world whose branch holds the routing and round 1's record, as a chain commits them before its gate: the place, the base and the head the gate's command runs on. */
  const reviewed = async () => {
    const { repo, main } = await builtWork.copy(cleanups);
    write(repo, `${DIRECTORY}/routing.md`, routingText(NAME, BRANCH, TODAY));
    const routed = commitAll(repo, "chore: declare the work item's routing");
    write(repo, `${DIRECTORY}/trail/rounds/round-1.md`, roundRecord(HEADING(1), `${routed} against main`));
    const at = commitAll(repo, "chore: record review round 1");
    const place = { worktree: repo, branch: BRANCH, directory: join(repo, DIRECTORY) };
    return { repo, main, at, place, record: () => recordGate(place, { head: at, base: main, check: BROAD_GATE }) };
  };

  it("commits no run where the tree moved under a command that exited with 0: one that edited a tracked file, one that left an untracked file, and one during which a commit landed on the branch, each with a sentence that names the path or the two commits", async () => {
    const outside = "after the run the worktree holds a change no commit holds outside the work item's directory, at";
    for (const [move, path] of [[(repo: string) => writeFileSync(join(repo, "feature.txt"), "A greeting\nA parting\n"), "feature.txt"], [(repo: string) => write(repo, "left-behind.txt", ""), "left-behind.txt"]] as const) {
      const on = await reviewed();
      move(on.repo);
      await expect(on.record(), path).rejects.toThrow(new ChainStop(`${outside} ${path}`));
      expect([head(on.repo), existsSync(join(on.repo, GATE))], path).toEqual([on.at, false]);
    }
    const landed = await reviewed();
    git(landed.repo, "commit", "--quiet", "--allow-empty", "-m", "chore: land during the gate");
    const after = head(landed.repo);
    await expect(landed.record()).rejects.toThrow(new ChainStop(`the worktree's head moved during the run, from ${landed.at.slice(0, 7)} to ${after.slice(0, 7)}, so the command did not run on one commit`));
    expect([head(landed.repo), existsSync(join(landed.repo, GATE))]).toEqual([after, false]);
  });

  it("builds the run's record on the file as the head holds it, so a run block the worktree holds and no commit does is not committed with Owlery's", async () => {
    const on = await reviewed();
    write(on.repo, GATE, `${gateRecord(NAME, [[on.at, on.main]])}\nA run the person wrote by hand.\n`);
    await on.record();
    expect(commitsAfterMain(on.repo).at(-1)?.subject).toBe("chore: record the broad gate's run");
    expect([git(on.repo, "show", `HEAD:${GATE}`), readFileSync(join(on.repo, GATE), "utf8"), status(on.repo)]).toEqual([gateRecord(NAME, [[on.at, on.main]]), gateRecord(NAME, [[on.at, on.main]]), []]);
  });

  it("writes the note of a failure its check's pass rejected above the run's block, and above the sentence of an earlier run (H4 of #147)", async () => {
    const on = await reviewed();
    const note = rejectedNoteSays({ number: 1 });
    await recordGate(on.place, { head: on.at, base: on.main, check: BROAD_GATE, note, earlier: "An earlier run failed under load." });
    expect(git(on.repo, "show", `HEAD:${GATE}`)).toBe(gateText(null, NAME, { head: on.at, base: on.main }, `${note}\n\nAn earlier run failed under load.`));
    expect(git(on.repo, "show", `HEAD:${GATE}`)).toContain(`# Broad gate: ${NAME}\n\n${note}\n\nAn earlier run failed under load.\n\n${RAN_IN_WORKTREE}\n\n\`\`\`aicd\nrun: ${on.at} against ${on.main}\n`);
  });

  it("writes the paragraph of the processes the earlier run left directly below that run's sentence, and the paragraph of the processes this run left below its notes, above the paragraph of where the check ran (H2 of #602)", async () => {
    const on = await reviewed();
    const earlierLeft = "Once its command had ended, the earlier run left 1 process running: `sleep 1` (pid 8, running for 00:02, 0:00.00 of CPU).";
    const left = "Once its command had ended, the run below left 1 process running: `sleep 2` (pid 9, running for 00:01, 0:00.00 of CPU).";
    await recordGate(on.place, { head: on.at, base: on.main, check: BROAD_GATE, earlier: "An earlier run failed under load.", earlierLeft, notes: "A note.", left });
    expect(git(on.repo, "show", `HEAD:${GATE}`)).toBe(`# Broad gate: ${NAME}\n\nAn earlier run failed under load.\n\n${earlierLeft}\n\nA note.\n\n${left}\n\n${RAN_IN_WORKTREE}\n\n\`\`\`aicd\nrun: ${on.at} against ${on.main}\n\`\`\`\n`);
  });

  it("holds the paragraph of where a check ran in the record of decisions too where it names something, once over the runs that say the same, and again where a later run says something else, and in no such record where it names nothing (H5 of #2028)", async () => {
    const on = await reviewed();
    const decided = (): string[] => {
      const text = git(on.repo, "ls-tree", "--name-only", "HEAD", `${DIRECTORY}/decisions.md`) === "" ? "" : git(on.repo, "show", `HEAD:${DIRECTORY}/decisions.md`);
      return readDecisionRecord(text).decisions.filter(({ kind }) => kind === "local").map(({ decided: says }) => says);
    };
    const records = async (where: string): Promise<string[]> => {
      await recordGate(on.place, { head: head(on.repo), base: on.main, check: BROAD_GATE, where });
      return decided();
    };
    const [first, second] = [ranWhere("Files changed: `a`."), ranWhere("Files changed: `a` and `b`.")];
    const stood = decided();
    expect(await records(RAN_IN_WORKTREE)).toEqual(stood);
    expect(await records(first)).toEqual([...stood, first]);
    expect(await records(first)).toEqual([...stood, first]);
    expect(await records(second)).toEqual([...stood, first, second]);
    expect(status(on.repo)).toEqual([]);
  });
});

describe("the failure of a check Owlery commits (#147)", () => {
  const FAILURE = `${DIRECTORY}/trail/gate-failures/failure-2.md`;
  /** A copy of the built world whose branch holds the routing, as a chain commits it before its gate: the place and the head the gate's command failed on. */
  const failing = async () => {
    const { repo } = await builtWork.copy(cleanups);
    write(repo, `${DIRECTORY}/routing.md`, routingText(NAME, BRANCH, TODAY));
    const at = commitAll(repo, "chore: declare the work item's routing");
    const place = { worktree: repo, branch: BRANCH, directory: join(repo, DIRECTORY) };
    return { repo, at, place, record: () => recordFailed(place, { number: 2, check: "lint", head: at, exit: 3 }) };
  };

  it("commits the open failure record under the failure's number, with nothing the command printed, under its subject and the routing's trailer, and leaves a change the command made outside the work item's directory out of the commit (H1, S1)", async () => {
    const on = await failing();
    write(on.repo, "left-behind.txt", "");
    await on.record();
    expect(commitsAfterMain(on.repo).at(-1)).toEqual({ subject: "chore: record failure 2 of a check", body: TRAILER, paths: [FAILURE] });
    expect(git(on.repo, "show", `HEAD:${FAILURE}`)).toBe(failureRecordText({ workItem: NAME, number: 2, check: "lint", head: on.at, exit: 3 }));
    expect(status(on.repo)).toEqual(["?? left-behind.txt"]);
  });

  it("commits no failure record where a commit landed on the branch during the run, or where the record would not read, as for a code of 0", async () => {
    const landed = await failing();
    git(landed.repo, "commit", "--quiet", "--allow-empty", "-m", "chore: land during the gate");
    const after = head(landed.repo);
    await expect(landed.record()).rejects.toThrow(new ChainStop(`the worktree's head moved during the run, from ${landed.at.slice(0, 7)} to ${after.slice(0, 7)}, so the command did not run on one commit`));
    expect([head(landed.repo), existsSync(join(landed.repo, FAILURE))]).toEqual([after, false]);
    const passed = await failing();
    await expect(recordFailed(passed.place, { number: 2, check: "lint", head: passed.at, exit: 0 })).rejects.toThrow(ChainStop);
    expect(head(passed.repo)).toBe(passed.at);
  });
});

describe("the verdict Owlery writes (#54, #55)", () => {
  it("writes no verdict where the inspecting session built the work: an inspector whose session names the id a fix pass's commit carries is given no verdict block and no commit, and an inspector of another id is named beside the builders", async () => {
    const on = await gated((repo) => passWith(repo, "fix.txt", "fix: end the greeting", "IADD-Built-By: s-1"));
    const before = head(on.repo);
    await expect(on.verdict("s-1")).rejects.toThrow(new ChainStop("the inspecting session, s-1, is one of the sessions that built the work, and a session that built gives no verdict"));
    expect([head(on.repo), existsSync(join(on.repo, INSPECTION)), status(on.repo)]).toEqual([before, false, []]);
    await on.verdict("s-2");
    expect(inspectionAt(on.repo)).toContain("\nVerdict: cleared\nbuilt-by: the session, s-1\ninspected-by: s-2\nmodel: owl-large\nrules: owlery 0.0.2\nworkflow: owl-chain\ninspector: owl-chain\n```\n");
    expect(commitsAfterMain(on.repo).at(-1)).toEqual(INSPECTION_COMMIT);
    expect(status(on.repo)).toEqual([]);
  });

  it("writes no verdict where it cannot name who judged or who built: a session that named no id, one that named no model, and a routing whose implementer is a crafter on a branch no fix pass's commit names", async () => {
    const on = await gated();
    const before = head(on.repo);
    await expect(on.verdict(null)).rejects.toThrow(new ChainStop("its session named no id of its own, and a verdict names the session that inspected"));
    await expect(on.verdict("s-2", null)).rejects.toThrow(new ChainStop("its session named no model, and a verdict names the model that inspected"));
    expect([head(on.repo), existsSync(join(on.repo, INSPECTION)), status(on.repo)]).toEqual([before, false, []]);
    // The routing's commit is no path of the gate's input, so the inspection is owed on it with no gate before it.
    const crafted = await gated(undefined, (repo) => {
      write(repo, `${DIRECTORY}/routing.md`, routingText(NAME, BRANCH, TODAY).replace("| Implementation | the session |", "| Implementation | crafter |"));
      commitAll(repo, "chore: declare the work item's routing");
    });
    await expect(crafted.verdict()).rejects.toThrow(new ChainStop("no session is named as having built the work, and a verdict names one or more"));
    expect([inspectionAt(crafted.repo), existsSync(join(crafted.repo, INSPECTION)), status(crafted.repo)]).toEqual([null, false, []]);
  });

  it("writes no verdict where the tree moved under the inspector: a commit that landed on the branch during the inspection, and a file left outside the work item's directory, each with a sentence that names the two commits or the path", async () => {
    const landed = await gated();
    const after = commitFix(landed.repo);
    await expect(landed.verdict()).rejects.toThrow(new ChainStop(`the worktree's head moved during the inspection, from ${landed.standing.head.slice(0, 7)} to ${after.slice(0, 7)}, so the head the inspector read is no longer the branch's`));
    expect([inspectionAt(landed.repo), existsSync(join(landed.repo, INSPECTION))]).toEqual([null, false]);

    const left = await gated();
    write(left.repo, "notes.txt", "a note\n");
    await expect(left.verdict()).rejects.toThrow("the worktree holds a change no commit holds outside the work item's directory, at notes.txt");
    expect([inspectionAt(left.repo), existsSync(join(left.repo, INSPECTION)), commitsAfterMain(left.repo).at(-1)?.subject]).toEqual([null, false, "chore: record the broad gate's run"]);
  });

  it("counts no verdict but one a commit holds, and builds the inspection on the file as the head holds it: an inspection the worktree holds and no commit does leaves the inspection owed, and is not committed with Owlery's section", async () => {
    const withheld = await gated();
    await withheld.verdict("s-2", "owl-large", withheld.section("withheld reason: the changelog is missing"));
    const committed = inspectionAt(withheld.repo) ?? "";
    // An inspection of the gate's commit that the person wrote by hand, in the worktree alone.
    writeFileSync(join(withheld.repo, INSPECTION), `${committed}\n${withOwleryLines(runSection({ heading: "## Run 2", target: withheld.target }), "the session", "by-hand")}`);
    const place = withheld.place;
    const standing = await standingOf(withheld.repo, place.directory, head(withheld.repo), "main", "worktree");
    const step = stepOwed(standing);
    expect(step).toMatchObject({ is: "inspection", run: 2 });
    if (step.is !== "inspection") return;
    const { target } = await inspectionStage(place, standing, step, withheld.base);
    await recordVerdict(place, standing, step, withheld.base, { answer: runSection({ heading: "## Run 2", target }), target, inspectedBy: "s-3", model: "fake", version: VERSION });
    const now = inspectionAt(withheld.repo);
    expect(now).toBe(`${committed}\n${withOwleryLines(runSection({ heading: "## Run 2", target }), "the session", "s-3")}`);
    expect([readFileSync(join(withheld.repo, INSPECTION), "utf8"), status(withheld.repo)]).toEqual([now, []]);
  });

  it("writes no cleared verdict that leaves the finding a last fix pass small by count closed owed a confirmation unconfirmed, nor one whose confirms line names no finding of the last record closed fixed, and takes one that confirms it (S6)", async () => {
    const on = await gated(undefined, undefined, (repo, main) => {
      const record = `${DIRECTORY}/trail/rounds/round-1.md`;
      write(repo, `${DIRECTORY}/routing.md`, routingText(NAME, BRANCH, TODAY));
      const routed = commitAll(repo, "chore: declare the work item's routing");
      write(repo, record, roundRecord(HEADING(1), `${routed} against main`, [1]));
      commitAll(repo, "chore: record review round 1");
      closeFinding(repo, record, 1, `fixed ${commitFix(repo)}`);
      const passed = commitAll(repo, "chore: record the fix pass of round 1");
      write(repo, `${DIRECTORY}/trail/gate.md`, gateText(null, NAME, { head: passed, base: main }));
      commitAll(repo, "chore: record the broad gate's run");
      return passed;
    }, smallWork);
    expect(on.step).toMatchObject({ run: 1, owed: ["round-1#1"] });
    const before = head(on.repo);
    await expect(on.verdict("s-2", "owl-large", on.section())).rejects.toThrow("its verdict reads `cleared` and holds no `confirms:` line for `round-1#1`, which the prompt named as owed a confirmation");
    await expect(on.verdict("s-2", "owl-large", on.section("cleared", ["round-1#1", "round-1#2"]))).rejects.toThrow("its verdict block's `confirms: round-1#2` line names no finding of the last round record closed `fixed`");
    expect([head(on.repo), inspectionAt(on.repo), status(on.repo)]).toEqual([before, null, []]);
    await on.verdict("s-2", "owl-large", on.section("cleared", ["round-1#1"]));
    expect(inspectionAt(on.repo)).toMatch(/\nconfirms: round-1#1\nVerdict: cleared\nbuilt-by: the session\ninspected-by: s-2\n/u);
  });
});

describe("the verdict offered after the ceiling of rulings (#538)", () => {
  it("writes no `undecided` verdict where the inspection offered `cleared` and `withheld` alone, since the ceiling of rulings is past, and writes nothing of that run (scenario 15)", async () => {
    const on = await gated();
    const before = head(on.repo);
    await expect(recordVerdict(on.place, on.standing, on.step, on.base, { answer: on.section("undecided question: Does run 1 read the frame as the build does?"), target: on.target, inspectedBy: "s-2", model: "fake", version: VERSION, offersUndecided: false })).rejects.toThrow(new ChainStop("its verdict is `undecided`, and this inspection offered `cleared` and `withheld` alone, since the ceiling of rulings is past"));
    expect([head(on.repo), inspectionAt(on.repo), status(on.repo)]).toEqual([before, null, []]);
    await recordVerdict(on.place, on.standing, on.step, on.base, { answer: on.section("withheld reason: the changelog is missing"), target: on.target, inspectedBy: "s-2", model: "fake", version: VERSION, offersUndecided: false });
    expect(inspectionAt(on.repo)).toContain("\nVerdict: withheld reason: the changelog is missing\n");
  });
});

describe("the builders a verdict names (#54)", () => {
  it("names no session a verdict block cannot name, and gives the inspector the frame, the phase records, the changelog and the record of the issue the work item was picked from where the directory holds them: a trailer written by hand with a value of two words is passed over, and one with an id is taken", async () => {
    const on = await gated((repo) => {
      write(repo, `${DIRECTORY}/frame/design.md`, "# Design\n");
      write(repo, `${DIRECTORY}/trail/phases/phase-1.md`, "# Phase 1\n");
      write(repo, `${DIRECTORY}/changelog.md`, "- A greeting.\n");
      write(repo, `${DIRECTORY}/issue.md`, "# Issue #7: A greeting\n");
      git(repo, "add", "--all");
      git(repo, "commit", "--quiet", "-m", "chore: record the work item's frame and fragment", "-m", "IADD-Built-By: s-7\nIADD-Built-By: by hand, twice");
    });
    expect(on.prompt.shown).toContain(`- The broad gate's record: \`${DIRECTORY}/trail/gate.md\`\n- The frame: \`${DIRECTORY}/frame/\`\n- The phase records: \`${DIRECTORY}/trail/phases/\`\n- The changelog fragment: \`${DIRECTORY}/changelog.md\`\n- The issue the work item was picked from, as \`gh\` gave it at the work item's creation: \`${DIRECTORY}/issue.md\`\n`);
    await on.verdict("inspector-1");
    expect(inspectionAt(on.repo)).toContain("\nVerdict: cleared\nbuilt-by: the session, s-7\ninspected-by: inspector-1\nmodel: owl-large\n");
  });

  it("names as the builders of a work item whose routing names a crafter each build stage's session and the fix pass's, and no `the session`, and writes no verdict whose inspecting session built a phase (scenario 4 of #54)", async () => {
    const on = await gated((repo) => {
      passWith(repo, "part-1.txt", "feat: build part 1", "IADD-Built-By: b-1");
      passWith(repo, "part-2.txt", "feat: build part 2", "IADD-Built-By: b-2");
      passWith(repo, "fix.txt", "fix: end the greeting", "IADD-Built-By: f-1");
    }, (repo) => {
      write(repo, `${DIRECTORY}/routing.md`, routingText(NAME, BRANCH, TODAY).replace("| Implementation | the session |", "| Implementation | crafter |"));
      commitAll(repo, "chore: declare the work item's routing");
    });
    await expect(on.verdict("b-2")).rejects.toThrow(new ChainStop("the inspecting session, b-2, is one of the sessions that built the work, and a session that built gives no verdict"));
    expect(inspectionAt(on.repo)).toBeNull();
    await on.verdict("i-1");
    expect(inspectionAt(on.repo)).toContain("\nVerdict: cleared\nbuilt-by: b-1, b-2, f-1\ninspected-by: i-1\nmodel: owl-large\n");
  });

  it("names a fix pass's session that a commit carries in any of the trailers `Seal-Built-By:`, of a commit written before the rename, `IADD-Built-By:` and `AICD-Built-By:`, of a commit written under the method's new name, in the order of their commits (S4 of #1426)", async () => {
    const on = await gated((repo) => {
      passWith(repo, "earlier.txt", "fix: a pass recorded before the rename", "Seal-Built-By: s-8");
      passWith(repo, "later.txt", "fix: a pass recorded after the rename", "IADD-Built-By: s-9");
      passWith(repo, "newest.txt", "fix: a pass recorded under the new name", "AICD-Built-By: s-10");
    });
    await on.verdict();
    expect(inspectionAt(on.repo)).toContain("\nVerdict: cleared\nbuilt-by: the session, s-8, s-9, s-10\ninspected-by: ");
  });

  it("names no session of another work item whose fix pass's commit a rebase onto the base put on the branch's own line", async () => {
    const on = await gated((repo) => {
      git(repo, "checkout", "--quiet", "main");
      passWith(repo, "other.txt", "fix: another work item's fix pass", "IADD-Routing: 1795388600-other-work\nIADD-Built-By: s-other");
      git(repo, "checkout", "--quiet", BRANCH);
      git(repo, "rebase", "--quiet", "main");
    });
    await on.verdict();
    expect(inspectionAt(on.repo)).toContain("\nVerdict: cleared\nbuilt-by: the session\ninspected-by: ");
  });
});

/** The standing at the head of a repository, as a stage reads it. */
const readAt = (repo: string) => standingOf(repo, join(repo, DIRECTORY), head(repo), "main", "worktree");
/** Commits a clean round record for each verifying round the records owe, and a run of the broad gate where the gate is owed, until the inspection is owed, and gives the commit the last run of the gate names. */
async function toInspection(repo: string, main: string): Promise<string> {
  let gate = "";
  for (;;) {
    const step = stepOwed(await readAt(repo));
    if (step.is === "inspection") return gate;
    if (step.is === "round") {
      write(repo, `${DIRECTORY}/trail/rounds/round-${String(step.round)}.md`, roundRecord(HEADING(step.round), step.target));
      commitAll(repo, `chore: record review round ${String(step.round)}`);
    } else if (step.is === "gate") gate = commitGateRun(repo, { workItem: NAME, base: main });
    else throw new Error(`the records owe ${step.is}, where the case reads a round, a gate or the inspection`);
  }
}

describe("the base's commit in the verdict's target line (#1948)", () => {
  it("names beside the base's name the commit the base named when the records were read, in the prompt and in the verdict's block, and reads what the branch changed against that commit, though the base gained a commit the branch holds since (S6, H1)", async () => {
    // The branch holds another branch's commit, which the base gains only after the standing was read.
    const on = await gated((repo) => {
      git(repo, "checkout", "--quiet", "-b", "other", "main");
      write(repo, "other.txt", "Work of the other branch\n");
      commitAll(repo, "feat: the other work item's commit");
      git(repo, "checkout", "--quiet", BRANCH);
      git(repo, "merge", "--quiet", "--no-ff", "-m", "Merge other", "other");
    });
    const target = `${on.gate} against main@${on.main}`;
    expect([on.target, on.prompt.shown.includes(`- Your verdict's target line: \`target: ${target}\`\n`)]).toEqual([target, true]);
    expect(on.prompt.shown).toContain("\n- `other.txt`\n");
    git(on.repo, "branch", "--force", "main", "other");
    const after = await inspectionStage(on.place, on.standing, on.step, on.base);
    expect(after.target).toBe(target);
    expect(after.prompt.shown).toBe(on.prompt.shown);
    expect(after.prompt.diff).toBe(on.prompt.diff);
    await on.verdict();
    expect(inspectionAt(on.repo)).toContain(`\ntarget: ${target}\nVerdict: cleared\n`);
  });

  it("names the commit alone where round 1's record gives the base by a commit (H1)", async () => {
    const on = await gated(undefined, undefined, (repo, main) => {
      write(repo, `${DIRECTORY}/routing.md`, routingText(NAME, BRANCH, TODAY));
      const routed = commitAll(repo, "chore: declare the work item's routing");
      write(repo, `${DIRECTORY}/trail/rounds/round-1.md`, roundRecord(HEADING(1), `${routed} against ${main}`));
      const at = commitAll(repo, "chore: record review round 1");
      write(repo, `${DIRECTORY}/trail/gate.md`, gateText(null, NAME, { head: at, base: main }));
      commitAll(repo, "chore: record the broad gate's run");
      return at;
    });
    expect(on.target).toBe(`${on.gate} against ${on.main}`);
  });
});

describe("the part of the branch the inspector is handed (#516)", () => {
  it("gives the inspection after the newest verdict what it is started with to go on from that one's session: the session and the head it started on, and the prompt with the paths and the diff since the commit it read, where a new session after a withheld verdict is handed the branch's whole diff, each prompt naming the check the base names and the workflow the branch changed (#1795); and gives none to a first inspection and where the branch no longer holds the commit the verdict names, and one under a route with no review round (S7, S9 of #1794)", async () => {
    /** Commits run 1 with the verdict given on the gate's commit, then a repair of the changelog alone, which owes no round and no gate, and gives the commit run 1 names. */
    const repaired = (verdict: string, committed: { on: string; read: string }) => async (repo: string, main: string) => {
      committed.read = commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main, verdict });
      committed.on = git(repo, "rev-parse", "HEAD~1").trim();
      write(repo, `${DIRECTORY}/changelog.md`, "# Changelog\n");
      return commitAll(repo, "docs: write the changelog");
    };
    const withheld = { on: "", read: "" };
    const on = await gated(undefined, undefined, repaired("withheld reason: the changelog is missing", withheld));
    const since = `The branch changed these paths since \`${withheld.read}\`, the commit run 1 read:\n- \`${DIRECTORY}/changelog.md\`\n- \`${DIRECTORY}/inspection.md\`\n- \`${DIRECTORY}/trail/gate.md\`\n`;
    expect(on.mayResume?.earlier).toEqual({ kind: "inspection", session: on.standing.verdicts[0]!.inspectedBy, commit: withheld.on });
    expect(on.mayResume?.prompt.shown).toContain(since);
    expect(on.mayResume?.prompt.shown.split("\n")[2]).toBe(RESUMED_INSPECTION_LINE);
    expect(on.mayResume?.prompt.diff).not.toContain("diff --git a/feature.txt");
    expect(on.mayResume?.prompt.diff).toContain(`diff --git a/${DIRECTORY}/changelog.md`);
    expect(on.prompt.shown).toContain("\nThe branch changed these paths since it left its base:\n");
    expect(on.prompt.shown).not.toContain(RESUMED_INSPECTION_LINE);
    expect(on.prompt.diff).toContain("diff --git a/feature.txt");

    // After a cleared inspection a later commit lapsed, both sessions are handed what changed since its commit.
    const cleared = await gated(undefined, undefined, repaired("cleared", { on: "", read: "" }));
    expect(cleared.mayResume?.prompt).toEqual({ ...cleared.prompt, shown: cleared.prompt.shown.replace("\n\n", `\n\n${RESUMED_INSPECTION_LINE}\n`) });
    expect(cleared.prompt.shown).toContain("since the commit run 1 cleared:");

    // Both sessions are told which check answers for the suite, and what the branch changed that it may run from.
    const named = await gated(
      (repo) => {
        git(repo, "checkout", "--quiet", "main");
        const config = join(repo, "agentory/config.json");
        writeFileSync(config, `${JSON.stringify({ ...(JSON.parse(readFileSync(config, "utf8")) as object), "Test runner": "suite" }, null, 2)}\n`);
        commitAll(repo, "chore: name the check");
        git(repo, "checkout", "--quiet", BRANCH);
        write(repo, ".github/workflows/check.yml", "jobs: {}\n");
        commitAll(repo, "ci: change the check");
      },
      undefined,
      repaired("withheld reason: the changelog is missing", { on: "", read: "" }),
    );
    for (const { shown } of [named.prompt, named.mayResume!.prompt]) {
      expect(shown).toContain(runnerLine("suite", "agentory/config.json", `${DIRECTORY}/trail/gate.md`));
      expect(shown).toMatch(/they may hold the steps of the check `suite`,[^\n]*\n- `\.github\/workflows\/check\.yml`\n/u);
    }

    expect((await gated()).mayResume).toBeNull();
    // A verdict on a commit of another line, which the repository holds and the branch does not.
    const apart = await gated(undefined, undefined, (repo, main) => {
      commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main, inspection: false });
      const other = git(repo, "commit-tree", "-p", "HEAD", "-m", "a commit of another line", "HEAD^{tree}").trim();
      commitVerdict(repo, { workItem: NAME, verdict: "withheld reason: another line", at: other });
      write(repo, `${DIRECTORY}/changelog.md`, "# Changelog\n");
      return commitAll(repo, "docs: write the changelog");
    });
    expect(apart.standing.verdictCommit).not.toBeNull();
    expect(apart.mayResume).toBeNull();

    // Under a route with no review round, no round read the branch after the verdict.
    const straight = await gated(undefined, undefined, (repo, main) => {
      write(repo, `${DIRECTORY}/routing.md`, routingText(NAME, BRANCH, TODAY, null, { route: "inspection", destination: "stop", answered: TODAY }));
      commitAll(repo, "chore: declare the work item's routing");
      commitGateRun(repo, { workItem: NAME, base: main });
      commitVerdict(repo, { workItem: NAME, verdict: "withheld reason: the changelog is missing" });
      write(repo, `${DIRECTORY}/changelog.md`, "# Changelog\n");
      return commitAll(repo, "docs: write the changelog");
    });
    expect(straight.standing.rounds).toEqual([]);
    expect(straight.mayResume).not.toBeNull();
  });

  it("hands the inspector that follows a lapsed inspection the part that changed since the cleared commit: a commit after the inspection owes a verifying round on the commits after round 1's target and the gate, and the prompt names run 1 and its cleared commit and holds the paths that differ since that commit and no other path of the source", async () => {
    let cleared = "";
    const on = await gated(undefined, undefined, async (repo, main) => {
      cleared = commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main });
      const routed = git(repo, "rev-parse", `${cleared}~1`).trim();
      // A commit of a source file the branch did not change before the inspection lapses it.
      write(repo, "later.txt", "Said later\n");
      const lapsedBy = commitAll(repo, "feat: say more");
      // Round 1 read the commit of the routing, the one before the cleared commit, and round 2 reads the commits after it.
      expect(stepOwed(await readAt(repo))).toMatchObject({ is: "round", round: 2, target: `${lapsedBy}, fixes ${routed}..${lapsedBy}` });
      return toInspection(repo, main);
    });
    expect(on.step).toMatchObject({ run: 2, owed: [] });
    expect(on.target).toBe(`${on.gate} against main@${git(on.repo, "rev-parse", "main").trim()}`);
    const prompt = promptText(on.prompt);
    expect(prompt).toContain(`\n- The inspection this run follows: run 1 of \`${DIRECTORY}/inspection.md\` cleared \`${cleared}\`, and a commit after it lapsed that inspection\n`);
    // Git lists the paths in their order, and `agentory/` comes before `later.txt`.
    expect(prompt).toContain(`\nThe branch changed these paths since the commit run 1 cleared:\n- \`${DIRECTORY}/inspection.md\`\n- \`${DIRECTORY}/trail/gate.md\`\n- \`${DIRECTORY}/trail/rounds/round-2.md\`\n- \`later.txt\`\n\nTheir diff:\n\ndiff --git a/${DIRECTORY}/inspection.md b/${DIRECTORY}/inspection.md\n`);
    expect(prompt).toContain("\ndiff --git a/later.txt b/later.txt\n");
    // The branch changed `feature.txt` before the inspection, and nothing of it since.
    expect(prompt).not.toContain("- `feature.txt`");
    expect(prompt).not.toContain("diff --git a/feature.txt");
    // Round 2 read the branch after the cleared commit, so the inspection goes on from no earlier session (S10 of #1794).
    expect(on.mayResume).toBeNull();
    await on.verdict();
    expect(inspectionAt(on.repo)).toContain(`\n## Run 2\n`);
    expect(inspectionAt(on.repo)).toContain(`\ntarget: ${on.gate} against main@${git(on.repo, "rev-parse", "main").trim()}\nVerdict: cleared\n`);
  });

  it("hands the inspector the whole branch since its base where the commit the newest inspection names is no ancestor of the gate's commit: a rebase onto a base that gained a commit leaves the cleared commit off the branch", async () => {
    let cleared = "";
    const on = await gated(undefined, undefined, async (repo, main) => {
      cleared = commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main });
      git(repo, "checkout", "--quiet", "main");
      write(repo, "on-main.txt", "on main\n");
      commitAll(repo, "feat: on main");
      git(repo, "checkout", "--quiet", BRANCH);
      git(repo, "rebase", "--quiet", "main");
      expect(git(repo, "cat-file", "-t", cleared).trim()).toBe("commit");
      return toInspection(repo, main);
    });
    expect(on.step.run).toBe(2);
    const prompt = promptText(on.prompt);
    expect(prompt).not.toContain("The inspection this run follows");
    expect(prompt).toMatch(/\nThe branch changed these paths since it left its base:\n(?:- `[^`\n]+`\n)*- `feature\.txt`\n/u);
    expect(prompt).toMatch(/\nTheir diff:\n\n(?:[^\n]*\n)*?diff --git a\/feature\.txt b\/feature\.txt\n/u);
    expect(prompt).not.toContain("on-main.txt");
  });
});
