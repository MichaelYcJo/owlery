// layer: process
// What the pull request check reads of a `pr.md` a run under the AgenticSeal
// plugin wrote, and of the plan and the closing memo beside it (#703,
// `pr-check/lib/first_part.py`). The work item of these cases is one whose
// verdict block holds no `rules:` line, as that plugin writes it.
import { afterEach, describe, expect, it } from "vitest";
import { check, cleanups, clearedBuild, commitAll, DAEMONS_LINES, gated, inspected, reviewedBuild, runsTheCheck, section, write } from "./pr-check-cases";
import { git } from "./repositories";
import { world } from "./worlds";

runsTheCheck(__filename);

const THREAD = "agentory/threads/1-x";
const PREFIX = "Which prefix the pull request's title takes";
/** What a refusal says of the releases, as each refusal of a line the check does not know does. */
const RELEASES = /\. This check is Owlery \S+'s, and no record of the work item names the release that wrote it\.$/u;

/** A plan whose table of judgments holds the rows given. */
const plan = (...rows: string[]): string =>
  ["# Plan: x", "", "| Approach | Verdict |", "|---|---|", `| ${PREFIX} | a row of another table |`, "", "## Judgments of the run", "", "| Date | Judgment | Grounds | Judged against |", "|---|---|---|---|", ...rows, ""].join("\n");
const ROW = `| 2026-12-25 | ${PREFIX}: \`fix:\` | it mends | the roadmap |`;

/** The closing memo of the rows given, each a block's lines. */
const memo = (...blocks: string[][]): string => ["# Closing memo: 1-x", "", "## Not verified", "", ...blocks.flatMap((lines) => ["```aicd", ...lines, "```", ""])].join("\n");
const openRow = (id: number, item: string, answerer: string): string[] => [`unverified: ${String(id)}`, `item: ${item}`, `answerer: ${answerer}`, "state: open"];
const closedRow = (id: number): string[] => [`unverified: ${String(id)}`, "item: a closed row", "answerer: the broad run", "state: closed", "closure: the run"];

const underThePlugin = world(() => {
  const made = reviewedBuild();
  gated(made);
  inspected(made, section(1, made.gate));
  return made;
});
const underTheDaemon = world(clearedBuild);

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** The files of the work item that follow the verdict, so that the inspection stands. */
const CLOSING = ["pr.md", "inspection.md"];

/**
 * Commits the files of the work item given, clears it again by a verdict block with `block`'s lines where one of them is no closing record, and runs the check on the ready pull request. `said` is each line it printed at `file`.
 */
function checked(made: { base: string; repo: string }, files: Record<string, string>, ...block: string[]): { exit: number | null; output: string; said: (file: string) => string[] } {
  const commit = (paths: string[], subject: string): void => {
    for (const path of paths) write(made.repo, `${THREAD}/${path}`, files[path] ?? "");
    if (git(made.repo, "status", "--porcelain") !== "") commitAll(made.repo, subject, "1-x");
  };
  const records = Object.keys(files).filter((path) => !CLOSING.includes(path));
  commit(records, "docs: the records");
  if (records.length > 0) inspected(made, section(1, git(made.repo, "rev-parse", "HEAD").trim(), ...block));
  commit(Object.keys(files).filter((path) => CLOSING.includes(path)), "chore: write the pull request's first part");
  const ran = check(made, "ready");
  return { ...ran, said: (file) => ran.output.split("\n").filter((line) => line.startsWith(`${THREAD}/${file}:`)) };
}

/** The lines of `pr.md` the check refused, by number, each refusal naming the form and the releases. */
function refusedLines(said: string[]): number[] {
  return said.map((line) => {
    expect(line).toContain("not a line of the file's form: a line of `pr.md` is blank, `Closes #<n>` or `Part of #<n>`");
    expect(line).toMatch(RELEASES);
    return Number(/:(\d+) {2}/u.exec(line)?.[1]);
  });
}

describe("the lines of a `pr.md` the AgenticSeal plugin wrote", () => {
  it("refuses each line outside the form at its line and names the form: a sentence alone, one after a `Closes` on its line, a heading, a table, and each line close to one of the form's (P1)", async () => {
    const lines = [
      "Closes #1.",
      "",
      "Owlery now names what it could not read.",
      "Closes #1. It names what it could not read.",
      "## What changed",
      "| a | b |",
      "| --- | --- |",
      "Closes #1, #2",
      "Closes #0",
      "Closes#1",
      "closes #1 Fixes #2",
      "Closes #1..",
      '- "the words" (no path)',
      '- "the words" (`frame/plan.md`) and more',
      '- "" (`frame/plan.md`)',
      "Seen: 🤖 Generated with a tool",
      "<!-- a comment -->",
    ];
    const ran = checked(await underThePlugin.copy(cleanups), { "pr.md": `${lines.join("\n")}\n` });
    expect(refusedLines(ran.said("pr.md"))).toEqual(lines.map((_, index) => index + 1).slice(2));
    expect(ran.exit).toBe(1);
  });

  it("refuses nothing for each kind of line the form holds (P2)", async () => {
    const made = await underThePlugin.copy(cleanups);
    const lines = [
      "Closes #1.",
      "Closes #1. Closes #2.",
      "part of #3, closes #4 and Closes #5",
      "Part of #6, and Closes #7.",
      " \t",
      '- "A wait" (`frame/grounding.md` *Alternatives dropped*)',
      '- "He said "no" (twice)" (`frame/questions.md` 2)',
      "Answered 2026-11-22   by the session, before the first edit.",
      "🤖 Generated with [Claude Code](https://claude.com/claude-code)",
      "Co-Authored-By: Claude Code <noreply@anthropic.com>",
    ];
    const ran = checked(made, { "pr.md": lines.join("\n"), "frame/plan.md": plan(ROW), "gaps.md": memo(closedRow(1)) });
    expect(ran.output).not.toContain("pr.md");
    expect(ran.exit, ran.output).toBe(0);
  });
});

describe("the reason for the title's prefix in the plan", () => {
  it("refuses a plan with no row for it under the judgments of the run, or with one in other words, and refuses nothing for the row where no plan stands (P3)", async () => {
    const made = await underThePlugin.copy(cleanups);
    const without = checked(made, { "pr.md": "Closes #1.\n" });
    expect(without.said("frame/plan.md")).toEqual([]);
    expect(without.exit, without.output).toBe(0);
    const other = `| 2026-12-25 | The title's prefix: \`fix:\` | ${PREFIX} | the roadmap |`;
    const fenced = ["```", ROW, "```"].join("\n");
    for (const text of [plan(other), plan(other, "", fenced), `${plan(other)}\n## Later\n\n| Date | Judgment |\n|---|---|\n| 2026-12-25 | ${PREFIX} |\n`, "# Plan: x\n"]) {
      const ran = checked(made, { "frame/plan.md": text });
      expect(ran.said("frame/plan.md"), text).toEqual([expect.stringContaining(`holds no row under \`## Judgments of the run\` whose \`Judgment\` cell opens with \`${PREFIX}\``)]);
      expect(ran.said("frame/plan.md")[0]).toMatch(RELEASES);
      expect(ran.exit).toBe(1);
    }
    expect(checked(made, { "frame/plan.md": plan(other, ROW) }).exit).toBe(0);
    // The words the plugin's releases before 0.53.0 wrote the row in.
    const older = checked(made, { "frame/plan.md": plan(other, `| 2026-12-02 | ${PREFIX}, and which issues it closes: \`fix:\`; #1 | it mends | the roadmap |`) });
    expect(older.exit, older.output).toBe(0);
  });
});

describe("the open rows of the closing memo beside a `Closes`", () => {
  it("names each open row by its number, its item and its answerer at the first `Closes` line and refuses nothing, and names none beside a `Part of` alone (P4)", async () => {
    const made = await underThePlugin.copy(cleanups);
    const files = { "frame/plan.md": plan(ROW), "gaps.md": memo(openRow(1, "the whole suite", "the broad run"), closedRow(2), openRow(4, "a run on Windows", "the person")) };
    const ran = checked(made, { ...files, "pr.md": "Part of #3.\n\nPart of #4, closes #1.\nCloses #2.\n" });
    expect(ran.said("pr.md")).toEqual([
      expect.stringMatching(/pr\.md:3 {2}row 1 of `gaps\.md` is open beside this `Closes`: the whole suite \(who answers: the broad run\)\./u),
      expect.stringMatching(/pr\.md:3 {2}row 4 of `gaps\.md` is open beside this `Closes`: a run on Windows \(who answers: the person\)\./u),
    ]);
    expect(ran.exit, ran.output).toBe(0);
    const part = checked(made, { "pr.md": "Part of #3.\n" });
    expect(part.said("pr.md")).toEqual([]);
    expect(part.exit, part.output).toBe(0);
  });

  it("names what of the memo does not read, beside the open rows that do, and refuses nothing for it (P4)", async () => {
    const made = await underThePlugin.copy(cleanups);
    const files = { "pr.md": "Closes #1.\n", "frame/plan.md": plan(ROW) };
    const texts: [string, string[]][] = [
      ["# Closing memo: 1-x\n\n| Item | Who must answer |\n|---|---|\n| the suite | the run |\n", ["not read: `gaps.md`, so an open row of it beside this `Closes` may be missing here: it holds no block that opens with `unverified:`"]],
      [memo(["unverified: 1", "item: the suite", "state: open"], openRow(2, "a run", "the person")), ["row 2 of `gaps.md` is open", "not read: `gaps.md` line 5, so an open row of it beside this `Closes` may be missing here: row 1 holds no `answerer:` line"]],
      [memo([...openRow(1, "the suite", "the run"), "weather: fair"]), ["not read: `gaps.md` line 10, so an open row of it beside this `Closes` may be missing here: `weather: fair` is no field of a closing memo block"]],
      [`${memo(["unverified: none", "grounds: every run was taken"])}\n\`\`\`aicd x\nunverified: 3\n\`\`\`\n`, ["not read: `gaps.md` line 10, so an open row of it beside this `Closes` may be missing here: not read: ````aicd x` opens a fence like"]],
      [memo(["unverified: none", "grounds: every run was taken"]), []],
    ];
    for (const [text, wanted] of texts) {
      const ran = checked(made, { ...files, "gaps.md": text });
      expect(ran.said("pr.md"), text).toEqual(wanted.map((said) => expect.stringContaining(`pr.md:1  ${said}`)));
      expect(ran.exit, ran.output).toBe(0);
    }
  });
});

describe("a `pr.md` the check does not read", () => {
  it("reads neither the file, nor the plan's row, nor the memo's where the newest verdict block holds the `rules:` line Owlery's daemon writes, or where no verdict block reads (P5, P6)", async () => {
    const files = { "pr.md": "Closes #1.\nA person's own words.\n", "frame/plan.md": plan(), "gaps.md": memo(openRow(1, "the suite", "the run")) };
    const person = await underTheDaemon.copy(cleanups);
    const ran = checked(person, files, ...DAEMONS_LINES);
    expect([...ran.said("pr.md"), ...ran.said("frame/plan.md")]).toEqual([]);
    expect(ran.exit, ran.output).toBe(0);

    const made = await underThePlugin.copy(cleanups);
    expect(checked(made, files).said("pr.md")).toHaveLength(2);
    // The refusals of the inspection arm are the only ones where its record holds no block that reads.
    const none = checked(made, { "inspection.md": "# Inspection: 1-x\n" });
    expect([...none.said("pr.md"), ...none.said("frame/plan.md")]).toEqual([]);
    expect(none.said("inspection.md")).toHaveLength(1);
  });
});
