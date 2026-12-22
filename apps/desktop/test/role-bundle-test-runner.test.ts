// layer: logic
// What the role bundle tells each role where a work item's base names the
// check on GitHub that runs the broad gate, `Test runner` of the records
// root's `config.json`: that no local run is owed before the inspection, which
// check answers for the suite and for an open row of the memo, what the
// inspector withholds on and what it does not, and that a base that names no
// check keeps the rule it had. Each case reads the bundle's files in the tree.
// The prompt's own lines are `chain-prompts.test.ts`'s.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { runnerLine } from "../src/daemon/chain/test-runner-lines";
import { ANSWERER_OPENINGS } from "../src/daemon/memo-openings";
import { TEST_RUNNER_KEY } from "../src/daemon/test-runner";
import { ownPath } from "./own-repository";

const BUNDLE = ownPath("apps/desktop/role-bundle", __filename);
/** A text of the bundle, each run of white space as one space, so a sentence is found however its lines are wrapped. */
const flat = (path: string): string => readFileSync(join(BUNDLE, path), "utf8").replace(/\s+/gu, " ");

const LOCAL_LEAD = "**Owlery holds that the gate passed on the audited commit's input.**";
const NAMED_LEAD = "**A check on GitHub that your prompt names answers for the suite in the gate's place.**";

describe("the role bundle under a named check (row 33 of #1795)", () => {
  const inspector = flat("agents/inspector.md");
  const named = inspector.slice(inspector.indexOf(NAMED_LEAD), inspector.indexOf("**A note above a run block of `trail/gate.md` is read against the diff.**"));

  it("tells the inspector that a named check answers for the suite: the absent local run is no ground and shows no pass, nothing broad runs in its place, and a run the record still holds gives no reason", () => {
    expect(inspector).toContain(NAMED_LEAD);
    for (const said of [
      `Your prompt names one where the work item's base names it in \`${TEST_RUNNER_KEY}\` of \`agentory/config.json\` as the check that runs the \`Broad gate\` command. The order then owes your stage with no run of the gate on the machine.`,
      "at a cleared head Owlery merges the pull request only where the check passed there.",
      "So the absent run is no ground for `withheld` or `undecided`, and it shows nothing either: call the suite passed on no line of your section, and in the row of a claim that the suite passes, name the check as what answers it.",
      "You run nothing broad in the check's place, and no case whose only question is whether it passes",
      "A run of the broad gate that `trail/gate.md` still holds is read by no step, and neither it nor a note above it gives a reason.",
    ]) expect(named, said).toContain(said);
    // The definition and the prompt's own line say one thing of the absent run.
    expect(runnerLine("suite", "agentory/config.json", "trail/gate.md")).toContain("the absent run is no ground for `withheld` or `undecided`");
  });

  it("gives the inspector a ground where the branch's change leaves the named check not running the broad gate's command, and none where the issue asks for the change", () => {
    expect(named).toContain("A change after which the check no longer runs the `Broad gate` command, and which the issue does not ask for, is a `withheld` reason of ground (b), naming the path.");
    // A run that stands on an earlier section for the rest still reads the change no earlier run judged for this check.
    expect(named).toContain("A run after an earlier verdict, on a new session or a resumed one, reads those paths too, whatever it stands on the earlier section for, unless that section holds a row that judges them for the check your prompt names and no commit since that run's target changed one of them.");
    for (const run of ["each finding and each commit your prompt names for step 3, the changed paths", "the part that changed, and the changed paths"]) expect(inspector, run).toContain(`${run} that the rule *A check on GitHub that your prompt names answers for the suite in the gate's place* has you read`);
    expect(inspector).toContain("A change to the steps of the check that answers for the suite is one too, as the rule that opens **A check on GitHub that your prompt names** reads it.");
  });

  it("keeps the rule of a base that names no check beside it, and says which of the two holds", () => {
    const local = inspector.slice(inspector.indexOf(LOCAL_LEAD), inspector.indexOf(NAMED_LEAD));
    expect(local).toContain("This rule holds where your prompt names no check on GitHub that runs the broad gate, and the next rule holds where it names one. The order owes your stage only where the newest run of `trail/gate.md` names a commit at which no path of the gate's input differs from the branch's head");
    for (const said of ["the newest commit that only the closing records follow, at whose input the broad gate's newest run holds unless your prompt names the check on GitHub that runs the broad gate.", "`trail/gate.md`, which may not stand where your prompt names the check on GitHub that runs the broad gate"]) expect(inspector, said).toContain(said);
  });

  it("has the memo's form, the inspector's reading and the crafter's rule name one answerer of an open row under the broad gate: the run Owlery takes, or the named check on the pull request's head", () => {
    const { broadGate } = ANSWERER_OPENINGS;
    expect(flat("skills/implement/SKILL.md")).toContain(`- \`${broadGate}\`: the run of the broad gate answers the item. Owlery takes that run before the inspection. Where the work item's base names in \`${TEST_RUNNER_KEY}\` of \`agentory/config.json\` the check on GitHub that runs the broad gate, Owlery takes none, and that check on the pull request's head answers the item after the inspection. The row opens the same way in both.`);
    expect(inspector).toContain("Where your prompt names the check on GitHub that runs the broad gate, that check answers the row on the pull request's head, after your stage: the item holds where a run of the `Broad gate` command shows it, and the row holds nothing of an item that no such run shows.");
    expect(flat("agents/crafter.md")).toContain(`or the check on GitHub that the work item's base names in \`${TEST_RUNNER_KEY}\` runs it on the pull request's head.`);
  });

  it("holds the core's row `No merge without the broad gate`: the local run before the inspection where no check is named, and the named check's pass before Owlery's merge and a person's press where one is, a merge on GitHub's own page aside", () => {
    const row = readFileSync(join(BUNDLE, "skills/core/SKILL.md"), "utf8").split("\n").find((line) => line.startsWith("| No merge without the broad gate |")) ?? "";
    for (const said of [
      `Where the work item's base names no check in \`${TEST_RUNNER_KEY}\` of \`agentory/config.json\`, no inspection stands without that run`,
      "with no named check, Owlery's order owes the inspector's stage only where the newest run of `trail/gate.md` holds at the branch's head, where no path of the gate's input differs since its commit, and Owlery writes no verdict where the head moved",
      "With a named check, Owlery's own merge and a person's press of \"Merge\" in Owlery, neither of which merges at a cleared head where that check has not passed at the pull request's head; a merge on GitHub's own page is held by the base's ruleset alone",
    ]) expect(row, said).toContain(said);
    expect(flat("skills/core/SKILL.md")).not.toContain("No inspection without the broad run");
  });

  it("says in each other text which party runs the broad gate where the base names a check", () => {
    for (const [file, said] of [
      ["skills/agent-contract/SKILL.md", `Owlery takes that act on the machine before the inspection, or, where the work item's base names in \`${TEST_RUNNER_KEY}\` of \`agentory/config.json\` the check on GitHub that runs it, that check takes it on the pull request's head.`],
      ["skills/verify/SKILL.md", `Where the work item's base names in \`${TEST_RUNNER_KEY}\` of the \`agentory/\` root's \`config.json\` the check on GitHub that runs the broad gate, Owlery takes no such run, and that check takes it on the pull request's head after the inspection.`],
      ["skills/inspection/SKILL.md", `Where the work item's base names in \`${TEST_RUNNER_KEY}\` of \`agentory/config.json\` the check on GitHub that runs the broad gate, \`owed\` prints no such step for the broad gate, and that check runs on the pull request's head.`],
      ["docs/forms/the-inspection.md", "the check on GitHub that runs the broad gate, no such run is owed, and that check runs on the pull request's head after the inspection."],
      ["agents/proofer.md", "the inspector's stage comes due with no such run, and that check runs on the pull request's head after it."],
      ["README.md", "which Owlery's order does not owe where the work item's base names the check on GitHub that runs it"],
    ] as const) expect(flat(file), file).toContain(said);
  });
});
