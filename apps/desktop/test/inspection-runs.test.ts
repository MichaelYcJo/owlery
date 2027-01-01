// layer: process
// Where one run's section of a work item's `inspection.md` ends and the next
// begins, and what the whole file then holds, by the one rule of the daemon
// (`src/daemon/inspection-runs.ts`) and of the pull request check
// (`pr-check/lib/inspection_runs.py`). Each text of a table below is handed to
// both readers, which must return the same and what the table says. The two
// sections of S39 are written by the daemon's own writer.
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { inspectionText, readInspection, sectionOf } from "../src/daemon/inspection-records";
import { commentedOutSays, hiddenBelowSays, noVerdictSays, quotedRunSays, readRuns } from "../src/daemon/inspection-runs";
import { HTML_NEVER_ENDS, MISPLACED, NEVER_CLOSES, NO_CLOSER, inCommentSays, inFenceSays, inHtmlSays, inOddFenceSays } from "../src/daemon/record-lines";
import { F, PR_CHECK_LIB } from "./record-texts";

const TARGET = "0123abc0123abc0123abc0123abc0123abc01234 against main";
const verdict = (is: string, opener = `${F}aicd`, closer = F): string[] => [opener, `target: ${TARGET}`, `Verdict: ${is}`, closer];
const CLEARED = verdict("cleared");
const WITHHELD = verdict("withheld reason: the greeting has no end");
/** A first run's section, of six lines, whose verdict's block ends at line 6. */
const FIRST = ["## Run 1", "", ...CLEARED];

/** What a reader returned: the line and the end of each block, each refusal and notice by its line, and the lines refused for no line inside a block. */
interface Read {
  blocks: [number, number][];
  refusals: [number, string][];
  notices: number[];
  unplaced: number[];
}

/** The check's answer for each text. `-B` keeps Python from writing its bytecode into `pr-check/`. */
function checkReads(texts: string[]): Read[] {
  const script = [
    "import json, sys",
    "sys.path.insert(0, sys.argv[1])",
    "import inspection_runs",
    "out = []",
    "for text in json.loads(sys.stdin.buffer.read().decode('utf-8')):",
    "    got = inspection_runs.read(text)",
    "    out.append({'blocks': [[b.line, b.end] for b in got.blocks], 'refusals': [list(r) for r in got.refusals], 'notices': [n[0] for n in got.notices], 'unplaced': sorted(got.unplaced)})",
    "json.dump(out, sys.stdout)",
  ].join("\n");
  const run = spawnSync("python3", ["-B", "-c", script, PR_CHECK_LIB], { input: JSON.stringify(texts), encoding: "utf8", maxBuffer: 64 * 1024 * 1024, env: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
  if (run.error) throw run.error;
  if (run.status !== 0) throw new Error(`python3 exited ${String(run.status)}: ${run.stderr}`);
  return JSON.parse(run.stdout) as Read[];
}

function daemonReads(text: string): Read {
  const got = readRuns(text);
  return { blocks: got.blocks.map(({ line, end }) => [line, end]), refusals: got.refusals.map(({ line, why }) => [line, why]), notices: got.notices.map(({ line }) => line), unplaced: got.refusals.flatMap(({ line, unplaced }) => (unplaced === true ? [line] : [])).sort((a, b) => a - b) };
}

const PERHAPS = "`Verdict: perhaps` does not read whole as `Verdict: <value>`: the verdict reads `Verdict: cleared`, `Verdict: withheld reason: <reason>` or `Verdict: undecided question: <question>`, written exactly so";

type Row = [name: string, lines: string[], blocks: number[], refusals: [number, string][]];

/** Holds each text of a table, with each line end a record's lines may have, against both readers. */
function bothRead(table: readonly Row[]): void {
  for (const end of ["\n", "\r\n"]) {
    const texts = table.map(([, lines]) => `${lines.join(end)}${end}`);
    const check = checkReads(texts);
    for (const [index, [name, , blocks, refusals]] of table.entries()) {
      const daemon = daemonReads(texts[index] ?? "");
      expect({ blocks: daemon.blocks.map(([line]) => line), refusals: daemon.refusals }, name).toEqual({ blocks, refusals });
      expect(check[index], name).toEqual(daemon);
    }
  }
}

describe("an inspection read run by run (H10 of #2237)", () => {
  it("reads each section by itself, so a fence one leaves open in a list and HTML it holds hide no verdict of the next, and a line is named by its place in the file, in the daemon and in the pull request check (S39)", () => {
    bothRead([
      ["a longer fence in a list left open above a verdict, and one like it in the next section", [...FIRST.slice(0, 2), `- ${F}\`md`, "  a", ...CLEARED, "", "## Run 2", "", `- ${F}\`md`, "  a", ...WITHHELD], [5, 14], []],
      ["a refusal in a later section", [...FIRST, "", "## Run 2", "", "<!--", ...WITHHELD, "-->"], [3], [[11, inCommentSays(10)]]],
      ["a block with a line that does not read, in a later section", [...FIRST, "", "## Run 2", "", ...verdict("perhaps")], [3], [[12, PERHAPS]]],
      ["HTML and a fence left open below an earlier section's verdict", [...FIRST, "<pre>", "", "## Run 2", "", ...WITHHELD, "", "## Run 3", "", `${F}ts`, "", "## Run 4", "", ...CLEARED], [3, 11, 22], [[7, HTML_NEVER_ENDS], [18, NEVER_CLOSES]]],
      ["a section for each refusal that names a line of its own or another's, each by the file's lines", [
        ...FIRST, "## Run 2", "<pre>", ...CLEARED, "</pre>", "## Run 3", "~~~", ...CLEARED, "## Run 4", `${F}\`ts`, F, ...CLEARED, `${F}\``, "## Run 5", `${F}aicd`, F, "## Run 6", `${F}aicd`, "state: a", F, "## Run 7", `${F}aicd`, `target: ${TARGET}`, F, "## Run 8", `${F}Aicd`, F,
      ], [3], [[9, inHtmlSays(8)], [16, inFenceSays(15)], [23, inOddFenceSays(21, 22)], [29, "an empty `aicd` block: its first line opens with `target:`"], [33, "`state: a` opens no `aicd` block this record holds: a block's first line opens with `target:`"], [36, "the verdict block holds no `Verdict:` line, and it holds one"]]],
      ["an inspection with no line that is a run's heading alone, read as one part", ["# Inspection: 1-x", "", "<!--", "## Run 1 of the audit", ...CLEARED, "-->"], [], [[5, inCommentSays(3)]]],
      ["headings that are no run's: a leading zero, a zero, a word after the number, white space at either end, a third level, a first level", ["<!--", "## Run 01", "## Run 0", "## Run 2 again", "## Run 2 ", " ## Run 2", "### Run 2", "# Run 2", ...CLEARED, "-->"], [], [[9, inCommentSays(1)]]],
    ]);
  });

  const held = (run: number, comment: number): string => commentedOutSays(`\`## Run ${String(run)}\``, comment);
  it("refuses, at the first run's heading or block in it, a comment that a part leaves open, whether it ends below or never, and gives no verdict it may hold, in the daemon and in the pull request check (S46)", () => {
    const SECOND = ["## Run 2", "", ...CLEARED];
    const W1 = ["## Run 1", "", ...WITHHELD];
    bothRead([
      ["a cleared run taken back, over several lines", [...W1, "", "<!-- taken back: the case is absent", "", ...SECOND, "-->"], [3], [[10, held(2, 8)]]],
      ["one taken back with words behind the comment's end", [...W1, "", "<!--", ...SECOND, "--> taken back by the owner"], [3], [[9, held(2, 8)]]],
      ["one taken back that holds a comment of its own above its verdict, at which Markdown ends the outer one", [...W1, "<!--", "## Run 2", "<!-- a note -->", ...CLEARED, "-->"], [3], [[8, held(2, 7)]]],
      ["a verdict taken back in its own section, below a comment the outer one holds", [...W1, "## Run 2", "<!-- taken back", "<!-- a note -->", ...CLEARED, "-->"], [3], [[10, commentedOutSays("the block", 8)]]],
      ["one taken back that holds a comment of its own below its verdict", [...W1, "<!--", ...SECOND, "<!-- a note -->", "-->"], [3], [[8, held(2, 7)]]],
      ["one taken back by a comment that never ends", [...W1, "  <!-- taken back", ...SECOND], [3], [[8, held(2, 7)]]],
      ["one taken back by a comment that never ends, below an arrow in a sentence", ["It goes --> on.", "<!--", ...FIRST], [], [[3, held(1, 2)]]],
      ["the only run, taken back", ["# Inspection: 1-x", "", "<!-- a note", "", ...FIRST, "-->"], [], [[5, held(1, 3)]]],
      ["two runs taken back at once, and one below them", ["<!--", ...FIRST, ...SECOND, "-->", "## Run 3", "", ...WITHHELD], [17], [[2, held(1, 1)]]],
      ["two runs taken back at once, the first of which leaves a comment of its own open", ["<!--", ...FIRST, "<!-- a note", ...SECOND, "-->"], [], [[2, held(1, 1)]]],
      ["two runs, each taken back by itself", ["<!--", ...FIRST, "-->", "<!--", ...SECOND, "-->"], [], [[2, held(1, 1)], [10, held(2, 9)]]],
      ["an older run quoted in a comment below a newer verdict", [...FIRST, "", "## Run 2", "", ...WITHHELD, "", "<!-- it read:", ...FIRST, "-->"], [3, 10], [[16, held(1, 15)]]],
      ["a verdict taken back in its own section by a comment that never ends, and a run below it", [...W1, "## Run 2", "<!-- taken back", ...CLEARED, "## Run 3", "", ...CLEARED], [3], [[9, commentedOutSays("the block", 8)]]],
      ["a comment left open above a section that ends it in a sentence, which may be either", [...FIRST, "<!-- a note", "", "## Run 2", "", "It ended --> here.", ...WITHHELD], [3, 12], [[9, held(2, 7)]]],
    ]);
  });

  it("refuses, at the first run's heading or block below it, a comment whose HTML Markdown closes above any end, wherever a line can open one and whatever arrow stands between, in the daemon and in the pull request check (S46)", () => {
    // A cleared run 2 at line 20, below what opens the comment, lines of no meaning and an arrow in a sentence.
    const below = (...over: string[]): string[] => [...verdict("withheld reason: a"), ...over, ...Array<string>(13 - over.length).fill(""), "It goes --> on.", "", "## Run 2", "", ...CLEARED, "", "-->"];
    const row = (name: string, comment: number, ...over: string[]): Row => [name, below(...over), [1], [[20, hiddenBelowSays("`## Run 2`", comment)]]];
    bothRead([
      row("behind a list's mark", 5, "- <!-- taken back"),
      row("behind a number", 5, "1. <!-- taken back"),
      row("behind a quote's mark", 5, "> <!-- taken back"),
      row("behind several marks", 5, "> - 2)\t<!-- taken back"),
      row("behind another comment on its line", 5, "<!-- taken back --> <!--"),
      row("behind a tag", 5, "<div><!-- taken back"),
      row("behind the tags of a section that folds", 5, "<details><summary>s</summary> <!-- taken back"),
      row("behind a tag in a list", 5, "- <div><!-- taken back"),
      row("behind a mark, with an end on the next line", 5, "- <!-- taken back", "-->"),
      row("behind a tag, with an end on the next line", 5, "<div><!-- taken back", "-->"),
      row("behind a closing tag that ends HTML shown as it is written", 6, "<pre>", "</pre> <!-- taken back"),
      row("in HTML shown as it is written", 6, "<pre>", "<!-- taken back", "</pre>"),
      row("behind the end of a comment that opens above", 6, "<!-- a", "b --> <!-- taken back"),
      row("in a tag's HTML, which ends at a blank line", 6, "<div>", "<!-- taken back"),
      row("behind words in a tag's HTML", 7, "<p>", "a", "b <!-- taken back"),
      row("in a fence in a tag's HTML, where Markdown has no fence", 7, "<p>", F, "<!-- taken back", F),
      row("in HTML shown as it is written in a list, past a blank line", 7, "- <pre>", "", "  a <!-- taken back", "  </pre>"),
      row("in other HTML that goes on past a blank line", 7, "<?a", "", "b <!-- taken back", "?>"),
      row("behind words and the end of such HTML", 7, "- <pre>", "", "a</pre> <!-- taken back"),
      row("in a declaration that goes on past a blank line", 7, "<![CDATA[", "", "b <!-- taken back", "]]>"),
      row("in an item of a list whose text a line wraps with no indent", 7, "- a", "b", "  <!-- taken back", "c", "-->"),
      row("in an item of a list, with a line indented less above its end", 6, "- a", "  <!-- taken back", "b", "-->"),
      row("in an item of a list whose text goes on below a blank line", 8, "- a", "", "  b", "\t<!-- taken back"),
      ["in an item of a list, with no end above the run", [...verdict("withheld reason: a"), "- a", "  <!-- taken back", "## Run 2", "", ...CLEARED, "-->"], [1], [[7, hiddenBelowSays("`## Run 2`", 6)]]],
      ["in its own section, above its verdict", [...FIRST, "## Run 2", "- <!-- taken back", "--> a", ...CLEARED], [3], [[10, hiddenBelowSays("the block", 8)]]],
      ["behind words in a tag's HTML that goes on below the verdict", [...FIRST, "## Run 2", "<div>", "--> a <!-- taken back", ...CLEARED, "-->", "</div>"], [3], [[10, commentedOutSays("the block", 9)]]],
      ["behind the end of another in a tag's HTML that goes on below the verdict", [...FIRST, "## Run 2", "<div>", "a <!-- b", "c --> <!-- taken back", ...CLEARED, "-->", "</div>"], [3], [[11, commentedOutSays("the block", 10)]]],
      ["behind a declaration, with an arrow above the verdict and another comment left open below it", [...FIRST, "## Run 2", "<!A> <!-- taken back", "--> a", ...CLEARED, "b <!-- c"], [3], [[10, hiddenBelowSays("the block", 8)]]],
      ["one in each of two sections, of which the first hides the other", ["- <!-- a", ...FIRST, "- <!-- b", "## Run 2", "", ...CLEARED], [], [[2, hiddenBelowSays("`## Run 1`", 1)]]],
      ["at the line's start below an item, with no end above the run, where the other sentence holds", ["- a", "<!-- b", ...FIRST], [], [[3, held(1, 2)]]],
      ["below a comment at a line's start that never ends", ["<!-- a", "- <!-- b", ...FIRST], [], [[3, held(1, 1)]]],
    ]);
  });

  it("takes the verdicts below a comment that Markdown ends where it stands: in a tag's HTML, in an item of a list, below a list and on its own line", () => {
    bothRead([
      ["over several lines of a tag's HTML", ["<div>", "<!-- a", "b -->", "x <!-- c", "d -->", "</div>", "", ...FIRST], [10], []],
      ["over several lines of an item, a blank one among them", ["- a", "  <!-- b", "", "  c -->", ...FIRST], [7], []],
      ["at the line's start below an item", ["- a", "<!-- b", "c", "-->", ...FIRST], [7], []],
      ["indented below the paragraph that ends a list", ["- a", "", "b", "  <!-- c", "d", "-->", ...FIRST], [9], []],
      ["on its own line, behind a mark, a tag and another comment", ["- <!-- a -->", "> <!-- a --> b", "<div><!-- a --></div>", "", "<!-- a --> <!-- b -->", "<pre><!-- a --></pre> <!-- b -->", "It goes --> on.", ...FIRST], [10], []],
    ]);
  });

  it("takes the verdicts where a comment left open holds no run and no block: below the last verdict, or an opener in a sentence or in a fence", () => {
    bothRead([
      ["below the last verdict", [...FIRST, "<!-- a note"], [3], []],
      ["one that ends where a comment in it does, with no other end below", ["## Run 1", "<!-- a note", "<!-- b -->", ...CLEARED, "", "## Run 2", "", ...WITHHELD, "<!-- c -->"], [4, 11], []],
      ["the two shortest comments, which end on their opener, above an arrow", ["<!-->", "<!--->", ...FIRST, "It goes --> on."], [5], []],
      ["in a sentence, in a list's sentence and in a fence", ["## Run 1", "A `<!--`, and <!-- a note", "- A <!-- a", F, "<!--", F, ...CLEARED, "## Run 2", "", ...CLEARED], [7, 13], []],
    ]);
  });

  it("refuses a run's heading in a fence that closes, with the fence's lines and what to change, in place of what the cut parts of the fence are refused for (S47)", () => {
    bothRead([
      ["a whole run quoted in a fence of four", [...FIRST, "", `${F}\`md`, "## Run 1", ...WITHHELD, `${F}\``], [3], [[9, quotedRunSays("## Run 1", 8, 14)]]],
      ["one quoted in a fence of four with no word, in a section that withholds", [...FIRST, "", "## Run 3", "", ...WITHHELD, "", "Run 2 read:", "", `${F}\``, "## Run 2", "", ...CLEARED, `${F}\``], [3, 10], [[18, quotedRunSays("## Run 2", 17, 24)]]],
      ["one quoted in tildes with no word", [...FIRST, "~~~", "## Run 2", "", ...WITHHELD, "~~~", "", "## Run 3", "", ...WITHHELD], [3, 18], [[8, quotedRunSays("## Run 2", 7, 14)]]],
      ["one quoted above the verdict of the section that quotes it", [...FIRST, "", "## Run 2", "", `${F}\`md`, ...FIRST, `${F}\``, "", ...WITHHELD], [3, 19], [[11, quotedRunSays("## Run 1", 10, 17)]]],
      ["two runs quoted in one fence, and a refusal outside it", ["## Run 1", "", ...verdict("perhaps"), `${F}\`md`, ...FIRST, "## Run 2", "", ...CLEARED, `${F}\``, "## Run 3", "", ...WITHHELD], [23], [[5, PERHAPS], [8, quotedRunSays("## Run 1", 7, 20)]]],
      ["a refusal in a fence that closes above the next run's heading, which is no quotation of it", [...FIRST, F, ` ${F}aicd`, F, "## Run 2", "", ...CLEARED], [3, 12], [[8, MISPLACED]]],
      ["a quoted run in a section that is refused above the quotation", [...FIRST, "x ```aicd", "target: a", `${F}\`md`, "## Run 1", `${F}\``, "## Run 3", "", ...WITHHELD], [3, 14], [[7, MISPLACED], [10, quotedRunSays("## Run 1", 9, 11)]]],
      ["a heading alone, in a fence of three", [...FIRST, `${F}md`, "## Run 7", F], [3], [[8, quotedRunSays("## Run 7", 7, 9)]]],
      ["the quotation as the sentence has it written", [...FIRST, "", "## Run 2", "", ...WITHHELD, `${F}\`md`, "> ## Run 1", ...CLEARED, `${F}\``], [3, 10], []],
    ]);
  });

  const second = (...lines: string[]): string[] => [...FIRST, "", "## Run 2", "", ...lines];
  it("refuses, at the first heading of the second level or line that opens with `Verdict:` below the newest verdict that reads, a newer section that holds no verdict that reads, and says how to open its block (S40, S41)", () => {
    const at8 = (blocks: number[] = [3]): [number[], [number, string][]] => [blocks, [[8, noVerdictSays("## Run 2")]]];
    const at7 = (line: string): [number[], [number, string][]] => [[3], [[7, noVerdictSays(line)]]];
    bothRead([
      ["an opener with a space after it", second(...verdict("withheld reason: a", `${F}aicd `)), ...at8()],
      ["an opener in capitals", second(...verdict("withheld reason: a", `${F}AICD`)), ...at8()],
      ["an opener of four backticks", second(...verdict("withheld reason: a", `${F}\`aicd`, `${F}\``)), ...at8()],
      ["an opener of two backticks", second(...verdict("withheld reason: a", "``aicd", "``")), ...at8()],
      ["an opener of another word", second(...verdict("withheld reason: a", `${F}acid`)), ...at8()],
      ["a heading and no block", second("Nothing was read."), ...at8()],
      ["a heading of other words", [...FIRST, "", " ## Notes"], [3], [[8, noVerdictSays("## Notes")]]],
      ["a verdict's line under no heading", [...FIRST, "Verdict: withheld reason: a"], ...at7("Verdict: withheld reason: a")],
      ["one in bold, in lower case", [...FIRST, "**verdict:** withheld"], ...at7("**verdict:** withheld")],
      ["one in a list, in emphasis, with a space before its colon", [...FIRST, "  - _VERDICT_ : withheld"], ...at7("- _VERDICT_ : withheld")],
      ["one behind a space no keyboard writes", [...FIRST, "\u2003+ Verdict: withheld"], ...at7("+ Verdict: withheld")],
      ["one behind a number", [...FIRST, "12) Verdict: withheld"], ...at7("12) Verdict: withheld")],
      ["one in a fence that holds no block", [...FIRST, F, "Verdict: withheld", F], [3], [[8, noVerdictSays("Verdict: withheld")]]],
      ["a misspelt section below one that reads, with a refused one above both", ["## Run 1", "", ...verdict("perhaps"), "", "## Run 2", "", ...CLEARED, "", "## Run 3", "", ...verdict("withheld reason: a", `${F}acid`)], [10], [[5, PERHAPS], [15, noVerdictSays("## Run 3")]]],
      ["a section whose block is refused, whose refusal alone is given", second(`${F}aicd`, `target: ${TARGET}`, "", "Verdict: withheld"), [3], [[10, NO_CLOSER]]],
    ]);
  });

  it("takes the newest verdict where nothing below it is a newer section's: headings of other levels, a verdict named in a sentence, behind a quote's mark or in a quotation that holds a block, and a section that ends with a verdict that reads (S40)", () => {
    bothRead([
      ["prose, and headings of the first and third level", [...FIRST, "# A", "### Notes", "The verdict: it holds.", "The verdict above stands.", "> Verdict: withheld", "`Verdict: withheld`", "1.Verdict: a", "Verdicts: a"], [3], []],
      ["a quotation of a section that holds a block", [...FIRST, `${F}\`md`, "## Notes", ...WITHHELD, `${F}\``], [3], []],
      ["a heading inside a fence", [...FIRST, F, "## Notes", F], [3], []],
      ["a misspelt section above one that reads", [...second(...verdict("withheld reason: a", `${F}acid`)), "", "## Run 3", "", ...CLEARED], [3, 17], []],
      ["no verdict that reads at all", ["## Run 1", "", "Verdict: cleared"], [], []],
    ]);
  });

  const section = (run: number, is: string, over: string[], under: string[]): string => [`## Run ${String(run)}`, "", ...over, ...verdict(is), "", ...under, ""].join("\n");
  const PARTIES = { builtBy: ["s-1"], inspectedBy: "s-2", model: "owl-large", version: "0.0.2", workflow: "owl-chain", inspector: "owl-chain" };
  it.each<[left: string, above: string[], below: string[]]>([
    ["a comment open below its verdict", [], ["<!-- a note"]],
    ["a comment open above its verdict", ["<!-- a note", "", "  <!--"], []],
    ["a comment open that holds one of its own above its verdict, which Markdown ends with that one", ["<!-- a note", "<!-- b -->"], []],
    ["a comment open in a list and one in a tag's HTML above its verdict", ["- <!-- a note", "", "It goes --> on.", "", "<div>", "  <!-- b", "", "</div>"], []],
    ["a longer fence open in a list above its verdict", [`- ${F}\`md`, "  a"], []],
  ])("a second section is written below a first that leaves %s, whatever the second holds, and both verdicts read (S39)", (_left, above, below) => {
    const first = inspectionText(null, "1-x", sectionOf(section(1, "withheld reason: a", above, below), { run: 1, target: TARGET }), PARTIES);
    for (const [over, under] of [[["It ended --> here."], []], [[], ["It ended --> here."]], [[`- ${F}\`md`, "  a"], []], [[`${F}\``, "a", `${F}\``], []]] as [string[], string[]][]) {
      const got = readInspection(inspectionText(first, "1-x", sectionOf(section(2, "cleared", over, under), { run: 2, target: TARGET }), PARTIES));
      expect([got.verdicts.map(({ is }) => is), got.refusals], [...over, ...under].join("\n")).toEqual([["withheld", "cleared"], []]);
    }
  });

  it("ends a comment a section leaves open on the line that opens it, as the section is taken and before the next is written below one a person left, and changes no other line (S39)", () => {
    const open = section(1, "withheld reason: a", ["<!-- whole", "-->", "<!-- a note", "It goes on.", "<!-- one <!-- two", "<!-- b", "-->"], ["Done.", "- a", "  <!-- c", "> <!-- d", "  <!--"]);
    const taken = open.replace("<!-- a note", "<!-- a note -->").replace("<!-- one <!-- two", "<!-- one <!-- two --> -->").replace("<!-- c", "<!-- c -->").replace("<!-- d", "<!-- d -->").replace("  <!--\n", "  <!-- -->\n");
    for (const end of ["\n", "\r\n"]) expect(sectionOf(open.replaceAll("\n", end), { run: 1, target: TARGET })).toBe(taken.replaceAll("\n", end));
    const first = `${inspectionText(null, "1-x", sectionOf(section(1, "withheld reason: a", [], []), { run: 1, target: TARGET }), PARTIES)}<!-- a person's\n`;
    const next = sectionOf(section(2, "cleared", [], ["-->"]), { run: 2, target: TARGET });
    const both = inspectionText(first, "1-x", next, PARTIES);
    expect(both.startsWith(`${first.trimEnd()} -->\n\n## Run 2\n`)).toBe(true);
    expect(readInspection(both).verdicts.map(({ is }) => is)).toEqual(["withheld", "cleared"]);
    // A section with a line the reader refuses is refused for that line, and not mended past it.
    expect(() => sectionOf(section(1, "cleared", [`<!-- ${F}aicd`, "target: a"], []), { run: 1, target: TARGET })).toThrow(`its section holds a line Owlery cannot read, line 3: ${MISPLACED}`);
  });

  it("takes no section whose verdict stands inside HTML that shows its text as it is written, and names its line (S37)", () => {
    expect(() => sectionOf(section(1, "cleared", ["<pre>"], ["</pre>"]), { run: 1, target: TARGET })).toThrow(`line 4: ${inHtmlSays(3)}`);
  });

  it("takes no section that holds a second heading of a run, at which the inspection would be cut, in a quotation or a comment too, and names its line, nor one with a heading below its verdict", () => {
    const given = { run: 2, target: TARGET };
    const says = (line: number): string => `its section holds a second heading of a run, \`## Run 1\` at line ${String(line)}, and Owlery begins another run's section at each such line, in a quotation too: write something before it on its line, such as \`>\``;
    expect(() => sectionOf(["## Run 2", `${F}\`md`, "## Run 1", `${F}\``, ...CLEARED].join("\n"), given)).toThrow(says(3));
    expect(() => sectionOf(["## Run 2", ...CLEARED, "<!--", "## Run 1", "-->"].join("\n"), given)).toThrow(says(7));
    const quoted = ["## Run 2", "> ## Run 1", ...CLEARED].join("\n");
    expect(sectionOf(quoted, given)).toBe(quoted);
    expect(() => sectionOf(["## Run 2", ...CLEARED, "## Notes"].join("\n"), given)).toThrow(`its section holds a line Owlery cannot read, line 6: ${noVerdictSays("## Notes")}`);
  });
});
