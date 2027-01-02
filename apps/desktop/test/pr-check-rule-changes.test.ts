// layer: process
// How the pull request check reads a design's `## Rule changes` that is not
// written as the role bundle's form shows it (`pr-check/skills/settle/scripts/
// rule_changes.py#parse`): a section that holds no operation, as the
// AgenticSeal plugin writes one, is named and not refused for it (#735), and
// operations in a code fence are read as with none (#1994). The form's own
// examples, read by the same reader, stand in `pr-check-records.test.ts`.
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import { ownPath } from "./own-repository";
import { bytecode, check, cleanups, clearedBuild, runsTheCheck } from "./pr-check-cases";
import { world } from "./worlds";

const PR_CHECK = ownPath("pr-check", __filename);
runsTheCheck(__filename);

type Parsed = { ops: [string, string, string | null, string | null, string | null, number][] | null; errors: [number, string][]; unread: [number, string][]; markdown: boolean[] };

const HEAD = ["# Design: x", "", "## Rule changes", ""];
const FOOT = ["", "## Removes", "", "Nothing.", ""];
/** The design's line of `## Rule changes`, and of the first line after it that is not blank. */
const [HEADING, FIRST] = [3, 5];

/** Each section as the check's reader parses it, in a design between a heading above it and a section below it, in one process. */
function parsed(sections: string[][]): Parsed[] {
  const script = [
    "import json, sys",
    "sys.path.insert(0, sys.argv[1])",
    "import rule_changes",
    "def said(text):",
    "    found = rule_changes.parse(text, 'docs')",
    "    ops = found.ops and [[op.kind, op.file, op.section, op.old, op.new, op.line, op.lines] for op in found.ops]",
    "    return {'ops': ops, 'errors': found.errors, 'unread': found.unread, 'markdown': [rule_changes.of_the_markdown(why) for _, why in found.errors]}",
    "json.dump([said(text) for text in json.load(sys.stdin)], sys.stdout)",
  ].join("\n");
  const input = JSON.stringify(sections.map((lines) => [...HEAD, ...lines, ...FOOT].join("\n")));
  const run = spawnSync("python3", ["-c", script, join(PR_CHECK, "skills", "settle", "scripts")], { input, encoding: "utf8", env: { PATH: process.env.PATH ?? "/usr/bin:/bin", PYTHONPYCACHEPREFIX: bytecode } });
  if (run.error) throw run.error;
  expect(run.status, run.stderr).toBe(0);
  return JSON.parse(run.stdout) as Parsed[];
}

const TABLE = ["| Rule | Document |", "|---|---|", "| **A gate reads one record.** Its reader is one. | `docs/architecture.md` *The gate* |"];
/** What the refusal of a line that is no part of an operation says, and how an operation is written with it. */
const OUTSIDE = "a line outside an operation: each opens with `- add`, `- change`, `- remove` or `- nothing` alone on its line, and its fields stand below it, each indented two spaces";
const NO_FIELD = "a line that is not a field of the operation above: a field is `<name>: <value>` indented two spaces, and its value goes on below it indented four";
const NO_OPERATION = expect.stringContaining("`## Rule changes` holds no operation") as string;

/** A cleared work item whose design holds `lines` under `## Rule changes`. */
const designed = (...lines: string[]) => world(() => clearedBuild({ "agentory/threads/1-x/frame/design.md": [...HEAD, ...lines, ...FOOT].join("\n") }));
const tabled = designed(...TABLE);
const fenced = designed("```", "- nothing", "  why: the repository holds no policy root, and the work changes what the code does and no rule.", "```");

afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

describe("a `## Rule changes` that holds no operation", () => {
  it("is named once at its heading with its first line quoted, and not refused for holding none: the plugin's table, a sentence that nothing changes in each way a person writes it, a table in a fence or below a heading, prose whose code span crosses lines, a list, and a section left empty (F1, F2, F4)", () => {
    const none = [TABLE, ["No rule changes."], ["nothing — the work moves a file."], ["- Nothing changes."], ["- nothing — the work moves a file."], ["- Nothing: the repository holds no policy root."], ["- none"], ["- None."], ["Why: the work changes no rule."], ["- none", "  why: the work changes no rule."], ["```", ...TABLE, "```"], ["### Rule changes", ...TABLE], ["The span `opens here", "and closes` here."], ["- The gate reads one record."], []];
    for (const [index, found] of parsed(none).entries()) {
      expect(found, String(none[index])).toEqual({ ops: [], errors: [], unread: [[HEADING, NO_OPERATION]], markdown: [] });
      const [first] = none[index] ?? [];
      expect(found.unread[0]?.[1].endsWith(first === undefined ? ". The section is empty" : `. The section's first line reads: ${first}`), String(none[index])).toBe(true);
    }
  });

  it("is told from one that holds a line of the form: the fields below an operation whose own line is misspelt have the section refused at its first line, and with no field below it the line is named and not refused (F3)", () => {
    const fields = ["  file: docs/a.md", "  section: A", "  from: The old rule.", "  to: The new one."];
    const lines = ["- change docs/a.md", "* change", "-  change", "  - change", "1. change", "- **change** docs/a.md", "- `change` docs/a.md", "- chnage docs/a.md"];
    const wrong = [...lines.map((line) => [line, ...fields]), fields, ["- the operations", "", "  ```", "  - change", ...fields.map((line) => `  ${line}`), "  ```"], ...fields.map((line) => ["The rule moves.", line])];
    for (const [index, found] of parsed(wrong).entries()) expect(found, String(wrong[index])).toEqual({ ops: [], errors: [[FIRST, OUTSIDE]], unread: [], markdown: [false] });
    for (const [index, found] of parsed(lines.map((line) => [line])).entries()) expect(found, lines[index]).toEqual({ ops: [], errors: [], unread: [[HEADING, expect.stringContaining(`reads: ${String(lines[index]).trim()}`)]], markdown: [] });
  });

  it("is not refused by the whole check, which names it as not read, and a cleared work item passes (F1)", async () => {
    const made = await tabled.copy(cleanups);
    const ran = check(made, "ready");
    expect(ran.output.split("\n").filter((line) => line.includes("frame/design.md"))).toEqual([expect.stringMatching(/^agentory\/threads\/1-x\/frame\/design\.md:3 {2}not read: `## Rule changes` holds no operation/u)]);
    expect(ran.exit, ran.output).toBe(0);
  });

  it("keeps each refusal where one line is the form's or a line hides others: prose above an item, `- none` above one, a fence whose first line is prose, a heading above one, a comment line and a fence that never closes in a section with no operation too, a code span that crosses lines and a second section; and which of them are errors of the Markdown, which name no release (F3, F4, V5)", () => {
    const rows: [string[], [number, unknown], markdown?: true][] = [
      [["The rule moves.", "- nothing"], [FIRST, OUTSIDE]],
      [["- none", "- nothing"], [FIRST, "`none` is not one of add, change, remove, nothing"]],
      [["```", "The rule moves.", "- nothing", "```"], [FIRST, OUTSIDE]],
      [["   ```", "- nothing", "   ```"], [FIRST, OUTSIDE]],
      [["```", "- nothing", "```", "The rule moves."], [FIRST + 3, NO_FIELD]],
      [["No rule changes.", "<!-- a comment -->"], [FIRST + 1, expect.stringContaining("the line begins with `<!--`, and `## Rule changes` carries no HTML comment")], true],
      [["<!-- a comment -->", ...TABLE], [FIRST, expect.stringContaining("the line begins with `<!--`")], true],
      [["```", ...TABLE], [FIRST, expect.stringContaining("a fence opened here never closes")], true],
      [["### Rule changes", "- nothing"], [FIRST, OUTSIDE]],
      [["No rule changes.", "```", "x"], [FIRST + 1, expect.stringContaining("a fence opened here never closes")], true],
      [["```", "- nothing"], [FIRST, expect.stringContaining("a fence opened here never closes")], true],
      [["- nothing", "  why: the span `opens here", "    and closes` here."], [FIRST + 2, expect.stringContaining("this line begins inside a code span")], true],
      [["- nothing", "", "## Rule changes", "", "- nothing"], [FIRST + 2, "a second `## Rule changes`"], true],
    ];
    parsed(rows.map(([lines]) => lines)).forEach((found, index) => {
      expect(found.errors, String(rows[index]?.[0])).toEqual([rows[index]?.[1]]);
      expect(found.markdown, String(rows[index]?.[0])).toEqual([rows[index]?.[2] ?? false]);
      expect(found.unread.filter(([, why]) => why.includes("holds no operation"))).toEqual([]);
    });
  });
});

describe("operations in a code fence", () => {
  it("read as the same operations, refusals and notices at the same lines as with the fence's lines taken out (F6)", () => {
    const add = ["- add", "  file: docs/a.md", "  to: **A rule.** Its grounds", "    go on.", "", "    check: apps/desktop/test/a.test.ts"];
    const remove = ["- remove", "  file: docs/b.md", "  section: B", "  from: The old one."];
    /** Null stands for a fence's line, which the second reading does without. */
    const F = (line: string): { fence: string } => ({ fence: line });
    const sections: (string | { fence: string })[][] = [
      [F("```"), "- nothing", "  why: the repository holds no policy root.", F("```")],
      [F("~~~~ text"), "", ...add, F("~~~~")],
      [F("```md"), ...add, F("```"), "", F("```"), ...remove, F("```"), ...remove],
      // A fence within the fence, and a value that goes on below its fence.
      [F("````"), ...add, F("```"), ...remove, F("```"), F("````"), "    and on."],
      // What is wrong of an operation is refused at the same line.
      [F("```"), "- replace", "  file: docs/a.md", F("```")],
      [F("```"), "- add", "  file: src/a.md", "  to: x", F("```")],
      [F("```"), "- change", "  file: docs/a.md", F("```")],
      [F("```"), "- none", F("```")],
      ["The rule moves.", F("```"), ...add, F("```")],
      [F("```"), ...add, F("```"), "The rule moves."],
      [F("```"), "- nothing", "<!-- a comment -->", F("```")],
      [F("```"), ...add, F("```"), "", "### Rule  Changes"],
    ];
    const line = (entry: string | { fence: string }): string => (typeof entry === "string" ? entry : entry.fence);
    const read = parsed(sections.map((entries) => entries.map(line)));
    const bare = parsed(sections.map((entries) => entries.filter((entry) => typeof entry === "string")));
    read.forEach((found, index) => {
      const entries = sections[index] ?? [];
      // The line of the design with its fences that each line of the design without them is.
      const kept = entries.flatMap((entry, n) => (typeof entry === "string" ? [FIRST + n] : []));
      const moved = (n: number): number => (n < FIRST ? n : (kept[n - FIRST] ?? NaN));
      const want = bare[index] as Parsed;
      want.errors = want.errors.map(([n, why]) => [moved(n), why]);
      want.unread = want.unread.map(([n, why]) => [moved(n), why]);
      want.ops = want.ops && want.ops.map(([kind, file, section, old, to, n, ...lines]) => {
        const [held = {}] = lines as unknown as [Record<string, [number, string][]>?];
        return [kind, file, section, old, to, moved(n), Object.fromEntries(Object.entries(held).map(([name, parts]) => [name, parts.map(([at, text]) => [moved(at), text])]))] as unknown as [string, string, string | null, string | null, string | null, number];
      });
      expect(found, entries.map(line).join("\n")).toEqual(want);
    });
    // What the comparison stands on is read: the operations of the first sections, and a refusal of the rest.
    expect(read.map(({ ops, errors }) => [ops?.map(([kind]) => kind), errors.length])).toEqual([
      [[], 0],
      [["add"], 0],
      [["add", "remove", "remove"], 0],
      [["add", "remove"], 0],
      ...Array.from({ length: 3 }, () => [[], 1]),
      // `- none` in a fence says that nothing changes, as it does with none.
      [[], 0],
      ...Array.from({ length: 3 }, () => [[], 1]),
      [[], 1],
    ]);
  });

  it("end at no heading the fence holds, which is refused at its line, and lose no operation below it (F6)", () => {
    const group = (heading: string): string[] => ["```", "- add", "  file: docs/a.md", "  to: A rule.", "", heading, "", "- ad", "  file: docs/b.md", "```"];
    const read = parsed(["## docs/b.md", "# B", "### B", "## Rule changes"].map(group));
    for (const found of read) expect(found).toEqual({ ops: [], errors: [[FIRST + 5, NO_FIELD]], unread: [], markdown: [false] });
  });

  it("pass the whole check in the section a framer of a real run wrote, `- nothing` in a fence, on a cleared work item, with no line said of the design (F6, #1994)", async () => {
    const made = await fenced.copy(cleanups);
    const ran = check(made, "ready");
    expect(ran.output).not.toContain("frame/design.md");
    expect(ran.exit, ran.output).toBe(0);
  });
});
