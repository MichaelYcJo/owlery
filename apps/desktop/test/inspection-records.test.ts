// layer: logic
// The text of the two records the daemon writes at the end of a chain: the
// broad gate's runs in `trail/gate.md` and the inspector's verdicts in
// `inspection.md`. The module reads no file, so each case hands it a text. The
// pull request check's reading of the same records stands in
// `test/pr-check.test.ts`, `test/pr-check-gate.test.ts`,
// `test/pr-check-body.test.ts`, `test/pr-check-post.test.ts` and
// `test/record-blocks.test.ts`.
import { describe, expect, it } from "vitest";
import { RAN_IN_WORKTREE, ignoredSays, ranWhere } from "../src/daemon/gate-where";
import { GATE_FILE, INSPECTION_FILE, baseWord, gateText, holdsNotes, inspectionText, newestRunOf, readBaseWord, readGate, readInspection, runHeading, sectionOf, type Parties } from "../src/daemon/inspection-records";

const F = "```";
const HEAD = "0123abc0123abc0123abc0123abc0123abc01234";
const BASE = "89abcde89abcde89abcde89abcde89abcde89abc";
const LATER = "fedcba9fedcba9fedcba9fedcba9fedcba9fedcb";
const TARGET = `${HEAD} against main`;

/** A run's section as an inspector answers it: the heading, a table, one verdict block of the lines given, and a line of prose below it. */
const answered = (run: number, ...lines: string[]): string => [`## Run ${String(run)}`, "", "| Claim | Source | Result |", "|---|---|---|", "| The guard stands | `src/a.ts:3` | holds |", "", `${F}aicd`, ...lines, F, "", "Nothing else was read.", ""].join("\n");
const SECTION = answered(1, `target: ${TARGET}`, "Verdict: cleared");
const PARTIES: Parties = { builtBy: ["the session", "s-1"], inspectedBy: "s-2", model: "owl-large", version: "0.0.2", workflow: "owl-chain", inspector: "owl-chain" };

describe("the files of the two records", () => {
  it("names each from the work item's directory", () => {
    expect([GATE_FILE, INSPECTION_FILE]).toEqual(["trail/gate.md", "inspection.md"]);
  });
});

describe("the text of a gate record", () => {
  it("opens a first run's record with the work item's heading, then the paragraph of where the check ran and one run block that names the head against the base's commit", () => {
    expect(gateText(null, "1-x", { head: HEAD, base: BASE })).toBe(`# Broad gate: 1-x\n\n${RAN_IN_WORKTREE}\n\n${F}aicd\nrun: ${HEAD} against ${BASE}\n${F}\n`);
  });

  it("appends a later run below what stands, which it leaves as it is, with one blank line between, whether the text ends with a line end or not", () => {
    const first = gateText(null, "1-x", { head: HEAD, base: BASE });
    const block = `${RAN_IN_WORKTREE}\n\n${F}aicd\nrun: ${LATER} against ${BASE}\n${F}\n`;
    expect(gateText(first, "1-x", { head: LATER, base: BASE })).toBe(`${first}\n${block}`);
    const prose = "# Broad gate: 1-x\n\nA note a person left.";
    expect(gateText(prose, "1-x", { head: LATER, base: BASE })).toBe(`${prose}\n\n${block}`);
    // The heading is written once: a record that stands keeps its own first line, whatever it is.
    expect(gateText("A record with no heading.\n", "1-x", { head: LATER, base: BASE })).toBe(`A record with no heading.\n\n${block}`);
  });

  it("writes no run whose head or base is no commit's hash", () => {
    expect(() => gateText(null, "1-x", { head: "main", base: BASE })).toThrow("does not read whole as `run: <value>`");
    expect(() => gateText(null, "1-x", { head: HEAD, base: "main" })).toThrow("does not read whole as `run: <value>`");
  });

  it("appends nothing to a record the reader refuses a line of, and names the file and the line", () => {
    const comment = `# Broad gate: 1-x\n\n<!-- a note\n\n${F}aicd\nrun: ${HEAD} against ${BASE}\n${F}\n-->\n`;
    expect(() => gateText(comment, "1-x", { head: LATER, base: BASE })).toThrow("trail/gate.md holds a line Owlery cannot read, line 5: the block may be commented out, since an HTML comment opens at line 3");
    const verdict = `${F}aicd\ntarget: ${TARGET}\nVerdict: cleared\n${F}\n`;
    expect(() => gateText(verdict, "1-x", { head: LATER, base: BASE })).toThrow("trail/gate.md holds a line Owlery cannot read, line 2: `target: ");
    const open = `# Broad gate: 1-x\n\n${F}aicd\nrun: ${HEAD} against ${BASE}\n`;
    expect(() => gateText(open, "1-x", { head: LATER, base: BASE })).toThrow("trail/gate.md holds a line Owlery cannot read, line 3: the block opened here has no closing line");
  });

  it("holds text above a run block where the earlier run's sentence or the command's notes stand there, as `gateText` writes them, and none in a record of a heading, run blocks and the paragraph of where each check ran, in one that holds no run block, or in text below the newest block (S2)", () => {
    const first = gateText(null, "1-x", { head: HEAD, base: BASE });
    expect(holdsNotes(first, [null])).toBe(false);
    expect(holdsNotes(gateText(first, "1-x", { head: LATER, base: BASE }), [null])).toBe(false);
    expect(holdsNotes(gateText(null, "1-x", { head: HEAD, base: BASE }, "An earlier run failed.", null), [null])).toBe(true);
    expect(holdsNotes(gateText(null, "1-x", { head: HEAD, base: BASE }, null, "The gate passed over a.test.ts."), [null])).toBe(true);
    // A note above an older run is not above the newest: only what the newest run wrote counts, and a later run that wrote none lifts it.
    const noted = gateText(null, "1-x", { head: HEAD, base: BASE }, null, "A note.");
    expect(holdsNotes(noted, [null])).toBe(true);
    expect(holdsNotes(gateText(noted, "1-x", { head: LATER, base: BASE }), [null])).toBe(false);
    // A note the newest run wrote still counts below older blocks, and the older run's note does not join it.
    expect(holdsNotes(gateText(noted, "1-x", { head: LATER, base: BASE }, null, "Another note."), [null])).toBe(true);
    expect(holdsNotes(gateText(gateText(noted, "1-x", { head: LATER, base: BASE }, null, "Another note."), "1-x", { head: "c".repeat(40), base: BASE }), [null])).toBe(false);
    // A record with no run block, and a text that only follows the newest block, stand above no run block.
    expect(holdsNotes("# Broad gate: 1-x\n\nA note.\n", [null])).toBe(false);
    expect(holdsNotes("", [null])).toBe(false);
    expect(holdsNotes(`${first}\nA line below the block.\n`, [null])).toBe(false);
    // Only the first line of the record's start is the heading: the same words anywhere else above the newest block, a first line directly below an older block included, are text, and so is a note on the line directly above the newest block.
    const block = `${F}aicd\nrun: ${HEAD} against ${BASE}\n${F}\n`;
    expect(holdsNotes(`# Broad gate: 1-x\n\n# Broad gate: 1-x\n\n${block}`, [null])).toBe(true);
    expect(holdsNotes(`${first}# Broad gate: 1-x\n\n${block}`, [null])).toBe(true);
    expect(holdsNotes(`# Broad gate: 1-x\n\nA note.\n${block}`, [null])).toBe(true);
    // A first line that is no heading of the gate's is text.
    expect(holdsNotes(`A record with no heading.\n\n${F}aicd\nrun: ${HEAD} against ${BASE}\n${F}\n`, [null])).toBe(true);
  });

  it("reads the text each check of the module wrote above its newest block: a note the broad gate's newest run wrote still counts below a later block of another check, a block of another check lifts no note, a later run of the same check that wrote none lifts it, and a note of a check the module does not name counts for none (S2)", () => {
    const both = [null, "lint"] as const;
    const noted = gateText(null, "1-x", { head: HEAD, base: BASE }, null, "The gate passed over a.test.ts.");
    const linted = gateText(noted, "1-x", { head: HEAD, base: BASE, check: "lint" });
    expect(holdsNotes(linted, both)).toBe(true);
    expect(holdsNotes(linted, [null])).toBe(true);
    // The broad gate's later run that wrote no note lifts it, though another check's block stands between the two.
    expect(holdsNotes(gateText(linted, "1-x", { head: LATER, base: BASE }), both)).toBe(false);
    // The text above the broad gate's newest block, below another check's block, is the broad gate's newest run's.
    expect(holdsNotes(gateText(gateText(gateText(null, "1-x", { head: HEAD, base: BASE }), "1-x", { head: HEAD, base: BASE, check: "lint" }), "1-x", { head: LATER, base: BASE }, null, "A later note."), both)).toBe(true);
    // The second check's own note counts where the module names the check, and for no module that does not.
    const lintNoted = gateText(gateText(null, "1-x", { head: HEAD, base: BASE }), "1-x", { head: HEAD, base: BASE, check: "lint" }, null, "The lint passed over b.ts.");
    expect(holdsNotes(lintNoted, both)).toBe(true);
    expect(holdsNotes(lintNoted, [null])).toBe(false);
    // A check of the module that has run no block wrote nothing.
    expect(holdsNotes(gateText(null, "1-x", { head: HEAD, base: BASE }), both)).toBe(false);
    expect(holdsNotes(noted, ["lint"])).toBe(false);
  });

  it("places the notes the gate's command left above the paragraph of where the check ran, which stands directly above the run block, below the earlier run's sentence, with their ending line ends cut, and adds nothing for notes that hold nothing but line ends (H3)", () => {
    const block = `${RAN_IN_WORKTREE}\n\n${F}aicd\nrun: ${HEAD} against ${BASE}\n${F}\n`;
    const notes = "The file `a.test.ts` failed in the whole run and passed alone.\nThe file `b.test.ts` too.";
    expect(gateText(null, "1-x", { head: HEAD, base: BASE }, "The earlier run failed.", `${notes}\n\n\r\n`)).toBe(`# Broad gate: 1-x\n\nThe earlier run failed.\n\n${notes}\n\n${block}`);
    expect(gateText(null, "1-x", { head: HEAD, base: BASE }, null, notes)).toBe(`# Broad gate: 1-x\n\n${notes}\n\n${block}`);
    expect(gateText(null, "1-x", { head: HEAD, base: BASE }, null, "\n\n")).toBe(gateText(null, "1-x", { head: HEAD, base: BASE }));
  });

  it("places the paragraph of the processes the run left above the paragraph of where the check ran, below the notes, and counts it as text above the newest block (H2 of #602)", () => {
    const block = `${RAN_IN_WORKTREE}\n\n${F}aicd\nrun: ${HEAD} against ${BASE}\n${F}\n`;
    const left = "Once its command had ended, the run below left 1 process running: `sleep 30` (pid 9, running for 00:01, 0:00.00 of CPU).";
    const text = gateText(null, "1-x", { head: HEAD, base: BASE }, "The earlier run failed.", "A note.", left);
    expect(text).toBe(`# Broad gate: 1-x\n\nThe earlier run failed.\n\nA note.\n\n${left}\n\n${block}`);
    expect(gateText(null, "1-x", { head: HEAD, base: BASE }, null, null, left)).toBe(`# Broad gate: 1-x\n\n${left}\n\n${block}`);
    expect(holdsNotes(gateText(null, "1-x", { head: HEAD, base: BASE }, null, null, left), [null])).toBe(true);
  });

  it("counts the paragraph of where the check ran as text above the newest block where it names a file git ignores that changed or a stage that was not read, and passes over one that says that nothing changed (S27 and S29 of #2028)", () => {
    const over = (said: Parameters<typeof ignoredSays>[0]): string => gateText(null, "1-x", { head: HEAD, base: BASE }, null, null, null, ranWhere(ignoredSays(said, "/work/1-x")));
    const none = { folders: [], unread: [], read: true };
    const folder = { folder: "node_modules/", counts: { new: 0, changed: 1, gone: 0 }, paths: [["node_modules/a.js", "changed"]] satisfies [string, "changed"][] };
    expect(over({ ...none, folders: [folder] }).split("\n")[2]).toMatch(/^This check ran in the work item's worktree, .* `node_modules\/a\.js` changed\. /u);
    expect([none, { ...none, folders: [folder] }, { ...none, unread: ["The build of phase 1"] }].map((said) => holdsNotes(over(said), [null]))).toEqual([false, true, true]);
    // What stands above an older block of the check is that run's.
    expect(holdsNotes(gateText(over({ ...none, folders: [folder] }), "1-x", { head: LATER, base: BASE }), [null])).toBe(false);
  });

  it("appends nothing where the reader refuses a line of the notes, and names the notes and the line, and refuses notes that hold a run block, which Owlery alone writes (H3)", () => {
    expect(() => gateText(null, "1-x", { head: HEAD, base: BASE }, null, `A note.\n${F}aicd\n`)).toThrow("the notes the broad gate's command left hold a line Owlery cannot read, line 2: the block opened here has no closing line");
    expect(() => gateText(null, "1-x", { head: HEAD, base: BASE }, null, `${F}aicd\nrun: ${LATER} against ${BASE}\n${F}\n`)).toThrow("the notes the broad gate's command left hold a run block, line 1, and Owlery alone writes a run");
  });

  it("appends a run below a line of HTML, a comment and a fence of tildes, in the record and in the notes, and reads it back (S8, S9 of #2104)", () => {
    const text = gateText(`# Broad gate: 1-x\n\n<div>\n<!-- a note -->\n~~~\nquoted\n~~~\n`, "1-x", { head: HEAD, base: BASE }, null, "<details>\n<!-- a note -->\n");
    const got = readGate(text);
    expect([got.runs.map(({ commit, base }) => [commit, base]), got.refusals]).toEqual([[[HEAD, BASE]], []]);
  });

  it("appends nothing to a record where the lines appended would leave an earlier run in a comment, and names the earlier run's line, nor where the notes leave a fence open, and names that fence's (S11 of #2104)", () => {
    const stood = (above: string): string => `# Broad gate: 1-x\n\n${above}\n\n${F}aicd\nrun: ${HEAD} against ${BASE}\n${F}\n`;
    expect(readGate(stood("<!-- a note")).refusals).toEqual([]);
    expect(() => gateText(stood("<!-- a note"), "1-x", { head: LATER, base: BASE }, null, "It ends --> here.\n")).toThrow("the run appended to trail/gate.md would not be read, line 5: the block may be commented out, since an HTML comment opens at line 3");
    expect(() => gateText(null, "1-x", { head: LATER, base: BASE }, null, `The run printed:\n\n${F}text\nok\n`)).toThrow("the notes the broad gate's command left hold a line Owlery cannot read, line 3: the fence opened here never closes");
  });
});

describe("the reader of a gate record", () => {
  it("gives each run in the file's order, the newest last, with its commit, its base and the lines of its block's opener and closer", () => {
    const text = gateText(gateText(null, "1-x", { head: HEAD, base: BASE }), "1-x", { head: LATER, base: BASE });
    expect(readGate(text)).toEqual({
      runs: [
        { commit: HEAD, base: BASE, check: null, failedAtBase: null, line: 5, end: 7 },
        { commit: LATER, base: BASE, check: null, failedAtBase: null, line: 11, end: 13 },
      ],
      refusals: [],
      notices: [],
    });
    expect(readGate("# Broad gate: 1-x\n")).toEqual({ runs: [], refusals: [], notices: [] });
  });

  it("gives the files a block's `on-base:` and `on-base-by-hand:` lines name, in that order and joined by `, `, as a run the plugin's gate recorded failing in them, and null where the block holds neither (#1687)", () => {
    const text = `${F}aicd\nrun: ${HEAD} against ${BASE}\ngrew: past 800: \`a/b.ts\` 942\non-base: \`a/x.test.ts\`, \`a/y.test.ts\`\non-base-by-hand: \`a/z.test.ts\`\nplugin: 0.64.0\n${F}\n\n${F}aicd\nrun: ${LATER} against ${BASE}\non-base-by-hand: \`a/z.test.ts\`\n${F}\n\n${F}aicd\nrun: ${LATER} against ${BASE}\ngrew: past 800: \`a/b.ts\` 942\n${F}\n`;
    expect(readGate(text).runs.map(({ failedAtBase }) => failedAtBase)).toEqual(["`a/x.test.ts`, `a/y.test.ts`, `a/z.test.ts`", "`a/z.test.ts`", null]);
  });

  it("gives the check a run block's `check:` line names, and null for a block of the broad gate, which holds none; the newest run of a check is the newest block that names it, and the broad gate's the newest that names none, whichever ran last (H3 and acceptance row 7 of #768)", () => {
    const broad = gateText(null, "1-x", { head: HEAD, base: BASE });
    const linted = gateText(broad, "1-x", { head: LATER, base: BASE, check: "lint" });
    // The writer adds the line for a check beyond the broad gate alone.
    expect(linted).toBe(`${broad}\n${RAN_IN_WORKTREE}\n\n${F}aicd\nrun: ${LATER} against ${BASE}\ncheck: lint\n${F}\n`);
    expect(gateText(null, "1-x", { head: HEAD, base: BASE, check: null })).toBe(broad);
    const { runs } = readGate(linted);
    expect(runs).toEqual([
      { commit: HEAD, base: BASE, check: null, failedAtBase: null, line: 5, end: 7 },
      { commit: LATER, base: BASE, check: "lint", failedAtBase: null, line: 11, end: 14 },
    ]);
    expect(newestRunOf(runs, null)?.commit).toBe(HEAD);
    expect(newestRunOf(runs, "lint")?.commit).toBe(LATER);
    expect(newestRunOf(runs, "types")).toBeUndefined();
    const third = "abcdef0abcdef0abcdef0abcdef0abcdef0abcde";
    const again = readGate(gateText(linted, "1-x", { head: third, base: BASE })).runs;
    expect(newestRunOf(again, null)?.commit).toBe(third);
    expect(newestRunOf(again, "lint")?.commit).toBe(LATER);
    expect(() => gateText(null, "1-x", { head: HEAD, base: BASE, check: "Lint" })).toThrow("does not read whole as `check: <value>`");
  });

  it("gives each line the reader refuses, and each fence it names as not read, and no run of a refused block", () => {
    const got = readGate(`${F}aicd\nrun: ${HEAD}\n${F}\n\n${F}aicd run\nrun: ${HEAD} against ${BASE}\n${F}\n`);
    expect(got.runs).toEqual([]);
    expect(got.refusals.map(({ line }) => line)).toEqual([2]);
    expect(got.notices.map(({ line }) => line)).toEqual([5]);
  });
});

describe("an inspector's section of the inspection", () => {
  it("names a run's heading", () => {
    expect(runHeading(3)).toBe("## Run 3");
  });

  it("is the answer from its first line that opens a run's section to its end, unchanged, with what the inspector said above it left out", () => {
    expect(sectionOf(`I read the branch.\n\n${SECTION}`, { run: 1, target: TARGET })).toBe(SECTION);
    expect(sectionOf(SECTION, { run: 1, target: TARGET })).toBe(SECTION);
    // A heading whose line ends with a carriage return is the same heading.
    const returned = SECTION.replaceAll("\n", "\r\n");
    expect(sectionOf(returned, { run: 1, target: TARGET })).toBe(returned);
  });

  it("refuses an answer with no heading of a run, and one whose first such heading names another run", () => {
    expect(() => sectionOf(`${F}aicd\ntarget: ${TARGET}\nVerdict: cleared\n${F}\n`, { run: 1, target: TARGET })).toThrow("its answer holds no section of the inspection: no line of it reads `## Run 1`");
    expect(() => sectionOf(SECTION, { run: 2, target: TARGET })).toThrow("its section is headed `## Run 1`, and the run was given `## Run 2`");
    expect(() => sectionOf(SECTION.replace("## Run 1", "## Run 1: the audit"), { run: 1, target: TARGET })).toThrow("its section is headed `## Run 1: the audit`, and the run was given `## Run 1`");
    // The first heading decides: a later one that names the run does not make the answer this run's.
    expect(() => sectionOf(`## Run 2\n\n${SECTION}`, { run: 1, target: TARGET })).toThrow("its section is headed `## Run 2`");
  });

  it("refuses a section with a line the reader refuses, and names the line as the section counts it", () => {
    expect(() => sectionOf(`chat\n${answered(1, `target: ${TARGET}`, "Verdict: maybe")}`, { run: 1, target: TARGET })).toThrow("its section holds a line Owlery cannot read, line 9: `Verdict: maybe` does not read whole as `Verdict: <value>`");
    expect(() => sectionOf(answered(1, `target: ${TARGET}`, "Verdict: cleared", "note: read twice"), { run: 1, target: TARGET })).toThrow("line 10: `note: read twice` is no field of a verdict block");
    expect(() => sectionOf(`## Run 1\n\n${F}aicd\nasks: May it push?\ngrounds: None.\n${F}\n`, { run: 1, target: TARGET })).toThrow("line 4: `asks: May it push?` opens no `aicd` block this record holds");
    expect(() => sectionOf(`${SECTION}${F}aicd\n`, { run: 1, target: TARGET })).toThrow("line 13: the block opened here has no closing line");
  });

  it("refuses a section with no verdict block, and one with two", () => {
    expect(() => sectionOf("## Run 1\n\nVerdict: cleared\n", { run: 1, target: TARGET })).toThrow("its section holds no verdict block, and a run's section holds one");
    const twice = `${SECTION}\n${F}aicd\ntarget: ${TARGET}\nVerdict: withheld reason: on second thought\n${F}\n`;
    expect(() => sectionOf(twice, { run: 1, target: TARGET })).toThrow("its section holds 2 verdict blocks, and a run's section holds one");
  });

  it("refuses a verdict whose target line is not the one the run was given", () => {
    expect(() => sectionOf(answered(1, `target: ${LATER} against main`, "Verdict: cleared"), { run: 1, target: TARGET })).toThrow(`its verdict's target line reads \`${LATER} against main\`, and the run was given \`${TARGET}\``);
    // A shortened hash is another text.
    expect(() => sectionOf(answered(1, "target: 0123abc against main", "Verdict: cleared"), { run: 1, target: TARGET })).toThrow("its verdict's target line reads `0123abc against main`");
    expect(() => sectionOf(answered(1, `target: ${HEAD} against release`, "Verdict: cleared"), { run: 1, target: TARGET })).toThrow("its verdict's target line reads");
  });

  it.each(["built-by: the session", "inspected-by: s-2", "model: owl-large", "rules: owlery 0.0.2", "workflow: owl-chain", "inspector: owl-chain"])("refuses a verdict block that holds a line Owlery writes: %s", (line) => {
    const key = line.slice(0, line.indexOf(":") + 1);
    expect(() => sectionOf(answered(1, `target: ${TARGET}`, "Verdict: cleared", line), { run: 1, target: TARGET })).toThrow(`its verdict block holds a \`${key}\` line, which Owlery writes and an inspector does not`);
  });

  it("takes a withheld verdict and an undecided one as it takes a cleared one, and a block that names an original", () => {
    for (const verdict of ["Verdict: withheld reason: round 1 says nothing of `src/a.ts`", "Verdict: undecided question: may the branch be pushed?"]) {
      const section = answered(1, `target: ${TARGET}`, verdict);
      expect(sectionOf(section, { run: 1, target: TARGET })).toBe(section);
    }
    const original = answered(1, `target: ${TARGET}`, "original: 89abcde", "Verdict: cleared");
    expect(sectionOf(original, { run: 1, target: TARGET })).toBe(original);
  });

  it("takes a cleared verdict that confirms each finding owed a confirmation, and a confirms line of a records-only fix, which no line is owed (S1, S5)", () => {
    const given = { run: 1, target: TARGET, owed: ["round-2#1"], confirmable: ["round-2#1", "round-2#3"] };
    const confirmed = answered(1, `target: ${TARGET}`, "confirms: round-2#1", "Verdict: cleared");
    expect(sectionOf(confirmed, given)).toBe(confirmed);
    const both = answered(1, `target: ${TARGET}`, "confirms: round-2#1", "confirms: round-2#3", "Verdict: cleared");
    expect(sectionOf(both, given)).toBe(both);
    // Where none is owed, a cleared verdict holds no confirms line, as before.
    expect(sectionOf(SECTION, { ...given, owed: [] })).toBe(SECTION);
  });

  it("refuses a cleared verdict that leaves a finding owed a confirmation unconfirmed, and a confirms line that names no finding of the last record closed fixed, and takes a withheld or undecided verdict that confirms some and not others (S6)", () => {
    const given = { run: 1, target: TARGET, owed: ["round-2#1", "round-2#2"], confirmable: ["round-2#1", "round-2#2"] };
    expect(() => sectionOf(answered(1, `target: ${TARGET}`, "confirms: round-2#1", "Verdict: cleared"), given)).toThrow(
      "its verdict reads `cleared` and holds no `confirms:` line for `round-2#2`, which the prompt named as owed a confirmation: a `cleared` verdict confirms each, and a finding the inspector does not confirm is named in a `withheld` reason",
    );
    expect(() => sectionOf(SECTION, given)).toThrow("holds no `confirms:` line for `round-2#1`, `round-2#2`, which the prompt named");
    for (const stray of ["round-2#4", "round-1#1"]) {
      expect(() => sectionOf(answered(1, `target: ${TARGET}`, "confirms: round-2#1", `confirms: ${stray}`, "confirms: round-2#2", "Verdict: cleared"), given), stray).toThrow(
        `its verdict block's \`confirms: ${stray}\` line names no finding of the last round record closed \`fixed\`: a \`confirms:\` line names a close the inspector read in place of a verifying round`,
      );
    }
    // A caller that names no finding the last record closed takes no confirms line.
    expect(() => sectionOf(answered(1, `target: ${TARGET}`, "confirms: round-2#1", "Verdict: cleared"), { run: 1, target: TARGET })).toThrow("`confirms: round-2#1` line names no finding");
    for (const verdict of ["Verdict: withheld reason: `round-2#2` is not fixed at `src/a.ts:3`", "Verdict: undecided question: may the branch be pushed?"]) {
      const section = answered(1, `target: ${TARGET}`, "confirms: round-2#1", verdict);
      expect(sectionOf(section, given)).toBe(section);
    }
  });
});

describe("the text of an inspection", () => {
  const DAEMONS = "built-by: the session, s-1\ninspected-by: s-2\nmodel: owl-large\nrules: owlery 0.0.2\nworkflow: owl-chain\ninspector: owl-chain\n";
  /** The section with the daemon's lines before its block's closing fence. */
  const written = (section: string, lines = DAEMONS): string => section.replace(`\n${F}\n\nNothing else`, `\n${lines}${F}\n\nNothing else`);

  it("opens a first run's inspection with the work item's heading, then the section, changed in its verdict block alone: the daemon's six lines stand before the closing fence, the last two naming the Owl Chain as the workflow and the inspector module that produced the inspection", () => {
    const text = inspectionText(null, "1-x", SECTION, PARTIES);
    expect(text).toBe(`# Inspection: 1-x\n\n${written(SECTION)}`);
    expect(text).toContain(`${F}aicd\ntarget: ${TARGET}\nVerdict: cleared\nbuilt-by: the session, s-1\ninspected-by: s-2\nmodel: owl-large\nrules: owlery 0.0.2\nworkflow: owl-chain\ninspector: owl-chain\n${F}\n`);
  });

  it("appends a later run's section below the earlier ones, each of which it leaves as it is", () => {
    const first = inspectionText(null, "1-x", answered(1, `target: ${TARGET}`, "Verdict: withheld reason: round 1 says nothing of `src/a.ts`"), PARTIES);
    const second = answered(2, `target: ${TARGET}`, "Verdict: cleared");
    const text = inspectionText(first, "1-x", second, { ...PARTIES, inspectedBy: "s-3" });
    expect(text).toBe(`${first}\n${written(second, DAEMONS.replace("s-2", "s-3"))}`);
    const unended = first.replace(/\n$/u, "");
    expect(inspectionText(unended, "1-x", second, PARTIES)).toBe(`${unended}\n\n${written(second)}`);
  });

  it("ends a section that ends with no line end, and keeps the line ends a section came with", () => {
    const unended = SECTION.replace(/\n$/u, "");
    expect(inspectionText(null, "1-x", unended, PARTIES)).toBe(`# Inspection: 1-x\n\n${written(SECTION)}`);
    const returned = `## Run 1\r\n\r\n${F}aicd\r\ntarget: ${TARGET}\r\nVerdict: cleared\r\n${F}\r\n`;
    expect(inspectionText(null, "1-x", returned, PARTIES)).toBe(`# Inspection: 1-x\n\n## Run 1\r\n\r\n${F}aicd\r\ntarget: ${TARGET}\r\nVerdict: cleared\r\n${DAEMONS}${F}\r\n`);
    // A carriage return alone ends a line too, as the reader counts lines.
    const alone = `## Run 1\r\r${F}aicd\rtarget: ${TARGET}\rVerdict: cleared\r${F}\r`;
    expect(inspectionText(null, "1-x", alone, PARTIES)).toBe(`# Inspection: 1-x\n\n## Run 1\r\r${F}aicd\rtarget: ${TARGET}\rVerdict: cleared\r${DAEMONS}${F}\r`);
  });

  it("names on the `workflow:` line the workflow it is given and on the `inspector:` line the module it is given, a repository's own among each (acceptance row 11 of #347, H6; acceptance row 10 and H7 of #348)", () => {
    expect(inspectionText(null, "1-x", SECTION, { ...PARTIES, workflow: "mine" })).toBe(`# Inspection: 1-x\n\n${written(SECTION, DAEMONS.replace("workflow: owl-chain", "workflow: mine"))}`);
    expect(inspectionText(null, "1-x", SECTION, { ...PARTIES, workflow: "mine", inspector: "m" })).toBe(`# Inspection: 1-x\n\n${written(SECTION, DAEMONS.replace("workflow: owl-chain\ninspector: owl-chain", "workflow: mine\ninspector: m"))}`);
  });

  it("names one builder alone, and each builder in the order given", () => {
    expect(inspectionText(null, "1-x", SECTION, { ...PARTIES, builtBy: ["the session"] })).toContain("\nbuilt-by: the session\ninspected-by: s-2\n");
    expect(inspectionText(null, "1-x", SECTION, { ...PARTIES, builtBy: ["s-9", "the session", "s-1"] })).toContain("\nbuilt-by: s-9, the session, s-1\n");
  });

  it("writes no verdict where the inspecting session is one of the sessions that built the work, whatever the verdict reads", () => {
    for (const verdict of ["Verdict: cleared", "Verdict: withheld reason: nothing holds", "Verdict: undecided question: may it?"]) {
      expect(() => inspectionText(null, "1-x", answered(1, `target: ${TARGET}`, verdict), { ...PARTIES, inspectedBy: "s-1" })).toThrow("the inspecting session, s-1, is one of the sessions that built the work, and a session that built gives no verdict");
    }
  });

  it("writes no verdict where no session is named as having built the work", () => {
    expect(() => inspectionText(null, "1-x", SECTION, { ...PARTIES, builtBy: [] })).toThrow("no session is named as having built the work, and a verdict names one or more");
  });

  it("writes no verdict whose lines would not read back as the parties given: a name that holds a comma or white space, a model of no word, a version of two words", () => {
    expect(() => inspectionText(null, "1-x", SECTION, { ...PARTIES, builtBy: ["s-1, s-2"] })).toThrow("the building sessions do not read back as they were given: `s-1, s-2`");
    expect(() => inspectionText(null, "1-x", SECTION, { ...PARTIES, builtBy: ["a session"] })).toThrow("`built-by: a session` does not read whole as `built-by: <value>`");
    expect(() => inspectionText(null, "1-x", SECTION, { ...PARTIES, inspectedBy: "s 2" })).toThrow("`inspected-by: s 2` does not read whole as `inspected-by: <value>`");
    expect(() => inspectionText(null, "1-x", SECTION, { ...PARTIES, model: "" })).toThrow("`model: ` does not read whole as `model: <value>`");
    expect(() => inspectionText(null, "1-x", SECTION, { ...PARTIES, model: "owl\nrules: owlery 9" })).toThrow("a second `rules:` line");
    expect(() => inspectionText(null, "1-x", SECTION, { ...PARTIES, version: "0.0.2 beta" })).toThrow("`rules: owlery 0.0.2 beta` does not read whole as `rules: <value>`");
    // A value that ends with a carriage return reads back without it, as another value, and the reader refuses no line of it.
    expect(() => inspectionText(null, "1-x", SECTION, { ...PARTIES, builtBy: ["s-1\r"] })).toThrow("the building sessions do not read back as they were given");
    for (const parties of [{ inspectedBy: "s-2\r" }, { model: "owl-large\r" }, { version: "0.0.2\r" }, { workflow: "mine\r" }, { inspector: "m\r" }]) {
      expect(() => inspectionText(null, "1-x", SECTION, { ...PARTIES, ...parties }), JSON.stringify(parties)).toThrow("the inspecting session, its model, the rules, the workflow or the inspector module do not read back as they were given");
    }
  });

  it("appends nothing to an inspection the reader refuses a line of, and names the file and the line", () => {
    const stood = `# Inspection: 1-x\n\n${F}aicd\ntarget: ${TARGET}\nVerdict: perhaps\n${F}\n`;
    expect(() => inspectionText(stood, "1-x", SECTION, PARTIES)).toThrow("inspection.md holds a line Owlery cannot read, line 5: `Verdict: perhaps` does not read whole");
  });

  it("appends a section that holds HTML below an inspection that ends in it, and reads its verdict (S8 of #2104)", () => {
    const text = inspectionText("# Inspection: 1-x\n\n<div>\n", "1-x", SECTION.replace("## Run 1\n", "## Run 1\n\n<details><summary>The run</summary>\n\nok\n\n</details>\n"), PARTIES);
    const got = readInspection(text);
    expect([got.verdicts.length, got.refusals]).toEqual([1, []]);
  });

  it("takes no section that leaves a fence open below its verdict, appends none to an inspection that leaves one open, and names the fence's line, or the verdict's where the bare fence may close a quotation of it (S11 of #2104)", () => {
    for (const verdict of ["Verdict: cleared", "Verdict: withheld reason: the greeting has no full stop"]) {
      const left = `${answered(1, `target: ${TARGET}`, verdict)}\nThe repair:\n\n${F}\`ts\ngreet();\n${F}\n`;
      expect(() => sectionOf(left, { run: 1, target: TARGET })).toThrow(`its section holds a line Owlery cannot read, line ${String(left.split("\n").indexOf(`${F}\`ts`) + 1)}: the fence opened here never closes, so a block written below it could not be read: close it with as many marks as it opens with, or delete it`);
    }
    const stood = (left: string): string => `# Inspection: 1-x\n\n${F}aicd\ntarget: ${TARGET}\nVerdict: cleared\n${F}\n\n${left}\nleft open\n`;
    expect(() => inspectionText(stood(F), "1-x", SECTION.replace("## Run 1", "## Run 2"), PARTIES)).toThrow("inspection.md holds a line Owlery cannot read, line 3: the block may be an example, since the fence at line 8 never closes");
    expect(() => inspectionText(stood(`${F}text`), "1-x", SECTION.replace("## Run 1", "## Run 2"), PARTIES)).toThrow("inspection.md holds a line Owlery cannot read, line 8: the fence opened here never closes");
  });

  it("holds a section to what `sectionOf` holds an answer to: one verdict block, with none of the daemon's lines", () => {
    expect(() => inspectionText(null, "1-x", "## Run 1\n\nNo block.\n", PARTIES)).toThrow("its section holds no verdict block, and a run's section holds one");
    expect(() => inspectionText(null, "1-x", answered(1, `target: ${TARGET}`, "Verdict: cleared", "inspected-by: s-2"), PARTIES)).toThrow("its verdict block holds a `inspected-by:` line");
  });
});

describe("the base a verdict's target line names (#1948, H1)", () => {
  it("is the base's name joined by `@` to its commit, and the name alone where the base is given by a commit, whole or shortened, and where the name gives no commit", () => {
    expect(baseWord("release/next", BASE)).toBe(`release/next@${BASE}`);
    // A branch whose name could be a commit's id, and is not its own commit's.
    expect(baseWord("feedbee", BASE)).toBe(`feedbee@${BASE}`);
    expect([baseWord(BASE, BASE), baseWord("89abcde", BASE), baseWord("89ABCDE", BASE)]).toEqual([BASE, "89abcde", "89ABCDE"]);
    expect(baseWord("main", null)).toBe("main");
  });

  it("reads back as the name and the commit's id after the last `@`, and as a name with no commit where what follows it is no id, or the whole word where it holds no `@`", () => {
    expect(readBaseWord(`release/next@${BASE}`)).toEqual({ name: "release/next", commit: BASE });
    expect(readBaseWord(`user@host@${BASE}`)).toEqual({ name: "user@host", commit: BASE });
    expect(readBaseWord("main@89abcde")).toEqual({ name: "main", commit: "89abcde" });
    // A target the AgenticSeal plugin's inspector writes names the commit alone.
    expect(readBaseWord(BASE)).toEqual({ name: BASE, commit: BASE });
    for (const word of ["main", "feat@home", "main@89abcd", "main@89ABCDE", `main@${BASE}0`, "main@"]) expect(readBaseWord(word), word).toEqual({ name: word, commit: null });
  });
});

describe("the reader of an inspection", () => {
  it("gives every verdict block in the file's order, the newest last: the target as written, its commit and its base, the verdict's word with the reason or the question, who built and who inspected, the model, the rules, the workflow and the inspector module, and the lines of the block", () => {
    const first = inspectionText(null, "1-x", answered(1, `target: ${TARGET}`, "Verdict: withheld reason: round 1 says nothing of `src/a.ts`"), PARTIES);
    const second = inspectionText(first, "1-x", answered(2, `target: ${TARGET}`, "Verdict: undecided question: may the branch be pushed?"), { ...PARTIES, builtBy: ["the session"], inspectedBy: "s-3" });
    const third = inspectionText(second, "1-x", answered(3, `target: ${LATER} against release/v1`, "Verdict: cleared"), { ...PARTIES, inspectedBy: "s-4", model: "owl small", version: "0.0.3" });
    const got = readInspection(third);
    expect([got.refusals, got.notices]).toEqual([[], []]);
    expect(got.verdicts).toEqual([
      { target: TARGET, commit: HEAD, base: "main", confirms: [], is: "withheld", says: "round 1 says nothing of `src/a.ts`", builtBy: ["the session", "s-1"], inspectedBy: "s-2", model: "owl-large", rules: "owlery 0.0.2", workflow: "owl-chain", inspector: "owl-chain", line: 9, end: 18 },
      { target: TARGET, commit: HEAD, base: "main", confirms: [], is: "undecided", says: "may the branch be pushed?", builtBy: ["the session"], inspectedBy: "s-3", model: "owl-large", rules: "owlery 0.0.2", workflow: "owl-chain", inspector: "owl-chain", line: 28, end: 37 },
      { target: `${LATER} against release/v1`, commit: LATER, base: "release/v1", confirms: [], is: "cleared", says: null, builtBy: ["the session", "s-1"], inspectedBy: "s-4", model: "owl small", rules: "owlery 0.0.3", workflow: "owl-chain", inspector: "owl-chain", line: 47, end: 56 },
    ]);
  });

  it("gives a block written before the daemon wrote its lines with no builder, no inspector, no model, no rules, no workflow and no inspector module", () => {
    expect(readInspection(`${F}aicd\ntarget: 0123abc against main\nVerdict: cleared\n${F}\n`).verdicts).toEqual([
      { target: "0123abc against main", commit: "0123abc", base: "main", confirms: [], is: "cleared", says: null, builtBy: [], inspectedBy: null, model: null, rules: null, workflow: null, inspector: null, line: 1, end: 4 },
    ]);
  });

  it("gives each confirms line of a verdict block in the block's order, which the daemon's lines below the verdict leave in place", () => {
    const text = inspectionText(null, "1-x", answered(1, `target: ${TARGET}`, "confirms: round-2#3", "confirms: round-2#1", "Verdict: cleared"), PARTIES);
    expect(readInspection(text).verdicts.map(({ confirms, is, inspectedBy }) => ({ confirms, is, inspectedBy }))).toEqual([{ confirms: ["round-2#3", "round-2#1"], is: "cleared", inspectedBy: "s-2" }]);
  });

  it("gives each line the reader refuses and no verdict of a refused block, and an inspection with no block as no verdict", () => {
    const got = readInspection(`${F}aicd\ntarget: 0123abc against main\nVerdict: cleared\n${F}\n\n${F}aicd\ntarget: 0123abc against main\nVerdict: cleared\ninspected-by: s-1\ninspected-by: s-2\n${F}\n`);
    expect(got.verdicts.map((verdict) => verdict.line)).toEqual([1]);
    expect(got.refusals).toEqual([{ line: 10, why: "a second `inspected-by:` line: a verdict block holds one" }]);
    expect(readInspection("# Inspection: 1-x\n")).toEqual({ verdicts: [], refusals: [], notices: [] });
  });
});
