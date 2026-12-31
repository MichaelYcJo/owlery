// layer: process
// The releases a refusal of the pull request check names where a record holds
// a line the check does not know (#735): the check's own, read from
// `apps/desktop/package.json` beside its folder, and those the work item's
// records name as their writer (`pr-check/lib/writer.py`). A run whose fact is
// which release the check is runs a copy of the folder with a `package.json`
// of the case's own beside it, or with none.
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { ownPath } from "./own-repository";
import { bytecode, check, cleanups, clearedBuild, commitAll, gated, runsTheCheck, section, write } from "./pr-check-cases";
import { world } from "./worlds";

const PR_CHECK = ownPath("pr-check", __filename);
runsTheCheck(__filename);

const THREAD = "agentory/threads/1-x";
/** What each sentence on the releases opens with, where the check's own reads and where it does not. */
const SENTENCE = /This check is Owlery|The release of Owlery this check is of/u;

const cleared = world(clearedBuild);

/** The folder that holds the copy of `pr-check/`, with the `package.json` of the run beside it. */
let copy = "";
beforeAll(() => {
  copy = realpathSync(mkdtempSync(join(tmpdir(), "owlery-check-copy-")));
  cpSync(PR_CHECK, join(copy, "pr-check"), { recursive: true, filter: (path) => !path.endsWith("__pycache__") });
});
afterAll(() => rmSync(copy, { recursive: true, force: true }));
afterEach(async () => {
  for (const cleanup of cleanups.splice(0).reverse()) await cleanup();
});

/** Runs the copy, which is of the release `own` or, where `own` is null, stands with no file that names one, on the repository as a ready pull request. */
function checkAt(own: string | null, made: { base: string; repo: string }): { exit: number | null; output: string } {
  rmSync(join(copy, "apps"), { recursive: true, force: true });
  if (own !== null) write(copy, "apps/desktop/package.json", JSON.stringify({ version: own }));
  const payload = join(made.base, "copy.json");
  writeFileSync(payload, JSON.stringify({ pull_request: { draft: false, body: "hello" } }));
  const run = spawnSync("python3", [join(copy, "pr-check", "skills", "code-review", "scripts", "chain_check.py"), "--baseline", "main"], {
    cwd: made.repo,
    encoding: "utf8",
    env: { PATH: process.env.PATH ?? "/usr/bin:/bin", HOME: made.base, GITHUB_EVENT_PATH: payload, PYTHONPYCACHEPREFIX: bytecode },
  });
  if (run.error) throw run.error;
  return { exit: run.status, output: `${run.stdout}${run.stderr}` };
}

/** The lines the check printed at `file` of the work item. */
const at = (output: string, file: string): string[] => output.split("\n").filter((line) => line.startsWith(`${THREAD}/${file}:`));

/** Commits an inspection whose newest verdict block names the rules of `owlery` and holds one key no form has. */
const unknownInspection = (made: { repo: string; gate: string }, owlery: string): void => {
  write(made.repo, `${THREAD}/inspection.md`, `# Inspection: 1-x\n\n${section(1, made.gate, `rules: owlery ${owlery}`, "weather: fair")}`);
  commitAll(made.repo, "chore: record the inspector's verdict", "1-x");
};

describe("a refusal of a line the check does not know", () => {
  it("names the release of AgenticSeal the gate's record names, the check's own from this repository, and what the repository's workflow moves to (V1)", async () => {
    const made = await cleared.copy(cleanups);
    write(made.repo, `${THREAD}/trail/gate.md`, ["# Broad gate: 1-x", "", "```aicd", `run: ${made.gate} against ${made.gate}`, "plugin: 0.68.0", "```", "", "```aicd", `run: ${made.gate} against ${made.gate}`, "weather: fair", "plugin: 0.70.0", "```", ""].join("\n"));
    commitAll(made.repo, "chore: record the broad gate's run", "1-x");
    const ran = check(made, "ready");
    expect(at(ran.output, "trail/gate.md")).toEqual([
      expect.stringMatching(/^agentory\/threads\/1-x\/trail\/gate\.md:10 {2}`weather: fair` is no field of a run block/u),
    ]);
    const [said = ""] = at(ran.output, "trail/gate.md");
    const { version } = JSON.parse(readFileSync(ownPath("apps/desktop/package.json", __filename), "utf8")) as { version: string };
    expect(said).toContain(`. This check is Owlery ${version}'s, and the work item's records name AgenticSeal 0.70.0 and Owlery 0.0.2 as what wrote them. Where AgenticSeal 0.70.0 wrote the line as its form has it, the repository's inspection workflow moves to a release of Owlery that reads it.`);
    expect(said).not.toContain("newer");
    expect(ran.exit).toBe(1);
  });

  it("says that a newer Owlery than the check's wrote the record and that the repository's workflow moves to it, and says nothing of a newer one where the record's is the check's own (V2, V3)", async () => {
    const made = await cleared.copy(cleanups);
    unknownInspection(made, "1.3.0");
    const [newer = ""] = at(checkAt("1.2.0", made).output, "inspection.md");
    expect(newer).toContain("`weather: fair` is no field of a verdict block");
    expect(newer).toContain(". This check is Owlery 1.2.0's, and the work item's records name Owlery 1.3.0 as what wrote them. Owlery 1.3.0 is newer than this check: where it wrote the line, the repository's inspection workflow moves to that version.");
    const [same = ""] = at(checkAt("1.3.0", made).output, "inspection.md");
    expect(same).toMatch(/ This check is Owlery 1\.3\.0's, and the work item's records name Owlery 1\.3\.0 as what wrote them\.$/u);
  });

  it("judges as it does otherwise where no file beside its folder names its release, and says that the release could not be read (V4)", async () => {
    const made = await cleared.copy(cleanups);
    const passed = checkAt(null, made);
    expect(passed).toEqual(checkAt("1.2.0", made));
    expect(passed.exit, passed.output).toBe(0);
    unknownInspection(made, "1.3.0");
    const unread = checkAt(null, made);
    const read = checkAt("1.2.0", made);
    const cut = (output: string): string => output.split("\n").map((line) => line.split(SENTENCE)[0]).join("\n");
    expect(cut(unread.output)).toBe(cut(read.output));
    expect(unread.exit).toBe(1);
    expect(at(unread.output, "inspection.md")[0]).toMatch(/\. The release of Owlery this check is of could not be read, and the work item's records name Owlery 1\.3\.0 as what wrote them\.$/u);
  });

  it("carries the releases after a key, a first line, a value and an operation no form holds, one refusal of each record, and after none of the Markdown around a block nor of a state (V5)", async () => {
    const made = await cleared.copy(cleanups);
    const round = (...lines: string[]): string => ["# Review round 1: 1-x", "", ...lines, "", "## Findings", "", "## Confirmations", ""].join("\n");
    const design = (...lines: string[]): string => ["# Design: x", "", "## Rule changes", "", ...lines, ""].join("\n");
    const records = ["trail/rounds/round-1.md", "trail/gate.md", "inspection.md", "frame/design.md"];
    const commit = (texts: string[]): string => {
      records.forEach((file, index) => write(made.repo, `${THREAD}/${file}`, texts[index] ?? ""));
      commitAll(made.repo, "docs: the records", "1-x");
      return check(made, "ready").output;
    };
    const unknown = commit([
      round("```aicd", `target: ${made.gate} against main`, "weather: fair", "```"),
      ["```aicd", "weather: fair", "```", ""].join("\n"),
      ["```aicd", `target: ${made.gate} against main`, "Verdict: splendid", "```", ""].join("\n"),
      design("- replace", "  file: docs/x.md"),
    ]);
    const said = ["`weather: fair` is no field of a round block", "`weather: fair` opens no `aicd` block", "`Verdict: splendid` does not read whole", "`replace` is not one of add, change, remove, nothing"];
    records.forEach((file, index) => {
      const lines = at(unknown, file).filter((line) => line.includes(said[index] ?? ""));
      expect(lines, file).toEqual([expect.stringContaining(", and no record of the work item names the release that wrote it.")]);
    });
    // The four lines above are the only ones that carry it, a state's among those that do not.
    expect(unknown.split("\n").filter((line) => SENTENCE.test(line))).toHaveLength(4);

    const markdown = commit([
      round("<!-- a comment", "```aicd", `target: ${made.gate} against main`, "```", "-->"),
      ["```aicd", `run: ${made.gate} against ${made.gate}`, ""].join("\n"),
      ["```aicd", `target: ${made.gate} against main`, "Verdict: cleared", "```", "", "- ```aicd", ""].join("\n"),
      design("- nothing", "", "```", "  why: x"),
    ]);
    const around = ["the block may be commented out", "the block opened here has no closing line", "something stands before the opener of a block", "a fence opened here never closes"];
    records.forEach((file, index) => expect(at(markdown, file).filter((line) => line.includes(around[index] ?? "")), file).toHaveLength(1));
    expect(markdown).not.toMatch(SENTENCE);
  });

  it("refuses a newer section of the inspection whose verdict's block is misspelt, at its heading's line and with no release after it, in place of the cleared verdict above it (S40 of #2237)", async () => {
    const made = await cleared.copy(cleanups);
    const text = readFileSync(join(made.repo, THREAD, "inspection.md"), "utf8");
    write(made.repo, `${THREAD}/inspection.md`, `${text}\n## Run 2\n\n\`\`\`aicd \ntarget: ${made.gate} against main\nVerdict: withheld reason: a\n\`\`\`\n`);
    commitAll(made.repo, "chore: record the inspector's verdict", "1-x");
    const ran = check(made, "ready");
    expect(at(ran.output, "inspection.md").filter((line) => !line.includes("three backticks and a word"))).toEqual([expect.stringMatching(/^agentory\/threads\/1-x\/inspection\.md:\d+ {2}`## Run 2` stands below the newest verdict that reads, .* or delete it$/u)]);
    expect([ran.exit, SENTENCE.test(ran.output)]).toEqual([1, false]);
  });

  it("carries no release where a cleared work item's inspection lapsed and its gate's run is behind (V5)", async () => {
    const made = await cleared.copy(cleanups);
    write(made.repo, "x", "x, changed\n");
    commitAll(made.repo, "fix: x", "1-x");
    const ran = check(made, "ready");
    expect(at(ran.output, "inspection.md")[0]).toContain("the inspection lapsed");
    expect(ran.output).not.toMatch(SENTENCE);
    expect(ran.exit).toBe(1);
  });
});

describe("the reading of the releases", () => {
  it("takes the last whole line of each record that names one, orders Owlery's versions as semantic versions and names one that is none without ordering it (V3, H1)", () => {
    const gate = (...lines: string[]): string => ["```aicd", ...lines, "```", ""].join("\n");
    const inspection = (rules: string): string => gate("weather: fair", `rules: owlery ${rules}`);
    // The check's own release, the gate's record, the inspection, and how the sentence ends.
    const rows: [string | null, string | null, string | null, string][] = [
      ["1.2.0", null, null, "This check is Owlery 1.2.0's, and no record of the work item names the release that wrote it."],
      ["1.2.0", null, inspection("1.1.9"), "name Owlery 1.1.9 as what wrote them."],
      ["1.2.0-next", null, inspection("1.2.0"), "Owlery 1.2.0 is newer than this check: where it wrote the line, the repository's inspection workflow moves to that version."],
      ["1.2.0", null, inspection("1.2.0-next"), "name Owlery 1.2.0-next as what wrote them."],
      ["1.9.0", null, inspection("1.10.0"), "newer than this check: where it wrote the line, the repository's inspection workflow moves to that version."],
      ["1.2.0-next.2", null, inspection("1.2.0-next.10"), "newer than this check: where it wrote the line, the repository's inspection workflow moves to that version."],
      ["1.2.0", null, inspection("tomorrow"), "name Owlery tomorrow as what wrote them."],
      ["today", null, inspection("9.9.9"), "This check is Owlery today's, and the work item's records name Owlery 9.9.9 as what wrote them."],
      ["1.2.0", gate("plugin: 0.70.0", "a plugin: 0.71.0", "plugin: 0.72.0 or later"), null, "name AgenticSeal 0.70.0 as what wrote them. Where AgenticSeal 0.70.0 wrote the line as its form has it, the repository's inspection workflow moves to a release of Owlery that reads it."],
      ["1.2.0", gate("plugin: 0.70.0", "plugin: 0.69.2"), null, "Where AgenticSeal 0.69.2 wrote the line as its form has it, the repository's inspection workflow moves to a release of Owlery that reads it."],
    ];
    const script = "import json, sys\nsys.path.insert(0, sys.argv[1])\nimport writer\njson.dump([writer.sentence(*row) for row in json.load(sys.stdin)], sys.stdout)";
    const run = spawnSync("python3", ["-c", script, join(PR_CHECK, "lib")], { input: JSON.stringify(rows.map((row) => row.slice(0, 3))), encoding: "utf8", env: { PATH: process.env.PATH ?? "/usr/bin:/bin", PYTHONPYCACHEPREFIX: bytecode } });
    if (run.error) throw run.error;
    expect(run.status, run.stderr).toBe(0);
    (JSON.parse(run.stdout) as string[]).forEach((said, index) => {
      const [own, , , ends = ""] = rows[index] ?? [];
      expect(said.endsWith(ends), `${String(own)}: ${said}`).toBe(true);
    });
  });
});
