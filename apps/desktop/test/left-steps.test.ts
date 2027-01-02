// layer: process
// Which changes of a work item's `decisions.md` leave its inspection, and the
// broad gate's run where the gate's input holds the records, standing: a
// verdict's commit that adds the steps its inspector left, and a commit that
// marks steps taken. Each history is a branch with the records Owlery's own
// code writes, read at its head by the pull request check, as GitHub runs it,
// whose rule is `pr-check/lib/left_steps.py`, and by the daemon, whose rule is
// `src/daemon/left-steps.ts`, and the two give one answer (`arms`). A mark
// made by hand is the same bytes as one Owlery writes, so the marks here stand
// for both. The chain the daemon runs over a step and a mark stands in
// `chain-left-steps.test.ts`.
import { spawnSync } from "node:child_process";
import { chmodSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { lapseOf } from "../src/daemon/build-stages";
import { metFindingsOf } from "../src/daemon/chain/met-findings";
import { standingOf } from "../src/daemon/chain/standing";
import { closingRecord, gateHolds, stepOwed } from "../src/daemon/chain/step";
import { RECORD_FILE, changedRecord, writeRecord } from "../src/daemon/decision-record";
import { readDecisionRecord, withAnswer, withDecision, withQuestion, withReversal, withStep, withStepTaken } from "../src/daemon/decision-record-text";
import { backRecords, commitMarks } from "../src/daemon/inspection-sheet-records";
import { inspectionAt } from "../src/daemon/inspection-state";
import { stepsChange } from "../src/daemon/left-steps";
import { commitInspection, commitVerdict, inspectionWith, metBlock } from "./chain-roles";
import { bytecode, check, cleanups, commitAll, rootedBuild, runsTheCheck, write } from "./pr-check-cases";
import { DIRECTORY, merge, on, under } from "./pr-check-lapses";
import { PR_CHECK_LIB } from "./record-texts";
import { git } from "./repositories";
import { world } from "./worlds";

runsTheCheck(__filename);

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The branch `feature` of `repo`, whose newest gate run names `gate`, the commit an inspector is about to read. */
interface Made {
  base: string;
  repo: string;
  gate: string;
}

const F = "```";
const RECORD = `${DIRECTORY}/${RECORD_FILE}`;
const INSPECTION = `${DIRECTORY}/inspection.md`;

const textOf = (repo: string, path = RECORD): string => readFileSync(join(repo, path), "utf8");
/** Writes the record of decisions in the worktree through the daemon's writer, uncommitted. */
const record = (repo: string, ...changes: ((text: string) => string)[]): void => void writeRecord(repo, join(repo, DIRECTORY), (text) => changes.reduce((held, change) => change(held), text));
/** The text with one passage of it, which it holds once, written as another. */
const swapped = (text: string, from: string, to: string): string => {
  if (text.split(from).length !== 2) throw new Error(`the text does not hold ${JSON.stringify(from)} once`);
  return text.replace(from, () => to);
};
/** Rewrites one passage of a record by hand, uncommitted. */
const byHand = (repo: string, from: string, to: string, path = RECORD): void => write(repo, path, swapped(textOf(repo, path), from, to));
const commit = (repo: string): void => commitAll(repo, "chore: change the record of decisions");

const step = (by: string | null, does = "File the follow-up issue.") => (text: string): string => withStep(text, { does, how: "In the tracker.", grounds: "The run opens no issue.", by });
const decided = (text: string): string => withDecision(text, { kind: "local", decided: "The greeting is short.", grounds: "The issue says so.", by: "crafter" });
const taken = (id: number) => (text: string): string => withStepTaken(text, id);
const answered = (text: string): string => withAnswer(text, 3, "Yes.");
const reversed = (text: string): string => withReversal(text, 1, "Make it long.");

/** A step of the inspector's as Owlery writes its block. */
const LEFT = [`${F}aicd`, "step: 5", "does: File it.", "how: In the tracker.", "grounds: The run opens no issue.", "by: inspector", "state: left", F, ""].join("\n");

/** Commits the inspector's verdict of `gate` with whatever the worktree holds, after the changes of the record given. */
const verdict = ({ repo, gate }: Made, changes: ((text: string) => string)[] = [], word?: string): void => {
  if (changes.length > 0) record(repo, ...changes);
  commitVerdict(repo, { workItem: "1-x", at: gate, ...(word === undefined ? {} : { verdict: word }) });
};
/** Commits the changes of the record given, alone. */
const later = ({ repo }: Made, ...changes: ((text: string) => string)[]): void => {
  record(repo, ...changes);
  commit(repo);
};

/** Commits the text `from` gives of the record, and names that commit in the gate's record, so an inspector is about to read it. */
const gatedWith = (made: Made, from: (text: string) => string | Buffer): Made => {
  const { repo } = made;
  writeFileSync(join(repo, RECORD), from(textOf(repo)));
  commit(repo);
  const gate = git(repo, "rev-parse", "HEAD").trim();
  byHand(repo, `run: ${made.gate}`, `run: ${gate}`, `${DIRECTORY}/trail/gate.md`);
  commitAll(repo, "chore: record the broad gate's run");
  return { ...made, gate };
};

/** A branch gated at its head, whose `Check inputs` selects every path for the broad gate, so the gate's arm reads the records too; `holds` writes its record of decisions, or none, and `runner` the base's `Test runner`. */
const gatedBuild = (holds: ((text: string) => string)[], runner: { "Test runner"?: string } = {}) => (): Made => {
  const made = rootedBuild();
  const { repo } = made;
  write(repo, "agentory/config.json", `${JSON.stringify({ "Commit and pull request language": "English", "Record language": "English", "Broad gate": "true", "Check inputs": { "Broad gate": ["."] }, ...runner }, null, 2)}\n`);
  commitAll(repo, "chore: the gate reads every path");
  git(repo, "checkout", "--quiet", "-b", "feature");
  write(repo, "x", "x\n");
  commitAll(repo, "feat: x");
  if (holds.length > 0) {
    write(repo, `${DIRECTORY}/routing.md`, "");
    record(repo, ...holds);
    commit(repo);
  }
  const gate = commitInspection(repo, { workItem: "1-x", branch: "feature", base: git(repo, "rev-parse", "main").trim(), inspection: false });
  return { ...made, gate };
};

/** The blocks of a record: decision 1, a step 2 the crafter left, a question 3 and a step 4 with no name. */
const BLOCKS = [decided, step("crafter"), (text: string) => withQuestion(text, { asks: "May the run push?", grounds: "No document says." }), step(null, "Turn the flag on.")];
/** A record whose question the person has answered, so the daemon's order owes nothing at a cleared head. */
const held = world(gatedBuild([...BLOCKS, answered]));
/** The same record as `held`, on a base that names the check of GitHub's that runs the suite, so the inspection is owed on the newest commit outside the closing records. */
const runs = world(gatedBuild([...BLOCKS, answered], { "Test runner": "suite" }));
/** The same record with its question open, for a history that answers it. */
const asked = world(gatedBuild(BLOCKS));
/** No record of decisions. */
const none = world(gatedBuild([]));

/** The check's exit and its lines on the gate's record and the inspection. */
function read(made: Made): { exit: number | null; lines: string[] } {
  const { exit, output } = check(made, "ready", false, false);
  if (output.includes("Traceback (most recent call last)")) throw new Error(`the check ended in an exception: ${output}`);
  return { exit, lines: output.split("\n").filter((line) => /^agentory\/threads\/[^/]+\/(?:trail\/gate|inspection)\.md:/u.test(line)) };
}

/** The standing the daemon's chain reads at the head of the branch, with what the branch's head holds of the record of decisions. */
const standing = ({ repo }: Pick<Made, "repo">) => standingOf(repo, join(repo, DIRECTORY), git(repo, "rev-parse", "HEAD").trim(), "main", "head");
/** The inspection the daemon reads at the head. */
const inspected = ({ repo }: Pick<Made, "repo">) => inspectionAt(repo, join(repo, DIRECTORY), git(repo, "rev-parse", "HEAD").trim(), "main", ["main"]);

/** What the daemon says of the head's gate run and of its cleared inspection: whether each stands, or the first path that owes it again. */
async function daemonArms(made: Made): Promise<{ gate: string; inspection: string | null }> {
  const [read, at] = await Promise.all([standing(made), inspected(made)]);
  const open = (paths: (string | null)[]): string => paths.find((path) => path === null || !closingRecord(path, DIRECTORY)) ?? "stands";
  const both = { gate: gateHolds(read) ? "stands" : open(read.sinceGate), inspection: read.sinceCleared === null ? null : open(read.sinceCleared.map(({ path }) => path)) };
  if (both.inspection === null) expect(at).toBeNull();
  else expect([at?.state, at?.why?.includes(`\`${both.inspection}\``) ?? false]).toEqual(both.gate === "stands" && both.inspection === "stands" ? ["cleared", false] : ["lapsed", both.inspection !== "stands"]);
  return both;
}

/** What the check and the daemon both say of the head: whether the gate's run and the inspection stand, or the path each names as changed after its commit. An inspection with no verdict is none to the daemon, and the check's own sentence. */
async function arms(made: Made): Promise<{ gate: string; inspection: string }> {
  const check = checkArms(made);
  const daemon = await daemonArms(made);
  expect({ ...daemon, inspection: daemon.inspection ?? check.inspection }).toEqual(check);
  expect(daemon.inspection === null).toBe(check.inspection.includes("no verdict block"));
  return check;
}

/** What each arm of the check says of the head: whether it stands, or the path it names as changed after its commit. */
function checkArms(made: Made): { gate: string; inspection: string } {
  const { exit, lines } = read(made);
  const said = (file: string): string => {
    const line = lines.find((each) => each.includes(`/${file}:`));
    if (line === undefined) return "stands";
    // Each sentence of the two arms names the path that moved right before "changed after", or after "changed" or "touches".
    const path = /`([^`]+)` changed after|(?:changed|touches) `([^`]+)`/u.exec(line);
    return path?.[1] ?? path?.[2] ?? line;
  };
  const both = { gate: said("trail/gate.md"), inspection: said("inspection.md") };
  expect(exit).toBe(both.gate === "stands" && both.inspection === "stands" ? 0 : 1);
  return both;
}

const STANDS = { gate: "stands", inspection: "stands" };
const LAPSED = { gate: RECORD, inspection: RECORD };

/** `held` or `none`, copied, with the history `make` commits on it, read by both readers. */
async function after(from: typeof held, make: (made: Made) => void): Promise<{ gate: string; inspection: string }> {
  const made = await from.copy(cleanups);
  make(made);
  expect(git(made.repo, "status", "--porcelain")).toBe("");
  return arms(made);
}

describe("a change of decisions.md that leaves the inspection and the gate's run standing", () => {
  it.each<[string, typeof held, (made: Made) => void]>([
    ["a cleared verdict whose commit adds the step its inspector left (S1, S2)", held, (made) => verdict(made, [step("inspector")])],
    ["a cleared verdict whose commit adds a step for each finding its inspector met outside the work, one to file, one kept and one whose block does not read, whose marks follow (#2015 S6)", held, (made) => {
      const { steps } = metFindingsOf([metBlock("The archive loses a line.", "loses"), metBlock("The list scrolls to its top.", "convenience"), metBlock("The banner stays.", "minor")].join("\n"), "inspector");
      verdict(made, steps.map((each) => (text: string) => withStep(text, { ...each, by: "inspector" })));
      later(made, taken(6));
      expect(readDecisionRecord(textOf(made.repo)).steps.slice(-3).map(({ state }) => state)).toEqual(["left", "taken", "left"]);
    }],
    ["a cleared verdict whose commit adds two steps and opens the record of decisions with them", none, (made) => verdict(made, [step("inspector"), step("inspector", "Tell the team.")])],
    ["a mark of a step another role left before the verdict, one of a step that names no role, and one of the inspector's own (S6)", held, (made) => {
      verdict(made, [step("inspector")]);
      later(made, taken(2));
      later(made, taken(4), taken(5));
    }],
    ["a verdict's commit that carries a mark and adds the inspector's step", held, (made) => verdict(made, [taken(2), step("inspector")])],
    ["a step and a mark in a record whose lines end in a carriage return and a line feed", held, (made) => {
      verdict(gatedWith(made, (text) => text.replaceAll("\n", "\r\n")), [step("inspector")]);
      later(made, taken(2));
      expect(git(made.repo, "show", `HEAD:${RECORD}`)).toContain("state: taken\r\n");
    }],
    ["a cleared verdict whose commit adds a step, below a section that left a fence open in a list, which a fence of its own prose would end (S39 of #2237)", held, (made) => {
      const { repo, gate } = made;
      verdict(made, [], "withheld reason: the greeting has no end");
      write(repo, INSPECTION, textOf(repo, INSPECTION).replace(/^```(?:iadd|aicd)$/mu, (opener) => `- \`\`\`\`md\n  a\n${opener}`));
      commitAll(repo, "docs: note the inspection");
      record(repo, step("inspector"));
      write(repo, INSPECTION, inspectionWith(textOf(repo, INSPECTION), "1-x", 2, `${gate} against main`).replace("## Run 2\n", "## Run 2\n\n````\na\n````\n"));
      commitAll(repo, "chore: record the inspector's verdict");
    }],
    ["a mark on a side branch whose merge keeps the first parent's text", held, (made) => {
      const { repo } = made;
      verdict(made);
      git(repo, "branch", "side");
      on(repo, "side", () => record(repo, taken(2)));
      merge(repo, "side", ["-s", "ours"]);
    }],
    ["a merge of the base after the step and the mark, whose resolution git made (S8)", held, (made) => {
      verdict(made, [step("inspector")]);
      later(made, taken(5));
      // The base's commit changes nothing, so the gate's arm finds no path of its own that moved.
      git(made.repo, "checkout", "--quiet", "main");
      git(made.repo, "commit", "--quiet", "--allow-empty", "-m", "chore: the base moves");
      git(made.repo, "checkout", "--quiet", "feature");
      merge(made.repo, "main");
    }],
  ])("%s", async (_name, from, make) => {
    expect(await after(from, make)).toEqual(STANDS);
  });

  it("a withheld verdict whose commit adds a step is refused for its word alone, and not as behind the head (S3)", async () => {
    const made = await held.copy(cleanups);
    verdict(made, [step("inspector")], "withheld reason: the greeting has no end");
    const { exit, lines } = read(made);
    expect(exit).toBe(1);
    expect(lines).toEqual([expect.stringContaining("the inspector's verdict reads `Verdict: withheld reason: the greeting has no end`")]);
  });

  it.each(["withheld reason: the greeting has no end", "undecided question: does the greeting need an end?"])("the daemon owes after a verdict that reads `%s` and adds a step what it owes after one that adds none, on the same commit (S3)", async (word) => {
    const [bare, left] = [await held.copy(cleanups), await held.copy(cleanups)];
    verdict(bare, [], word);
    verdict(left, [step("inspector")], word);
    const owed = [await standing(bare), await standing(left)];
    expect(owed.map((read) => [stepOwed(read), read.inspected])).toEqual(owed.map(() => [expect.objectContaining({ is: "inspection", commit: left.gate, run: 2 }), left.gate]));
  });

  it.each(["withheld reason: the greeting has no end", "undecided question: does the greeting need an end?"])("where the base names a check in `Test runner`, a verdict that reads `%s` and adds a step leaves the next inspection owed on the commit it read (S3)", async (word) => {
    const made = await runs.copy(cleanups);
    verdict(made, [step("inspector")], word);
    const read = await standing(made);
    expect([read.testRunner, read.inspected]).toEqual(["suite", made.gate]);
  });

  it("where the head's gate record names a commit the repository does not hold, the daemon says the gate is owed after the verdict and its step, and names no change of the record of decisions", async () => {
    const made = await held.copy(cleanups);
    verdict(made, [step("inspector")]);
    byHand(made.repo, `run: ${made.gate}`, `run: ${"0123456789".repeat(4)}`, `${DIRECTORY}/trail/gate.md`);
    commitAll(made.repo, "chore: record the broad gate's run");
    expect(await inspected(made)).toMatchObject({ state: "lapsed", why: expect.stringMatching(/^The broad gate/u) as string });
  });

  it.each<[string, string, (made: Made) => void]>([
    ["source", "y", ({ repo }) => write(repo, "y", "y\n")],
    ["a decision", RECORD, ({ repo }) => record(repo, decided)],
  ])("a commit of %s after the verdict and its step lapses the inspection, and the daemon names that commit, and never the verdict's, as the one that lapsed it and the one the next inspection is owed on (S9)", async (_name, path, change) => {
    const made = await held.copy(cleanups);
    const { repo, gate } = made;
    verdict(made, [step("inspector")]);
    change(made);
    commitAll(repo, "feat: a change");
    const lapse = { commit: git(repo, "rev-parse", "HEAD").trim(), subject: "feat: a change" };
    later(made, taken(5));
    const read = await standing(made);
    const at = await inspected(made);
    expect(at).toMatchObject({ state: "lapsed", why: expect.stringContaining(`\`${path}\``) as string });
    expect([read.inspected, await lapseOf(repo, read)]).toEqual([lapse.commit, { run: 1, commit: gate, commits: [lapse] }]);
    const directory = join(repo, DIRECTORY);
    expect((await backRecords(repo, directory, read.head, at)).lapsedBy).toEqual(lapse);
    expect((await commitMarks(repo, directory, read.head, at)).filter(({ by }) => by === "lapse")).toEqual([{ commit: lapse.commit, by: "lapse" }]);
    // The inspection that follows clears that commit, with a step of its own, and the sheet's earlier inspection keeps the commit that lapsed it.
    byHand(repo, `run: ${gate}`, `run: ${lapse.commit}`, `${DIRECTORY}/trail/gate.md`);
    commitAll(repo, "chore: record the broad gate's run");
    verdict({ ...made, gate: lapse.commit }, [step("inspector", "Tell the team.")]);
    expect(await arms(made)).toEqual(STANDS);
    expect((await backRecords(repo, directory, git(repo, "rev-parse", "HEAD").trim(), await inspected(made))).earlier).toMatchObject([{ run: 1, commit: gate, lapsedBy: lapse }]);
  });
});

/** Has the branch hold the verdict of `gate` with no step, then `make`. */
const cleared = (make: (made: Made) => void) => (made: Made): void => {
  verdict(made);
  make(made);
};

describe("any other change of decisions.md after the inspected commit lapses the inspection and the gate's run", () => {
  it.each<[string, (made: Made) => void]>([
    // S4: a later commit.
    ["a decision", cleared((made) => later(made, decided))],
    ["an answer", cleared((made) => later(made, answered))],
    ["a reversal", cleared((made) => later(made, reversed))],
    ["a step put back to left", (made) => {
      verdict(gatedWith(made, taken(2)));
      byHand(made.repo, "state: taken", "state: left");
      commit(made.repo);
    }],
    ["a step's words", cleared((made) => {
      byHand(made.repo, "Turn the flag on.", "Turn the flag off.");
      commit(made.repo);
    })],
    ["a new step that reads as the inspector's, with no verdict", cleared((made) => later(made, step("inspector")))],
    ["the record removed", cleared((made) => {
      rmSync(join(made.repo, RECORD));
      commit(made.repo);
    })],
    // S5: the verdict's own commit.
    ["a decision beside the inspector's step in the verdict's commit", (made) => verdict(made, [decided, step("inspector")])],
    ["an answer beside it", (made) => verdict(made, [answered, step("inspector")])],
    ["a reversal beside it", (made) => verdict(made, [reversed, step("inspector")])],
    ["another role's step in the verdict's commit", (made) => verdict(made, [step("crafter")])],
    ["the inspector's step with a verdict that takes the place of an earlier one", (made) => {
      verdict(made);
      const before = textOf(made.repo, INSPECTION);
      record(made.repo, step("inspector"));
      write(made.repo, INSPECTION, before.replace("## Run 1", "## Run 2").replace("model: fake", "model: another"));
      commit(made.repo);
    }],
    ["the inspector's step with a verdict above the earlier one", (made) => {
      verdict(made);
      const section = textOf(made.repo, INSPECTION).split("## Run 1")[1] ?? "";
      record(made.repo, step("inspector"));
      byHand(made.repo, "## Run 1", `## Run 0${section.replace("model: fake", "model: another")}\n## Run 1`, INSPECTION);
      commit(made.repo);
    }],
    ["the inspector's step with two verdicts more", (made) => {
      const { repo, gate } = made;
      record(repo, step("inspector"));
      verdict(made);
      write(repo, INSPECTION, `${textOf(repo, INSPECTION)}\n${textOf(repo, INSPECTION).split("\n").slice(2).join("\n").replace("## Run 1", "## Run 2")}`);
      git(repo, "add", "--all");
      git(repo, "commit", "--quiet", "--amend", "--no-edit");
      expect(textOf(repo, INSPECTION).split(`target: ${gate}`)).toHaveLength(3);
    }],
    // S12: a mark with another change beside it.
    ["a mark with a decision", cleared((made) => later(made, taken(2), decided))],
    ["a mark with an answer", cleared((made) => later(made, taken(2), answered))],
    ["a mark with a reversal", cleared((made) => later(made, taken(2), reversed))],
    ["a mark with a step no commit held", cleared((made) => later(made, taken(2), step("inspector")))],
    ["a mark in a file whose lines all gain a carriage return", cleared((made) => {
      record(made.repo, taken(2));
      write(made.repo, RECORD, textOf(made.repo).replaceAll("\n", "\r\n"));
      commit(made.repo);
    })],
    ["a mark in a file that becomes one a shell can run", cleared((made) => {
      record(made.repo, taken(2));
      chmodSync(join(made.repo, RECORD), 0o755);
      commit(made.repo);
    })],
    ["a file that becomes one a shell can run, after a mark", cleared((made) => {
      later(made, taken(2));
      chmodSync(join(made.repo, RECORD), 0o755);
      commit(made.repo);
    })],
    ["a mark, then a decision, then the mark of another step", cleared((made) => {
      later(made, taken(2));
      later(made, decided);
      later(made, taken(4));
    })],
    ["a merge of a side branch whose resolution writes a decision", (made) => {
      const { repo } = made;
      verdict(made, [step("inspector")]);
      git(repo, "branch", "side", "HEAD~1");
      on(repo, "side", () => write(repo, `${DIRECTORY}/trail/refusals.md`, "# Refused calls: 1-x\n"));
      merge(repo, "side", [], () => record(repo, decided));
    }],
    ["a merge that brings a mark made on a side branch", (made) => {
      const { repo } = made;
      verdict(made);
      git(repo, "branch", "side");
      on(repo, "side", () => record(repo, taken(2)));
      merge(repo, "side");
    }],
    ["a mark after a side branch's decision, whose merge keeps the first parent's text", (made) => {
      const { repo } = made;
      verdict(made);
      git(repo, "branch", "side");
      on(repo, "side", () => record(repo, decided));
      merge(repo, "side", ["-s", "ours"]);
      later(made, taken(2));
    }],
    ["a mark after a decision that the base has taken since the verdict", cleared((made) => {
      later(made, decided);
      git(made.repo, "branch", "--force", "main", "HEAD");
      later(made, taken(2));
    })],
    ["a mark in a file that holds a byte that is no UTF-8", (made) => {
      const next = gatedWith(made, (text) => Buffer.concat([Buffer.from(text), Buffer.from([0xff, 0x0a])]));
      verdict(next);
      const text = readFileSync(join(made.repo, RECORD), "latin1");
      writeFileSync(join(made.repo, RECORD), text.replace("state: left", "state: taken"), "latin1");
      commit(made.repo);
    }],
  ])("%s", async (_name, make) => {
    expect(await after(asked, make)).toEqual(LAPSED);
  });

  it.each<[string, (made: Made) => void]>([
    ["a decision before the inspector's step", (made) => verdict(made, [decided, step("inspector")])],
    ["the inspector's step as the target of a link, which is no file", (made) => {
      symlinkSync(LEFT, join(made.repo, RECORD));
      verdict(made);
    }],
    ["the inspector's step in a commit that adds no verdict", cleared((made) => later(made, step("inspector")))],
  ])("a record the commit creates with %s", async (_name, make) => {
    expect(await after(none, make)).toEqual(LAPSED);
  });

  it("the inspector's step beside an inspection that holds no verdict owes the gate's run again", async () => {
    const { gate, inspection } = await after(held, ({ repo }) => {
      record(repo, step("inspector"));
      write(repo, INSPECTION, "# Inspection: 1-x\n");
      commit(repo);
    });
    expect(gate).toBe(RECORD);
    expect(inspection).toContain("no verdict block");
  });

  it("a decision that a later commit takes back leaves the inspection, whose file is the same at both ends, and not the run whose input a commit changed, as before", async () => {
    expect(await after(held, cleared((made) => {
      later(made, decided);
      git(made.repo, "revert", "--no-edit", "HEAD");
    }))).toEqual({ gate: RECORD, inspection: "stands" });
  });

  it("a merge made on another branch, whose first parent does not hold the inspected commit, carries no other text of the record past the mark (S8)", async () => {
    // `side` holds the record without the decision the branch was inspected with, and the merge keeps that text, its first parent's.
    const made = await held.copy(cleanups);
    const { repo } = made;
    git(repo, "branch", "side", made.gate);
    const next = gatedWith(made, decided);
    verdict(next, [step("inspector")]);
    const kept = git(repo, "rev-parse", "HEAD").trim();
    git(repo, "checkout", "--quiet", "side");
    git(repo, "merge", "--quiet", "--no-ff", "--no-commit", "feature");
    git(repo, "checkout", made.gate, "--", RECORD);
    git(repo, "commit", "--quiet", "--no-edit");
    git(repo, "branch", "--force", "feature");
    git(repo, "checkout", "--quiet", "feature");
    expect(git(repo, "rev-parse", "HEAD^2").trim()).toBe(kept);
    expect(await arms(next)).toEqual(LAPSED);
  });

  it("a git that refuses the question H1 asks has the change judged as any other change (S10)", async () => {
    const made = await held.copy(cleanups);
    verdict(made, [step("inspector")]);
    expect(await arms(made)).toEqual(STANDS);
    // Over this history both readers ask `cat-file blob` of the two records this rule reads and of no other file.
    await under(made, '[ "$a" = blob ] && exit 128', async () => expect(await arms(made)).toEqual(LAPSED));
  });
});

/** How `main` takes the earlier part: `a join` is a squash whose earlier commits the later branch merges once, with no file changed (`docs/roadmap.md`). */
type Taken = "a squash" | "a merge commit" | "a join";

/** Clears `feature` with a step of its inspector's, has `main` take it as `how` says, and cuts the later part from `main` under the same name; `joined` merges the earlier commits into it as a session's join does. */
const laterPart = (made: Made, how: Taken): { joined: () => void } => {
  const { repo } = made;
  verdict(made, [step("inspector")]);
  const earlier = git(repo, "rev-parse", "HEAD").trim();
  git(repo, "checkout", "--quiet", "main");
  if (how === "a merge commit") merge(repo, "feature");
  else {
    git(repo, "merge", "--quiet", "--squash", "feature");
    git(repo, "commit", "--quiet", "-m", "feat: the earlier part");
  }
  const squash = git(repo, "rev-parse", "HEAD").trim();
  git(repo, "checkout", "--quiet", "-B", "feature");
  return { joined: () => merge(repo, git(repo, "commit-tree", `${squash}^{tree}`, "-p", squash, "-p", earlier, "-m", "chore: join the earlier part's commits").trim()) };
};

describe("a later part of a work item whose earlier part, with its inspector's step, the base has taken (#1824)", () => {
  it.each<Taken>(["a squash", "a merge commit", "a join"])("keeps its own inspection past the step that inspector left and past a mark of the earlier part's step and of its own, where the base took the earlier part by %s", async (how) => {
    expect(await after(held, (made) => {
      const { joined } = laterPart(made, how);
      if (how === "a join") joined();
      verdict(gatedWith(made, decided), [step("inspector", "Tell the team.")]);
      later(made, taken(5));
      later(made, taken(2), taken(7));
      expect(textOf(made.repo, INSPECTION).match(/^## Run \d+$/gmu)).toEqual(["## Run 1", "## Run 2"]);
    })).toEqual(STANDS);
  });

  it("owes an inspection of its own after a mark, where it holds the inspected commit through the base's merge alone", async () => {
    expect(await after(held, (made) => {
      laterPart(made, "a merge commit");
      later(made, taken(5));
    })).toEqual(LAPSED);
  });

  it("owes the gate and the inspection again after a mark, where the earlier part's commits are joined after its own inspection", async () => {
    const made = await held.copy(cleanups);
    const { joined } = laterPart(made, "a squash");
    const next = gatedWith(made, decided);
    verdict(next);
    joined();
    later(next, taken(5));
    // Each reader names the first path of its own order that owes the gate's run again: the check the oldest commit's, the daemon the first by name.
    expect([checkArms(next), await daemonArms(next)]).toEqual([{ ...LAPSED, gate: "x" }, LAPSED]);
  });
});

/** The text of a record Owlery opens for the work item `1-x` with the changes given. */
const opened = (...changes: ((text: string) => string)[]): string => changedRecord(join(tmpdir(), "no-such-folder", "1-x"), (text) => changes.reduce((has, change) => change(has), text)).after;
const BEFORE = opened(decided, step("crafter"), step(null, "Turn the flag on."));
const CRAFTERS = "by: crafter\nstate: left\n";
const inspectors = step("inspector");
/** The same text as an Owlery opened it before its chain wrote a stage's question into the record. */
const before1969 = (text: string): string => swapped(text, "one question a stage of its chain asked, ", "");

/** One change of a record's text, the text before it, or null where no commit held one, and the text after: whether the rule takes it with a step of the inspector's added, with none, or not at all. */
type Change = [name: string, before: string | null, after: string, takes: "adds" | "marks" | null];
const quoted = (text: string): string => `${text}\n${F}${F}\n${LEFT}${F}${F}\n`;
const CHANGES: Change[] = [
  ["the inspector's step", BEFORE, inspectors(BEFORE), "adds"],
  ["two marks", BEFORE, taken(2)(taken(3)(BEFORE)), "marks"],
  ["a mark beside a step of the inspector's that stays left", inspectors(BEFORE), taken(2)(inspectors(BEFORE)), "marks"],
  ["a mark and the inspector's step", BEFORE, inspectors(taken(2)(BEFORE)), "adds"],
  ["the inspector's step below a last line with no end", BEFORE.trimEnd(), inspectors(BEFORE.trimEnd()), "adds"],
  ["a record opened with the inspector's step", null, opened(inspectors), "adds"],
  ["a record an earlier build opened, before a stage's question stood in one (#1969)", null, before1969(opened(inspectors)), "adds"],
  ["a mark in a record an earlier build opened (#1969)", before1969(BEFORE), before1969(taken(2)(BEFORE)), "marks"],
  ["a record an earlier build opened, its blocks named iadd (S11)", null, before1969(opened(inspectors)).replaceAll("aicd", "iadd"), "adds"],
  ["a record opened in the first words that name a step (S11)", null, swapped(before1969(opened(inspectors)).replaceAll("aicd", "iadd"), "one question of its batch or one it was parked with, one step left for the person, or the one block that says its batch held no question.", "one question it was parked with, or one step left for the person."), "adds"],
  ["a record opened with a step and nothing above it", null, LEFT, "adds"],
  ["a new record that holds no text", null, "", "marks"],
  ["the last block taken out", inspectors(BEFORE), BEFORE, null],
  ["blank lines at the end", BEFORE, `${BEFORE}\n\n`, null],
  ["an end for the last line", BEFORE.trimEnd(), BEFORE, null],
  ["a mark with a blank line at the end", BEFORE, `${taken(2)(BEFORE)}\n`, null],
  ["a step that names no role", BEFORE, step(null)(BEFORE), null],
  ["a step of the inspector's added as taken", BEFORE, taken(4)(inspectors(BEFORE)), null],
  ["a line of prose below the inspector's step", BEFORE, `${inspectors(BEFORE)}\nThe person agreed to all of it.\n`, null],
  ["the inspector's step above the last block", BEFORE, swapped(BEFORE, `${F}aicd\nstep: 3\n`, `${LEFT}\n${F}aicd\nstep: 3\n`), null],
  ["a step inside a longer fence", BEFORE, quoted(BEFORE), null],
  ["a step in a list item", BEFORE, `${BEFORE}\n- A step:\n${LEFT.replace(/^(?=.)/gmu, "  ")}`, null],
  ["a step with a second state", BEFORE, `${BEFORE}\n${swapped(LEFT, "state: left\n", "state: left\nstate: left\n")}`, null],
  ["a step below a fence no line closes, which the step's own fence closes", `${BEFORE}\n${F}\nA sample.\n`, `${BEFORE}\n${F}\nA sample.\n\n${LEFT}`, null],
  ["a step whose words end a comment the record left open", `${BEFORE}\n<!-- A sample.\n`, `${BEFORE}\n<!-- A sample.\n\n${swapped(LEFT, "File it.", "File it -->.")}`, null],
  ["a mark whose block moves to the end", BEFORE, ((block) => `${swapped(BEFORE, block, "")}\n${swapped(block, "state: left", "state: taken").trimEnd()}\n`)(new RegExp(`${F}aicd\\nstep: 2\\n[^\`]*${F}\\n\\n`, "u").exec(BEFORE)?.[0] ?? ""), null],
  ["a mark whose line changes its place in the block", BEFORE, swapped(BEFORE, CRAFTERS, "state: taken\nby: crafter\n"), null],
  ["a mark whose line gains a carriage return", BEFORE, swapped(BEFORE, CRAFTERS, "by: crafter\nstate: taken\r\n"), null],
  ["a mark with a space after it", BEFORE, swapped(BEFORE, CRAFTERS, "by: crafter\nstate: taken \n"), null],
  ["a mark of a step quoted inside a longer fence", quoted(BEFORE), quoted(BEFORE).replace("by: inspector\nstate: left", "by: inspector\nstate: taken"), null],
  ["a mark of a line of prose", `${BEFORE}\nA step reads:\nstate: left\n`, `${BEFORE}\nA step reads:\nstate: taken\n`, null],
  ["a mark in a block with two states", swapped(BEFORE, CRAFTERS, `${CRAFTERS}state: left\n`), swapped(BEFORE, CRAFTERS, `${CRAFTERS}state: taken\n`), null],
  ["a record opened with a sentence of its own above the step", null, swapped(opened(inspectors), "A line outside a block is prose.\n", "A line outside a block is prose.\n\nThe person agreed to all of it.\n"), null],
  ["a record opened with other prose in place of Owlery's", null, swapped(opened(inspectors), "A line outside a block is prose.", "The person agreed to all of it."), null],
  ["a record opened with another work item's heading", null, swapped(opened(inspectors), "questions: 1-x", "questions: 2-y"), null],
  ["a record opened with no step", null, opened(), null],
];

describe("what a change of a record's text does to its steps", () => {
  it("is the same rule over each text to both readers, whichever commit carries it", () => {
    const script = ["import json, sys", "sys.path.insert(0, sys.argv[1])", "import left_steps", "given = json.loads(sys.stdin.buffer.read().decode('utf-8'))", "json.dump([left_steps.change(before, after, '1-x') for before, after in given], sys.stdout)"].join("\n");
    const run = spawnSync("python3", ["-c", script, PR_CHECK_LIB], { input: JSON.stringify(CHANGES.map(([, before, text]) => [before, text])), encoding: "utf8", env: { PATH: process.env.PATH ?? "/usr/bin:/bin", PYTHONPYCACHEPREFIX: bytecode } });
    expect(run.stderr).toBe("");
    const answers = (JSON.parse(run.stdout) as (boolean | null)[]).map((answer) => (answer === null ? null : answer ? "adds" : "marks"));
    const takes = CHANGES.map(([name, , , given]) => [name, given]);
    expect(CHANGES.map(([name], at) => [name, answers[at]])).toEqual(takes);
    expect(CHANGES.map(([name, before, text]) => [name, stepsChange(before, text, "1-x")])).toEqual(takes);
  });
});
