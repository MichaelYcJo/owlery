// layer: logic
// The sections Owlery writes in a pull request's body
// (`src/daemon/github.ts`), on a body given as text: the inspection sheet
// between its two markers, and the inspection section and the back's section
// replaced in a body a person may have edited. The body composed from the
// records a head commit holds stands in `pull-request.test.ts`.
import { describe, expect, it } from "vitest";
import { BACK_CLOSE, BACK_OPEN, BODY_LIMIT, type BodyRecords, SECTION_CLOSE, SECTION_OPEN, backSection, inspectionSection, pullRequestBody, withBackSection, withInspectionSection, withSections } from "../src/daemon/github";
import { closingCommitsSays } from "../src/daemon/closing-commits";
import { PATH_CLOSE, PATH_OPEN } from "../src/daemon/path-section";
import { closingsOf, quietText } from "../src/daemon/quiet-text";
import type { BackFinding, BackRecords } from "../src/shared/protocol-back-records";
import { testRunnerBodySays } from "../src/shared/test-runner-says";
import { composeBack } from "../src/shared/inspection-sheet";
import { BACK, BACK_PART, BLOCK, DIRECTORY, ENTRIES, entry, FIXED, OLDER, RECORDS, SECTION } from "./pull-request-cases";

describe("the check the base names, in a pull request's body", () => {
  it("stands on a line of its own after the verdict block, inside the inspection section, whatever its name holds, and gives way with the section where the base names none (acceptance row 20 of #1795)", () => {
    const at = (testRunner: string | null): string => inspectionSection({ directory: DIRECTORY, block: ["```iadd", ...BLOCK, "```"], testRunner });
    expect(at(null)).toBe(SECTION);
    expect(testRunnerBodySays("the `suite`")).toBe("The check `` the `suite` `` runs the suite on this pull request's head commit, in the place of a run by Owlery before the inspection, as the repository's key `Test runner` names it.");
    expect(at("suite")).toBe(SECTION.replace(`\n${SECTION_CLOSE}`, `\n\n${testRunnerBodySays("suite")}\n${SECTION_CLOSE}`));
    expect(withInspectionSection(`${at("suite")}\n\nA person's line.\n`, at(null))).toBe(`${SECTION}\n\nA person's line.\n`);
  });
});

describe("the inspection sheet in a pull request's body", () => {
  it("writes the head's sentences, each round's findings with their places and closes, a round's lines not read, one table of the stages with each stage's limit used after its cost, the sums with the sentence on the limit used, the sessions outside the chain, the refused calls and the lines not read, between its two markers (#1101, H2)", () => {
    const open: BackFinding = { number: 2, says: "The farewell is missing", severity: "should", places: [{ path: "feature.txt", lines: "2-3" }, { path: "other.txt", lines: null }], close: null, reopens: null, regression: { round: 1, finding: 1 } };
    const records: BackRecords = { ...RECORDS, rounds: [{ ...RECORDS.rounds[0]!, findings: [FIXED, open], unread: 2 }, { ...RECORDS.rounds[1]!, confirms: [{ round: 1, finding: 1 }] }], refusals: [{ kind: "round", round: 1, rule: "no-write" }, { kind: "round", round: 1, rule: "no-write" }, { kind: "inspection", round: 2, rule: "no-command" }], unreadRefusals: 1 };
    const entries = [entry("round", 1, 4, 0.28, { model: "sonnet", windows: [{ window: "seven_day", from: 0.5, to: 0.52, resetsAt: 1_797_775_200_000 }, { window: "five_hour", from: 0.1, to: 0.1, resetsAt: 1_797_700_000_000 }] }), entry("fix-pass", 1, 75, null, { state: "failed", stopped: "limit", model: "opus" }), entry("round", 2, 3, 0.19, { usage: { costUsd: 0.19, converted: false, models: [] } }), entry("gate", 2, 0, null), entry("inspection", 2, 3, 0.22, { model: "claude-opus-4-1" }), { ...entry("round", 1, 1, 0.05), chain: null }];
    expect(backSection(composeBack(records, entries, 1), DIRECTORY)).toBe(
      [
        BACK_OPEN,
        "## Inspection sheet",
        "",
        "The review rounds caught 1 defect that was fixed before the inspection. 1 finding is open. Findings by round: 2, 0.",
        "",
        "### Round 1, on `aaaaaaa`",
        "",
        "- 1. The greeting misses its full stop. `feature.txt:1`. must. Fixed in `bbbbbbb`.",
        "- 2. The farewell is missing. `feature.txt:2-3`, `other.txt`. should. Open. It is a regression of round 1's finding 1.",
        "",
        "2 lines of round 1's record were not read.",
        "",
        "### Round 2, on `aaaaaaa`",
        "",
        "No finding. It confirmed round 1's finding 1.",
        "",
        "| Stage | Model | Ended | Time | Tokens in / out | Cache read / written | Cost | Limit used |",
        "|---|---|---|---|---|---|---|---|",
        "| Round 1 | Sonnet | | 4 min | 12,300 / 2,100 | 48,000 / 9,200 | $0.28 converted | Weekly limit 2%, 5-hour limit under 1% |",
        "| Fix pass on round 1 | Opus | Stopped at its limit | 1 h 15 min | | | No cost reported | |",
        "| Round 2 | | | 3 min | | | $0.19 | |",
        "| Broad gate | | | under 1 min | | | | |",
        "| Inspector | claude-opus-4-1 | | 3 min | 12,300 / 2,100 | 48,000 / 9,200 | $0.22 converted | |",
        "",
        "The chain's stages cost $0.50 converted and $0.19 charged. 1 stage reported no cost. A converted cost is the usage priced at API prices, and it is not a charge. The limit used is how far each usage window of the stage's account rose while the stage ran, and every session under that account in that time adds to it.",
        "",
        "1 session asked outside the chain cost $0.05 converted.",
        "",
        "- Round 1 was refused 2 calls: 2 by `no-write`.",
        "- Inspector was refused 1 call: 1 by `no-command`.",
        "",
        "1 row of the refused calls was not read. 1 line of the ledger was not read.",
        BACK_CLOSE,
      ].join("\n"),
    );
  });

  it("writes the words of a guess after a cost that is one, in the table and in the sums, and the sentence that says what a guess is after the one on a converted cost (S4 of #141)", () => {
    const guessed = entry("round", 2, 3, 0.3);
    const section = backSection(composeBack(RECORDS, [entry("round", 1, 4, 0.28), { ...guessed, usage: { ...guessed.usage!, guessed: true } }], 0), DIRECTORY);
    expect(section).toContain("| $0.28 converted |");
    expect(section).toContain("| $0.30 converted (a guess) |");
    expect(section).toContain("\n\nThe chain's stages cost $0.58 converted ($0.30 of it a guess). A converted cost is the usage priced at API prices, and it is not a charge. A cost marked as a guess is one the agent had no price for, so the amount is what the agent assumed.\n");
    expect(BACK_PART).not.toContain("a guess");
  });

  it("writes the sentence on a stopped stage's cost after the sums, where one is shown (S9 of #141)", () => {
    const stopped = { ...entry("fix-pass", 1, 3, 0.3), state: "failed", stopped: "limit" } as const;
    const section = backSection(composeBack(RECORDS, [entry("round", 1, 4, 0.28), stopped], 0), DIRECTORY);
    expect(section).toContain("| Stopped at its limit |");
    expect(section).toContain("it is not a charge. A stopped stage's cost holds the model calls that ended before the stop, and not one the stop cut off.\n");
  });

  it("writes the frame's line and each phase's build's first in the table of the stages, before the rounds', as the window's sheet stands them, so the table holds every stage the sums count (#55, scenario 1)", () => {
    const entries = [entry("frame", 0, 2, 0.1), entry("build", 1, 5, 0.2), entry("build", 2, 4, 0.2), entry("round", 1, 4, 0.28), entry("inspection", 2, 3, 0.22)];
    const rows = backSection(composeBack(RECORDS, entries, 0), DIRECTORY)
      .split("\n")
      .filter((line) => line.startsWith("| ") && !line.startsWith("| Stage "))
      .map((line) => line.split(" | ")[0]);
    expect(rows).toEqual(["| Framer", "| Build of phase 1", "| Build of phase 2", "| Round 1", "| Inspector"]);
  });

  it("writes the reframe after a round among that round's stages in the table of the stages, after the fold and before the fix pass, and not with the frame before the rounds (#55, Scope item 7, scenario 6)", () => {
    const entries = [entry("frame", 0, 2, 0.1), entry("build", 1, 5, 0.2), entry("round", 1, 4, 0.28), entry("judgment", 1, 1, 0.05), entry("frame", 1, 2, 0.1), entry("fix-pass", 1, 3, 0.2), entry("inspection", 2, 3, 0.22)];
    const rows = backSection(composeBack(RECORDS, entries, 0), DIRECTORY)
      .split("\n")
      .filter((line) => line.startsWith("| ") && !line.startsWith("| Stage "))
      .map((line) => line.split(" | ")[0]);
    expect(rows).toEqual(["| Framer", "| Build of phase 1", "| Round 1", "| Judgment after round 1", "| Reframe after round 1", "| Fix pass on round 1", "| Inspector"]);
  });

  it("writes where the costs are, and no table of the stages, where the records hold rounds and a verdict and the ledger holds no stage of the chain: no line of a stage the records alone name enters the table (scenario 3 of #425)", () => {
    const section = backSection(composeBack(RECORDS, [], 0), DIRECTORY);
    expect(section).toContain("\n\nThe stages of this chain ran outside Owlery's daemon, in a pane's session or in another tool, and Owlery read no cost of them.\n");
    expect(section).not.toContain("| Stage |");
    expect(BACK_PART).not.toContain("ran outside Owlery's daemon");
  });

  it("says that no review round is recorded and holds no table where the records hold no round and the ledger no entry", () => {
    expect(backSection(composeBack({ ...RECORDS, record: null, rounds: [], left: [] }, [], 0), DIRECTORY)).toBe([BACK_OPEN, "## Inspection sheet", "", "No review round is recorded.", BACK_CLOSE].join("\n"));
  });
});

describe("the commits whose message closes an issue, in a pull request's body (#2063, S13)", () => {
  const CLOSINGS = closingCommitsSays([{ commit: OLDER, closings: closingsOf("fixes #12", "") }]);

  it("stand first in the back's section, in a new body and in one that is rewritten, and leave the section as it is where no message closes an issue", () => {
    const named = BACK_PART.replace("## Inspection sheet\n\n", `## Inspection sheet\n\n${CLOSINGS ?? ""}\n\n`);
    expect(named).toContain(`\n\n- \`${OLDER.slice(0, 7)}\` says \`fixes #12\`.\n\n`);
    const records: BodyRecords = { directory: DIRECTORY, block: ["```iadd", ...BLOCK, "```"], testRunner: null, path: null, withheld: new Set(), heavy: [], steps: [], decisions: [], changelog: null, gate: null, shots: null };
    expect(pullRequestBody(records, BACK, BODY_LIMIT, CLOSINGS)).toBe(`${SECTION}\n\n${named}\n`);
    expect(pullRequestBody(records, BACK, BODY_LIMIT, null)).toBe(`${SECTION}\n\n${BACK_PART}\n`);
    expect(withBackSection(`${SECTION}\n\n${BACK_PART}\n\nA person's line.\n`, BACK, DIRECTORY, BODY_LIMIT, CLOSINGS)).toBe(`${SECTION}\n\n${named}\n\nA person's line.\n`);
    expect(withBackSection(`${SECTION}\n\n${named}\n`, BACK, DIRECTORY, BODY_LIMIT, null)).toBe(`${SECTION}\n\n${BACK_PART}\n`);
  });

  it("stay where the lists of the rounds give way to the body's limit", () => {
    const section = withBackSection(`${SECTION}\n`, BACK, DIRECTORY, 0, CLOSINGS);
    expect(section).toContain(CLOSINGS ?? "none");
    expect(section).not.toContain("- 1. The greeting misses its full stop.");
  });
});

describe("the inspection section and the back's section of a body a person may have edited", () => {
  const OLD = [SECTION_OPEN, "## Inspection", "", "```iadd", `target: ${OLDER} against main`, "Verdict: cleared", "```", SECTION_CLOSE];
  const OLD_BACK = [BACK_OPEN, "## Inspection sheet", "", "The review rounds caught nothing. Findings by round: 0.", BACK_CLOSE];
  /** The reason a replacing of the back's section was refused with, or the text "replaced". */
  const backRefused = (body: string): string => {
    try {
      withBackSection(body, BACK, DIRECTORY);
      return "replaced";
    } catch (error) {
      return error instanceof Error ? error.message : String(error);
    }
  };

  it("replaces the back's section from its opening marker to its closing marker and changes no other line, with the lines ended as the body ends them, and puts it after the inspection section where the body holds none", () => {
    for (const end of ["\n", "\r\n"]) {
      const above = ["A person's line above.", "", ...SECTION.split("\n"), ""];
      const below = ["", "A person's line below.", ""];
      const expected = [...above, ...BACK_PART.split("\n"), ...below].join(end);
      expect(withBackSection([...above, ...OLD_BACK, ...below].join(end), BACK, DIRECTORY)).toBe(expected);
      // No back's section: it stands after the inspection section, a blank line on each side, whether or not one follows the inspection section.
      expect(withBackSection([...above.slice(0, -1), ...below].join(end), BACK, DIRECTORY)).toBe(expected);
      expect(withBackSection([...above.slice(0, -1), ...below.slice(1)].join(end), BACK, DIRECTORY)).toBe(expected);
      expect(withBackSection([...above.slice(0, -1)].join(end), BACK, DIRECTORY)).toBe([...above, ...BACK_PART.split("\n"), ""].join(end));
    }
    // A marker line is one of the two markers with spaces and tabs at its ends, and with no other character there.
    expect(withBackSection(`${SECTION}\n\n  ${BACK_OPEN} \nold\n${BACK_CLOSE}\t\nbelow`, BACK, DIRECTORY)).toBe(`${SECTION}\n\n${BACK_PART}\nbelow`);
    expect(withBackSection(`${SECTION}\n\n\u0085${BACK_OPEN}\nold\n﻿${BACK_CLOSE}\n`, BACK, DIRECTORY)).toBe(`${SECTION}\n\n${BACK_PART}\n\n\u0085${BACK_OPEN}\nold\n﻿${BACK_CLOSE}\n`);
    // A body with no inspection section takes the back's section before its first line.
    expect(withBackSection("A person's body.\n", BACK, DIRECTORY)).toBe(`${BACK_PART}\n\nA person's body.\n`);
  });

  it("refuses a body with two opening markers of the back, with two closing ones, with an opening marker and no closing one after it, and with a closing marker alone, saying which", () => {
    expect(backRefused([...OLD, ...OLD_BACK, ...OLD_BACK].join("\n"))).toBe(`the body holds 2 \`${BACK_OPEN}\` lines, and Owlery replaces one section of the inspection sheet`);
    expect(backRefused([BACK_OPEN, "x", BACK_CLOSE, BACK_CLOSE].join("\n"))).toBe(`the body holds 2 \`${BACK_CLOSE}\` lines, and Owlery replaces one section of the inspection sheet`);
    expect(backRefused([BACK_OPEN, "x"].join("\n"))).toBe(`the body holds no \`${BACK_CLOSE}\` line after its \`${BACK_OPEN}\` line, so Owlery cannot tell where its section of the inspection sheet ends`);
    expect(backRefused([BACK_CLOSE, "x", BACK_OPEN].join("\n"))).toBe(`the body holds no \`${BACK_CLOSE}\` line after its \`${BACK_OPEN}\` line, so Owlery cannot tell where its section of the inspection sheet ends`);
    expect(backRefused(["x", BACK_CLOSE].join("\n"))).toBe(`the body holds no \`${BACK_CLOSE}\` line after its \`${BACK_OPEN}\` line, so Owlery cannot tell where its section of the inspection sheet ends`);
  });

  it("lets the back's findings give way, the last round first, where the body with its new back would pass the limit, and cuts no line a person wrote", () => {
    const long: BackFinding = { ...FIXED, says: `${"A long symptom. ".repeat(4200)}The end.` };
    const back = composeBack({ ...RECORDS, rounds: [{ ...RECORDS.rounds[0]!, findings: [long] }, RECORDS.rounds[1]!] }, ENTRIES, 0);
    const mine = `${"A line a person wrote. ".repeat(100)}\n`;
    const replaced = withBackSection(`${SECTION}\n\n${OLD_BACK.join("\n")}\n\n${mine}`, back, DIRECTORY);
    const listed = `- 1. ${long.says} \`feature.txt:1\`. must. Fixed in \`bbbbbbb\`.`;
    expect(replaced).toBe(`${SECTION}\n\n${backSection(back, DIRECTORY).replace(listed, `\`${DIRECTORY}/trail/rounds/round-1.md\` holds this round's findings.`)}\n\n${mine}`);
    expect(replaced.length).toBeLessThanOrEqual(BODY_LIMIT);
    // Within the limit, the findings stand.
    expect(withBackSection(`${SECTION}\n\n${OLD_BACK.join("\n")}\n\n${mine}`, back, DIRECTORY, 1_000_000)).toBe(`${SECTION}\n\n${backSection(back, DIRECTORY)}\n\n${mine}`);
  });

  it("replaces the lines from the opening marker to the closing marker and changes no other line, with the lines ended as the body ends them", () => {
    for (const end of ["\n", "\r\n"]) {
      const body = ["A person's line above.", "", ...OLD, "", "A person's line below, with `<!-- a comment -->` in it.", ""].join(end);
      expect(withInspectionSection(body, SECTION)).toBe(["A person's line above.", "", ...SECTION.split("\n"), "", "A person's line below, with `<!-- a comment -->` in it.", ""].join(end));
    }
    // A marker line is one of the two markers with spaces and tabs at its ends, and with no other character there.
    expect(withInspectionSection(`  ${SECTION_OPEN} \nold\n${SECTION_CLOSE}\t\nbelow`, SECTION)).toBe(`${SECTION}\nbelow`);
    expect(withInspectionSection(`\u0085${SECTION_OPEN}\nold\n\ufeff${SECTION_CLOSE}\n`, SECTION)).toBe(`${SECTION}\n\n\u0085${SECTION_OPEN}\nold\n\ufeff${SECTION_CLOSE}\n`);
  });

  it("puts the section before the body's first line where the body holds no marker line, and is the section alone for an empty body", () => {
    expect(withInspectionSection("A person's body.\n", SECTION)).toBe(`${SECTION}\n\nA person's body.\n`);
    expect(withInspectionSection("", SECTION)).toBe(`${SECTION}\n`);
  });

  it("refuses a body with two opening markers, with two closing markers, with an opening marker and no closing one after it, and with a closing marker alone, saying which", () => {
    const refused = (body: string): string => {
      try {
        withInspectionSection(body, SECTION);
        return "replaced";
      } catch (error) {
        return error instanceof Error ? error.message : String(error);
      }
    };
    expect(refused([...OLD, ...OLD].join("\n"))).toBe(`the body holds 2 \`${SECTION_OPEN}\` lines, and Owlery replaces one inspection section`);
    expect(refused([SECTION_OPEN, "x", SECTION_CLOSE, SECTION_CLOSE].join("\n"))).toBe(`the body holds 2 \`${SECTION_CLOSE}\` lines, and Owlery replaces one inspection section`);
    expect(refused([SECTION_OPEN, "x"].join("\n"))).toBe(`the body holds no \`${SECTION_CLOSE}\` line after its \`${SECTION_OPEN}\` line, so Owlery cannot tell where its inspection section ends`);
    expect(refused([SECTION_CLOSE, "x", SECTION_OPEN].join("\n"))).toBe(`the body holds no \`${SECTION_CLOSE}\` line after its \`${SECTION_OPEN}\` line, so Owlery cannot tell where its inspection section ends`);
    expect(refused(["x", SECTION_CLOSE].join("\n"))).toBe(`the body holds no \`${SECTION_CLOSE}\` line after its \`${SECTION_OPEN}\` line, so Owlery cannot tell where its inspection section ends`);
  });
});

describe("a role's words in a pull request's body", () => {
  /** Each thing GitHub acts on, in one line a role may write. */
  const SET = "It fixes #12, closes a/b#12, resolves GH-12 and fixes https://github.com/a/b/issues/12, a [text](https://github.com/a/b/issues/12), #13, @name, @team/docs, &num;12 and &commat;name";
  const words = (part: string): string => `${part}: ${SET}`;
  const finding: BackFinding = { ...FIXED, says: words("finding"), places: [{ path: "src/@name/a`b.ts", lines: "12" }] };
  const back = composeBack({ ...RECORDS, rounds: [{ ...RECORDS.rounds[0]!, findings: [finding] }] }, ENTRIES, 0);
  const records: BodyRecords = {
    directory: DIRECTORY,
    block: ["```iadd", ...BLOCK, "```"],
    changelog: `- ${words("changelog")}\n`,
    gate: null,
    decisions: [{ decided: words("decided"), grounds: words("decided's grounds"), state: "decided" }],
    heavy: [{ id: 1, decided: words("heavy"), heavy: words("weight"), grounds: words("heavy's grounds"), waits: true }],
    steps: [{ does: words("does"), how: words("how"), grounds: words("step's grounds") }],
    shots: null,
    testRunner: null,
    path: null,
    withheld: new Set(),
  };

  it("stand quieted in every part that carries them, one for each text a role wrote, and nothing in the whole body is left to quiet (#2063, S1)", () => {
    const body = pullRequestBody(records, back);
    const parts = ["heavy", "weight", "heavy's grounds", "does", "how", "step's grounds", "finding", "changelog", "decided", "decided's grounds"];
    for (const part of parts) expect(body, part).toContain(quietText(words(part)));
    expect(body.split("It fixes #<b></b>12")).toHaveLength(parts.length + 1);
    expect(quietText(body)).toBe(body);
    // Each finding's place stands in code whatever it holds, and Owlery's sections stand as they are without a role's words.
    expect(body).toContain(". ``src/@name/a`b.ts:12``. must. Fixed in `bbbbbbb`.");
    expect(body).toContain(`\n\n${SECTION}\n\n${BACK_OPEN}\n`);
  });

  it("are read with the lines beside them, so a backtick one line leaves open, which pairs with one of the next, leaves no reference live there (S4)", () => {
    const listed = pullRequestBody({ ...records, decisions: [{ decided: "Keep the ` as it is.", grounds: "Then `fixes #12` reads as prose.", state: "decided" }] }, back);
    expect(listed).toContain("  Grounds: Then `fixes #<b></b>12` reads as prose.\n");
  });

  it("are quieted in the sheet of a rewritten body, and every line outside Owlery's sections stands byte for byte, a person's Closes line among them (S6)", () => {
    const above = "Closes #12\n\nThanks to @name, who wrote `#13`.\n\n";
    const below = "\n\n## Notes\n\nFixes https://github.com/a/b/issues/14\n";
    const rewritten = withBackSection(`${above}${SECTION}\n\n${BACK_OPEN}\nold\n${BACK_CLOSE}${below}`, back, DIRECTORY);
    expect(rewritten).toBe(`${above}${SECTION}\n\n${backSection(back, DIRECTORY)}${below}`);
    expect(rewritten).toContain(quietText(words("finding")));
  });

  it("are counted as they are sent, so a changelog that fits as it was written and not once it is quieted gives way to the line that names its record (S7)", () => {
    const changelog = "- It fixes #12\n".repeat(20);
    const plain: BodyRecords = { ...records, changelog: null, decisions: [], heavy: [], steps: [] };
    const room = pullRequestBody({ ...plain, changelog: changelog.replaceAll("#", "") }, back).length + 20;
    expect(pullRequestBody({ ...plain, changelog }, back, room)).toContain(`## What changed\n\n\`${DIRECTORY}/changelog.md\` holds this part.`);
    expect(pullRequestBody({ ...plain, changelog: changelog.replaceAll("#", "+") }, back, room)).toContain("- It fixes +12");
  });
});

describe("the section of the work item's path in a body (#724, H4)", () => {
  const section = (words: string): string => [PATH_OPEN, words, PATH_CLOSE].join("\n");
  const drawn = section("the drawing");
  const records: BodyRecords = { directory: DIRECTORY, block: ["```iadd", ...BLOCK, "```"], changelog: "- It greets.\n", gate: null, decisions: [], heavy: [], steps: [], shots: null, testRunner: null, path: drawn, withheld: new Set() };
  const bare = pullRequestBody({ ...records, path: null }, BACK);

  it("stands last in a body Owlery opens, and is left out before any other part gives way where the body would pass the limit (S15, S16)", () => {
    const whole = pullRequestBody(records, BACK);
    expect(whole).toBe(`${bare}\n${drawn}\n`);
    expect(pullRequestBody(records, BACK, whole.length)).toBe(whole);
    expect(pullRequestBody(records, BACK, whole.length - 1)).toBe(bare);
    expect(pullRequestBody(records, BACK, bare.length - 1)).toBe(pullRequestBody({ ...records, path: null }, BACK, bare.length - 1));
  });

  it("is replaced where it stands, put below Owlery's other sections where the body holds none, and taken out where there is none to draw, and every other line stays the person's (S15)", () => {
    const around = (path: string): string => `Closes #12\n\n${path}${SECTION}\n\n${BACK_PART}\n\nA person's line.\n`;
    expect(withSections(around(`${section("old")}\n\n`), records, BACK)).toBe(around(`${drawn}\n\n`));
    const added = `Closes #12\n\n${SECTION}\n\n${BACK_PART}\n\n${drawn}\n\nA person's line.\n`;
    expect(withSections(around(""), records, BACK)).toBe(added);
    expect(withSections(added, records, BACK)).toBe(added);
    expect(withSections(added, { ...records, path: null }, BACK)).toBe(around(""));
  });

  it("is taken out of a body it would carry past the limit, and only then does a list of the sheet's findings give way (S16)", () => {
    const body = `${SECTION}\n\n${BACK_PART}\n\n${section("a drawing that is longer than the new one")}\n`;
    const [whole, without] = [withSections(body, records, BACK), withSections(body, { ...records, path: null }, BACK)];
    expect(withSections(body, records, BACK, whole.length)).toBe(whole);
    expect(withSections(body, records, BACK, whole.length - 1)).toBe(without);
    expect(withSections(body, records, BACK, without.length)).toBe(without);
    expect(without).toContain("The greeting misses its full stop.");
    expect(withSections(body, records, BACK, without.length - 1)).toBe(`${SECTION}\n\n${backSection(BACK, DIRECTORY, 1)}\n`);
  });

  it("is one: a body with a second marker line of it is refused, and a changelog that holds one is named by its record", () => {
    expect(() => withSections(`${SECTION}\n${drawn}\n${drawn}\n`, records, BACK)).toThrow(`the body holds 2 \`${PATH_OPEN}\` lines, and Owlery replaces one section of the work item's path`);
    expect(pullRequestBody({ ...records, changelog: `- The body holds\n${PATH_CLOSE}\n` }, BACK)).toContain(`## What changed\n\n\`${DIRECTORY}/changelog.md\` holds this part.`);
  });
});
