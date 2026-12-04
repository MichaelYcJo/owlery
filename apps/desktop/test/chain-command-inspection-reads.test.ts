// layer: process
// What the inspection's prompt names that no round read, through the chain
// command's `owed` (`src/daemon/stage-records.ts#inspectionStage`): the text
// above a run block of the gate's record, the findings of the last round
// record closed `fixed` by a fix of the work item's records alone, and the
// commits after that record's target that change a path outside the work
// item's directory. Each case calls the subcommands in a temporary repository
// and reads the prompt file `owed` names. No case starts an agent.
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { NOTES_ABOVE_LINE, NOTE_RULE_LEAD, RECORDS_ONLY_LINE, UNREAD_LINE } from "../src/daemon/chain/prompts";
import { clean, closeFinding, commitFix, givenFix, givenRound, roundRecord } from "./chain-roles";
import { commitAll, head, write } from "./chain-work-item";
import { MODULE_M, commandOn, commandWorld, moduleOnMain } from "./chain-command-run";
import { DIRECTORY, cleanups, read, recordOf } from "./chain-command-cases";
import { world } from "./worlds";
import { git } from "./repositories";

const NOTE = "The gate passed over test/a.test.ts after it failed once and passed alone.";
/** The repository on `BRANCH` whose broad gate leaves a note above its run block and whose records root sets no `Small change`, so a one-line fix pass is small by the key's defaults. */
const noting = world(() => commandWorld(`echo "${NOTE}" > "$OWLERY_GATE_NOTES"`, null));
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

describe("the inspection's prompt, from the chain command's records", { timeout: 60_000 }, () => {
  it("names the paragraph that reads the note above the run block, the finding fixed in the records alone with the last round's target, and the commits after that target outside the work item's directory, the code fix a close names among them, and none of the base's merge or the commit of the records (S2 to S4)", async () => {
    const on = await commandOn(cleanups, { world: noting });
    await on.said(["start"]);
    const first = await on.said(["owed"]);
    const given = givenRound(read(first.prompt));
    // Finding 1 stands in the work item's records, finding 2 in the code.
    const record = roundRecord(given.heading, given.target, [1, 2]).replace("location: `feature.txt:1`", `location: \`${DIRECTORY}/frame/plan.md:1\``);
    await on.said(["round", on.answer("round-1.md", record)]);
    const target = given.target.split(" ")[0] ?? "";
    const pass = await on.said(["owed"]);
    expect(givenFix(read(pass.prompt))).toEqual({ record: recordOf(1), open: [1, 2] });
    write(on.repo, `${DIRECTORY}/frame/plan.md`, "The plan, corrected.\n");
    const recordsFix = commitAll(on.repo, "docs: correct the plan");
    const codeFix = commitFix(on.repo);
    closeFinding(on.repo, recordOf(1), 1, `fixed ${recordsFix}`);
    closeFinding(on.repo, recordOf(1), 2, `fixed ${codeFix}`);
    await on.said(["fix-pass", "--by", "agent-crafter"]);
    // A commit no close names, a commit of the records alone, and a merge of the base, whose commit the base holds.
    // The commits outside the records change one file, so the pass stays small by count.
    write(on.repo, "feature.txt", "A greeting.\nAnother line.\n");
    const unread = commitAll(on.repo, "feat: add another line");
    write(on.repo, `${DIRECTORY}/frame/design.md`, "The design.\n");
    commitAll(on.repo, "docs: write the design");
    git(on.repo, "checkout", "--quiet", "main");
    write(on.repo, "base.txt", "The base moved\n");
    commitAll(on.repo, "feat: the base moves");
    git(on.repo, "checkout", "--quiet", "feat/greet");
    git(on.repo, "merge", "--quiet", "--no-ff", "-m", "Merge main into feat/greet", "main");
    expect(await on.said(["owed"])).toMatchObject({ step: "gate" });
    await on.said(["gate"]);
    const inspection = await on.said(["owed"]);
    expect(inspection).toMatchObject({ step: "inspection", round: 1 });
    const lines = read(inspection.prompt).split("\n");
    expect(lines).toContain(`- ${NOTES_ABOVE_LINE} ${NOTE_RULE_LEAD}`);
    expect(lines).toContain(`- ${RECORDS_ONLY_LINE} \`round-1#1\`. The last round record's target commit is \`${target}\``);
    // The base's merge, the base's own commit and the commit of the records alone are none of them, and the code fix, which a close names, is the first.
    expect(lines).toContain(`- ${UNREAD_LINE} \`${codeFix}\`, \`${unread}\`. The last round record's target commit is \`${target}\``);
    expect(lines.find((line) => line.startsWith("- The findings whose close you confirm"))).toContain("`round-1#2`");
  });

  it("names the paragraph that reads the note under a module of the broad gate and a second check, where the broad gate's newest run left the note and the second check's block stands below it (S2)", async () => {
    const on = await commandOn(cleanups, { world: noting });
    moduleOnMain(on, { "Heavy commands": { lint: "true" } }, { ...MODULE_M, checks: [...MODULE_M.checks, { name: "lint", command: { config: "lint" } }] });
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    expect(await on.said(["owed"])).toMatchObject({ step: "gate", check: "broad gate" });
    await on.said(["gate"]);
    expect(await on.said(["owed"])).toMatchObject({ step: "gate", check: "lint" });
    await on.said(["gate"]);
    const gate = read(join(on.repo, DIRECTORY, "trail/gate.md"));
    // The note stands above the broad gate's block, and the second check's block, which wrote none, is the file's last.
    expect(gate.indexOf(NOTE)).toBeLessThan(gate.lastIndexOf("check: lint"));
    const inspection = await on.said(["owed"]);
    expect(inspection).toMatchObject({ step: "inspection" });
    expect(read(inspection.prompt).split("\n")).toContain(`- ${NOTES_ABOVE_LINE} ${NOTE_RULE_LEAD}`);
  });

  it("names the paragraph where the second check of the module wrote the note above its own block and the broad gate's run wrote none (S2)", async () => {
    const on = await commandOn(cleanups, {});
    moduleOnMain(on, { "Heavy commands": { lint: 'echo "The lint passed over src/b.ts." > "$OWLERY_GATE_NOTES"' } }, { ...MODULE_M, checks: [...MODULE_M.checks, { name: "lint", command: { config: "lint" } }] });
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    await on.said(["gate"]);
    expect(await on.said(["owed"])).toMatchObject({ step: "gate", check: "lint" });
    await on.said(["gate"]);
    expect(read(join(on.repo, DIRECTORY, "trail/gate.md"))).toContain("The lint passed over src/b.ts.\n\n```iadd\n");
    const inspection = await on.said(["owed"]);
    expect(inspection).toMatchObject({ step: "inspection" });
    expect(read(inspection.prompt).split("\n")).toContain(`- ${NOTES_ABOVE_LINE} ${NOTE_RULE_LEAD}`);
  });

  it("names none of the three lines where the gate's record holds no text above a run block and the round record holds no finding, as before (S11)", async () => {
    const on = await commandOn(cleanups, {});
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    const given = givenRound(read(round.prompt));
    await on.said(["round", on.answer("round-1.md", roundRecord(given.heading, given.target))]);
    await on.said(["gate"]);
    const inspection = await on.said(["owed"]);
    expect(inspection).toMatchObject({ step: "inspection", round: 1 });
    const prompt = read(inspection.prompt);
    for (const absent of [NOTES_ABOVE_LINE, RECORDS_ONLY_LINE, UNREAD_LINE]) expect(prompt, absent).not.toContain(absent);
  });
});
