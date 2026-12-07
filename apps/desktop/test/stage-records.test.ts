// layer: process
// The inspection's stage functions of `src/daemon/stage-records.ts`, called
// with no daemon on a repository whose records owe the inspection: the
// verdict Owlery writes or refuses (`recordVerdict`) and the inspector's
// prompt (`inspectionStage`). Each case gates a copy of the file's world
// with the records a chain commits, and starts no daemon. The inspection the
// daemon runs from `Daemon#startChain` stands in `chain-inspection.test.ts`,
// and the text of an inspection in `inspection-records.test.ts`.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { routingText } from "../src/daemon/chain/routing";
import { ChainStop } from "../src/daemon/chain/says";
import { type ChainBase, standingOf } from "../src/daemon/chain/standing";
import { stepOwed } from "../src/daemon/chain/step";
import { gateText } from "../src/daemon/inspection-records";
import { inspectionStage, recordVerdict } from "../src/daemon/stage-records";
import { closeFinding, commitFix, commitInspection, roundRecord, runSection, withOwleryLines } from "./chain-roles";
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
async function gated(before: (repo: string, main: string) => void = () => undefined, after: (repo: string) => void = () => undefined, records: (repo: string, main: string) => string = (repo, main) => commitInspection(repo, { workItem: NAME, branch: BRANCH, base: main, inspection: false }), from = builtWork) {
  const made = await from.copy(cleanups);
  const { repo } = made;
  before(repo, made.main);
  const gate = records(repo, made.main);
  after(repo);
  const place = { worktree: repo, branch: BRANCH, directory: join(repo, DIRECTORY) };
  const standing = await standingOf(repo, place.directory, head(repo), "main", "worktree");
  const step = stepOwed(standing);
  if (step.is !== "inspection") throw new Error(`the records owe ${step.is}, where the case reads an inspection`);
  const base: ChainBase = { named: "main", commit: made.main, reads: "main", branch: "main" };
  const { prompt, target } = await inspectionStage(place, standing, step, base);
  /** Owlery's record of the verdict the answer gives, a cleared section of the prompt's run where none is given, from the session and model given. */
  const verdict = (inspectedBy: string | null = "s-2", model: string | null = "owl-large", answer = runSection({ heading: `## Run ${String(step.run)}`, target })) => recordVerdict(place, standing, step, base, { answer, target, inspectedBy, model, version: VERSION });
  return { repo, main: made.main, gate, place, standing, step, base, prompt, target, verdict, section: (verdict = "cleared", confirms: readonly string[] = []) => runSection({ heading: `## Run ${String(step.run)}`, target }, verdict, confirms) };
}

/** The inspection as the branch's head holds it, or null where it holds none. */
const inspectionAt = (repo: string): string | null => (git(repo, "ls-tree", "-r", "--name-only", "HEAD").split("\n").includes(INSPECTION) ? git(repo, "show", `HEAD:${INSPECTION}`) : null);
/** Commits a file outside the work item's directory with the trailer lines given in the commit's body. */
const passWith = (repo: string, file: string, subject: string, trailers: string): void => {
  write(repo, file, `${subject}\n`);
  git(repo, "add", "--all");
  git(repo, "commit", "--quiet", "-m", subject, "-m", trailers);
};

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
    await expect(landed.verdict()).rejects.toThrow(new ChainStop(`the worktree's head moved during the inspection, from ${landed.standing.head.slice(0, 7)} to ${after.slice(0, 7)}, so the broad gate no longer holds at the head the inspector read`));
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

  it("names a fix pass's session that a commit written before the rename carries in the trailer `Seal-Built-By:`, which no commit can rewrite, beside one the trailer `IADD-Built-By:` names, in the order of their commits", async () => {
    const on = await gated((repo) => {
      passWith(repo, "earlier.txt", "fix: a pass recorded before the rename", "Seal-Built-By: s-8");
      passWith(repo, "later.txt", "fix: a pass recorded after the rename", "IADD-Built-By: s-9");
    });
    await on.verdict();
    expect(inspectionAt(on.repo)).toContain("\nVerdict: cleared\nbuilt-by: the session, s-8, s-9\ninspected-by: ");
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
