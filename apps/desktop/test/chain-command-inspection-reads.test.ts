// layer: process
// What the inspection's prompt names that no round read, through the chain
// command's `owed` (`src/daemon/stage-records.ts#inspectionStage`): the text
// above a run block of the gate's record, the findings of the last round
// record closed `fixed` by a fix of the work item's records alone, and the
// commits after that record's target that change a path outside the work
// item's directory, and the rows of the closing memo closed, removed or
// rewritten since that target. A case holds too that the command hands and
// takes no inspection before the gate's run holds, and with which target line
// it takes an answer once the base moved. Each case calls the subcommands in a temporary repository
// and reads the prompt file `owed` names. No case starts an agent.
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { NOTES_ABOVE_LINE, NOTE_RULE_LEAD, RECORDS_ONLY_LINE, UNREAD_LINE } from "../src/daemon/chain/prompts";
import { CHANGED_LINE, CLOSED_LINE, CLOSED_SINCE_LINE, GONE_LINE, MEMO_RULE_LEAD, MEMO_UNREAD_LINE } from "../src/daemon/memo-unread";
import { RAN_IN_WORKTREE } from "../src/daemon/gate-where";
import { clean, closesBlock, commitFix, givenFix, givenInspection, givenRound, roundRecord, runSection } from "./chain-roles";
import { commitAll, head, status, write } from "./chain-work-item";
import { MODULE_M, commandOn, commandWorld, moduleOnMain } from "./chain-command-run";
import { DIRECTORY, cleanups, read, recordOf } from "./chain-command-cases";
import { world } from "./worlds";
import { git } from "./repositories";

const NOTE = "The gate passed over test/a.test.ts after it failed once and passed alone.";
/** A closing memo of those rows, each its id, its item and what closed it, or null for an open row. */
const memo = (...rows: [number, string, string | null][]): string =>
  `# Closing memo: greet\n\n## Not verified\n${rows.map(([id, item, closure]) => `\n\`\`\`aicd\nunverified: ${String(id)}\nitem: ${item}\nanswerer: the person\nstate: ${closure === null ? "open" : `closed\nclosure: ${closure}`}\n\`\`\`\n`).join("")}`;

/** The closures of the rows below, in an opening of a closed row whose coordinate resolves: a stage that closes a row in neither is refused (`memo-hold.ts`). */
const ROW_CLOSED = "recorded in `trail/rounds/round-1.md`: the run passed";
const SHOTS_CLOSED = "recorded in `trail/rounds/round-1.md`: the shots show the menu";
/** The repository on `BRANCH` whose broad gate leaves a note above its run block and whose records root sets no `Small change`, so a one-line fix pass is small by the key's defaults. */
const noting = world(() => commandWorld(`echo "${NOTE}" > "$OWLERY_GATE_NOTES"`, null));
/** The repository on `BRANCH` whose broad gate fails where `broken.txt` stands, with no `Small change` set either, so a commit of that one line owes no round. */
const breaking = world(() => commandWorld("test ! -e broken.txt", null));
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

describe("the inspection's prompt, from the chain command's records", () => {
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
    await on.said(["fix-pass", on.answer("fix-pass-1.md", `${closesBlock(1, `fixed ${recordsFix}`)}\n${closesBlock(2, `fixed ${codeFix}`)}`), "--by", "agent-crafter"]);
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
    expect(read(join(on.repo, DIRECTORY, "trail/gate.md"))).toContain(`The lint passed over src/b.ts.\n\n${RAN_IN_WORKTREE}\n\n\`\`\`aicd\n`);
    const inspection = await on.said(["owed"]);
    expect(inspection).toMatchObject({ step: "inspection" });
    expect(read(inspection.prompt).split("\n")).toContain(`- ${NOTES_ABOVE_LINE} ${NOTE_RULE_LEAD}`);
  });

  it("names none of these lines where the gate's record holds no text above a run block, the round record holds no finding and no closing memo stands, as before (S11)", async () => {
    const on = await commandOn(cleanups, {});
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    const given = givenRound(read(round.prompt));
    await on.said(["round", on.answer("round-1.md", roundRecord(given.heading, given.target))]);
    await on.said(["gate"]);
    const inspection = await on.said(["owed"]);
    expect(inspection).toMatchObject({ step: "inspection", round: 1 });
    const prompt = read(inspection.prompt);
    for (const absent of [NOTES_ABOVE_LINE, RECORDS_ONLY_LINE, UNREAD_LINE, CLOSED_SINCE_LINE, CLOSED_LINE, GONE_LINE, CHANGED_LINE, MEMO_UNREAD_LINE]) expect(prompt, absent).not.toContain(absent);
  });

  it("names each row of the closing memo closed, gone and changed in its item since the last round's target, each kind on its line, as the audited commit and that target hold the memo, and no row the round read as it stands; and names the closed rows alone where the target holds no memo (S15 of #1793)", async () => {
    const on = await commandOn(cleanups, {});
    await on.said(["start"]);
    write(on.repo, `${DIRECTORY}/gaps.md`, memo([1, "The run on the runner.", null], [2, "The screenshots.", SHOTS_CLOSED], [3, "The phone.", null], [4, "The menu and the dialog.", null]));
    commitAll(on.repo, "docs: open the closing memo");
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    // A commit after the round closes row 1, takes row 3 out and has row 4 name less.
    write(on.repo, `${DIRECTORY}/gaps.md`, memo([1, "The run on the runner.", ROW_CLOSED], [2, "The screenshots.", SHOTS_CLOSED], [4, "The menu.", null]));
    commitAll(on.repo, "docs: close a row of the memo");
    await on.said(["gate"]);
    const inspection = await on.said(["owed"]);
    expect(inspection).toMatchObject({ step: "inspection", round: 1 });
    const reads = `Read each by the paragraph of your definition that opens ${MEMO_RULE_LEAD}`;
    expect(read(inspection.prompt).split("\n").filter((line) => line.includes("closing memo"))).toEqual([
      `- ${CLOSED_SINCE_LINE} \`unverified: 1\`. ${reads}`,
      `- ${GONE_LINE} \`unverified: 3\`. ${reads}`,
      `- ${CHANGED_LINE} \`unverified: 4\`. ${reads}`,
    ]);

    const late = await commandOn(cleanups, {});
    await late.said(["start"]);
    const first = await late.said(["owed"]);
    await late.said(["round", late.answer("round-1.md", clean(givenRound(read(first.prompt))))]);
    write(late.repo, `${DIRECTORY}/gaps.md`, memo([1, "The run on the runner.", null], [2, "The screenshots.", SHOTS_CLOSED]));
    commitAll(late.repo, "docs: write the closing memo");
    await late.said(["gate"]);
    expect(read((await late.said(["owed"])).prompt).split("\n").filter((line) => line.includes("closing memo"))).toEqual([`- ${CLOSED_SINCE_LINE} \`unverified: 2\`. ${reads}`]);
  });

  it("names the rows changed since the second round's target alone, and no commit the second round read, and takes no confirmation of the first round's finding, where two round records stand (S15 of #1793)", async () => {
    const on = await commandOn(cleanups, {});
    await on.said(["start"]);
    write(on.repo, `${DIRECTORY}/gaps.md`, memo([1, "The run on the runner.", null], [2, "The screenshots.", null]));
    commitAll(on.repo, "docs: open the closing memo");
    const first = givenRound(read((await on.said(["owed"])).prompt));
    await on.said(["round", on.answer("round-1.md", roundRecord(first.heading, first.target, [1]))]);
    expect(await on.said(["owed"])).toMatchObject({ step: "fix-pass" });
    // The pass closes row 1, and round 2 reads that close.
    const fix = commitFix(on.repo);
    write(on.repo, `${DIRECTORY}/gaps.md`, memo([1, "The run on the runner.", ROW_CLOSED], [2, "The screenshots.", null]));
    commitAll(on.repo, "docs: close row 1 of the memo");
    await on.said(["fix-pass", on.answer("fix-pass-1.md", closesBlock(1, `fixed ${fix}`)), "--by", "agent-crafter"]);
    const second = await on.said(["owed"]);
    expect(second).toMatchObject({ step: "round", round: 2 });
    const given = givenRound(read(second.prompt));
    await on.said(["round", on.answer("round-2.md", roundRecord(given.heading, given.target, [], ["round-1#1"]))]);
    write(on.repo, `${DIRECTORY}/gaps.md`, memo([1, "The run on the runner.", ROW_CLOSED], [2, "The screenshots.", SHOTS_CLOSED]));
    commitAll(on.repo, "docs: close row 2 of the memo");
    await on.said(["gate"]);
    const prompt = read((await on.said(["owed"])).prompt);
    // The fix of round 1's finding stands before round 2's target.
    expect(prompt).not.toContain(UNREAD_LINE);
    const lines = prompt.split("\n").filter((line) => line.includes("closing memo"));
    expect(lines).toEqual([`- ${CLOSED_SINCE_LINE} \`unverified: 2\`. Read each by the paragraph of your definition that opens ${MEMO_RULE_LEAD}`]);
    const section = runSection(givenInspection(prompt), "cleared", ["round-1#1"]);
    const refused = await on.run(["inspect", on.answer("inspection.md", section), "--inspected-by", "agent-inspector", "--model", "owl-large"]);
    expect([refused.code, refused.out]).toEqual([1, ""]);
    expect(refused.err).toContain("`confirms: round-1#1` line names no finding of the last round record");
  });

  it("says that the closing memo does not read, and why, where a commit after the round broke its form, and names no row of it (S15 of #1793)", async () => {
    const on = await commandOn(cleanups, {});
    await on.said(["start"]);
    write(on.repo, `${DIRECTORY}/gaps.md`, memo([1, "The run on the runner.", null]));
    commitAll(on.repo, "docs: open the closing memo");
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    write(on.repo, `${DIRECTORY}/gaps.md`, memo([1, "The run on the runner.", null]).replace("state: open", "state: done"));
    commitAll(on.repo, "docs: end the row of the memo");
    await on.said(["gate"]);
    const lines = read((await on.said(["owed"])).prompt).split("\n").filter((line) => line.includes("closing memo"));
    expect(lines).toEqual([
      `- ${MEMO_UNREAD_LINE} \`\` gaps.md cannot be read at line 9: \`state: done\` does not read whole as \`state: <value>\`: a row's state is \`open\` or \`closed\` \`\`. Read it by the paragraph of your definition that opens ${MEMO_RULE_LEAD}`,
    ]);
  });

  it("hands no inspection and takes none at a head where the gate's newest run does not hold: before the gate ran, after its command failed, and after a commit that changed a path of its input, `owed` names the gate and `inspect` refuses with its sentence and commits nothing (S16 of #1793)", async () => {
    const on = await commandOn(cleanups, { world: breaking });
    await on.said(["start"]);
    const round = await on.said(["owed"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read(round.prompt))))]);
    const refused = async (when: string, target: string): Promise<void> => {
      const before = head(on.repo);
      expect(await on.said(["owed"]), when).toMatchObject({ step: "gate" });
      expect(await on.run(["inspect", on.answer("early.md", runSection({ heading: "## Run 1", target })), "--inspected-by", "agent-inspector", "--model", "owl-large"]), when).toEqual({
        code: 1,
        out: "",
        err: "The records owe the broad gate, and `inspect` records the inspection. Ask `owed` for the step.\n",
      });
      expect([head(on.repo), status(on.repo)], when).toEqual([before, []]);
    };
    await refused("before the gate ran", `${head(on.repo)} against main`);
    await on.said(["gate"]);
    const { target } = givenInspection(read((await on.said(["owed"])).prompt));
    write(on.repo, "broken.txt", "Broken\n");
    commitAll(on.repo, "feat: break the gate");
    await refused("after a commit of the gate's input", target);
    const broken = head(on.repo);
    expect(await on.run(["gate"])).toMatchObject({ code: 1 });
    expect(head(on.repo)).toBe(broken);
    await refused("after the gate failed", target);
  });
});

describe("the target line of a verdict given in a pane, where the base gains a commit while the inspector reads (S8 of #1948)", () => {
  it("records the verdict with the target line the prompt gave, and refuses, with nothing committed, a line that names another inspected commit, another base, a commit of the base cut short or a commit the base does not hold, and one that names no commit of the base", async () => {
    const on = await commandOn(cleanups, {});
    await on.said(["start"]);
    await on.said(["round", on.answer("round-1.md", clean(givenRound(read((await on.said(["owed"])).prompt))))]);
    await on.said(["gate"]);
    const given = givenInspection(read((await on.said(["owed"])).prompt));
    const [inspected = ""] = given.target.split(" ");
    expect(given.target).toBe(`${inspected} against main@${on.main}`);
    git(on.repo, "checkout", "--quiet", "main");
    write(on.repo, "base.txt", "The base moved\n");
    const moved = commitAll(on.repo, "feat: the base moves");
    git(on.repo, "checkout", "--quiet", "feat/greet");
    const before = head(on.repo);
    const inspect = (target: string, over = "") => on.run(["inspect", on.answer("inspection.md", runSection({ ...given, target }).replace(/^## Run 1$/mu, `## Run 1${over}`)), "--inspected-by", "agent-inspector", "--model", "owl-large"]);
    for (const target of [`${on.built} against main@${on.main}`, `${inspected} against other@${on.main}`, `${inspected} against main@${on.main.slice(0, 12)}`, `${inspected} against main@${on.built}`, `${inspected} against main@${"a".repeat(40)}`, `${inspected} against main`, `${inspected} against ${on.main}`]) {
      const refused = await inspect(target);
      expect([refused.code, refused.out], target).toEqual([1, ""]);
      expect(refused.err, target).toContain(`its verdict's target line reads \`${target}\`, and the run was given \`${inspected} against main@${moved}\``);
    }
    expect([head(on.repo), status(on.repo)]).toEqual([before, []]);
    // The section leaves a comment open above its verdict, which Owlery ends on its own line, and the target line is read all the same (S39 of #2237).
    expect(await inspect(given.target, "\n\n<!-- a note\n")).toMatchObject({ code: 0 });
    expect(read(join(on.repo, DIRECTORY, "inspection.md"))).toContain("## Run 1\n\n<!-- a note -->\n");
    expect(read(join(on.repo, DIRECTORY, "inspection.md"))).toContain(`\ntarget: ${given.target}\nVerdict: cleared\n`);
  });
});
