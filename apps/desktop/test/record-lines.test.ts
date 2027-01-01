// layer: process
// Where a block of a work item's record stands among its prose, by the one
// rule of the daemon (`src/daemon/record-lines.ts`) and of the pull request
// check (`pr-check/lib/record_lines.py`). Each text of the table below is
// handed to both readers of the record blocks, `record-blocks.ts#read` and
// `lib/fields.py#read`, which must return the same and what the table says.
// The last case hands both every order of three of the lines the rule asks
// about, around a finding, and holds that no opener is passed by with no word.
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { ROUND_RECORD, read } from "../src/daemon/record-blocks";
import { F, PR_CHECK_LIB } from "./record-texts";

/** A finding block, of four lines. */
const FINDING = [`${F}aicd`, "severity: must", "location: `src/a.ts:12`", F];
/** A close block, of four lines. */
const CLOSE = [`${F}aicd`, "verdict: fixed 89abcde", "answer: The guard moved.", F];

const NO_CLOSER = "the block opened here has no closing line above the next block or the end of the file: end it with a line of three backticks";
const MISPLACED = "something stands before the opener of a block on this line: write each line of a block at the line's start, and quote an example in a fence of four backticks that opens at the line's start";
const inComment = (at: number): string => `the block may be commented out, since an HTML comment opens at line ${String(at)} and ends below this line: delete the comment, or end it above the block`;
const NEVER_CLOSES = "the fence opened here never closes, so a block written below it could not be read: close it with as many marks as it opens with, or delete it";
const mayBeExample = (below: number): string =>
  `the block may be an example, since the fence at line ${String(below)} never closes and may be the end of one that was to open above the block: for an example, quote it in a fence of four backticks that opens at the line's start and closes with four, and for the record's own, delete the fence at line ${String(below)} or close it`;
const inFence = (above: number): string =>
  `the block may be an example, since the fence at line ${String(above)} is still open here: close that fence above the block with as many marks as it opens with, or quote an example in a fence of four backticks that opens at the line's start and closes with four`;
const inOddFence = (at: number, odd: number): string =>
  `the block may be the record's own, since it stands in the longer fence that opens at line ${String(at)} and the fence at line ${String(odd)} has no other to pair with: close each fence with as many marks as it opens with, or, for an example, close or delete the one at line ${String(odd)}`;

const inHtml = (at: number): string =>
  `the block may be an example, since the HTML that opens at line ${String(at)} shows its text as it is written and has not ended here: quote an example in a fence of four backticks that opens at the line's start and closes with four, and for the record's own block, end that HTML above it with its closing tag`;
const HTML_NEVER_ENDS = "the HTML opened here shows its text as it is written and never ends, so a block written below it could not be read: end it with its closing tag, as `</pre>` ends `<pre>`, or delete it";

/** A text by its lines, with the line of each block both readers return, and each refusal and notice by its line. */
interface Placed {
  name: string;
  lines: string[];
  blocks: number[];
  refusals?: [number, string][];
  notices?: number[];
}

/** S8: HTML above a block hides none, but for the kind whose text Markdown shows as it is written, where it has not ended (S37 of #2237). */
const HTML: Placed[] = [
  { name: "a line of HTML", lines: ["<div>", "", ...FINDING], blocks: [3] },
  { name: "a placeholder left in place", lines: ["<what the finding costs>", ...FINDING], blocks: [2] },
  { name: "a closed <details> whose lines hold a blank one", lines: ["<details><summary>The run</summary>", "", "ok", "", "</details>", "", ...FINDING], blocks: [7] },
  { name: "a <div> left open between two blocks", lines: [...FINDING, "<div>", ...CLOSE], blocks: [1, 6] },
  { name: "a tag left open at a line's end", lines: ["prose <span", ...FINDING], blocks: [2] },
  { name: "a <pre> that ends above the block, on its own line, on a later one and by another of the four's closing tag", lines: ["<pre>a</pre>", ...FINDING, "<PRE class=\"run\">", "a", "</pre>", ...CLOSE, "<style>", "</SCRIPT> a", ...CLOSE], blocks: [2, 9, 15] },
  { name: "a tag that only starts as one of the four, one behind words, one behind four spaces and one in a fence, a comment and a quote", lines: ["<prefix>", "See <pre>", "    <pre>", F, "<pre>", F, "<!--", "<pre>", "-->", "> <pre>", ...FINDING], blocks: [11] },
  { name: "a tag whose letters are no letters of ASCII", lines: ["<\u017fcript>", "<\u017ftyle>", ...FINDING], blocks: [3] },
];

/** S37 of #2237: a block in HTML whose text Markdown shows as it is written, and such HTML that never ends. */
const RAW_HTML: Placed[] = [
  { name: "a block between a <pre> and its closing tag, and one below it", lines: ["<pre>", ...FINDING, "</pre>", ...CLOSE], blocks: [7], refusals: [[2, inHtml(1)]] },
  { name: "a block in each of the other three, in capitals, with an attribute, behind three spaces and left open at the tag's own line end", lines: ["<SCRIPT type=\"a\">", ...FINDING, "</SCRIPT>", "   <style>", ...FINDING, "</style>", "<textarea", ...FINDING, "></textarea>", ...CLOSE], blocks: [19], refusals: [[2, inHtml(1)], [8, inHtml(7)], [14, inHtml(13)]] },
  { name: "blocks below a <pre> and a <script> left open, each refused for the one that opens first", lines: ["<pre>", "<script>", ...FINDING, ...CLOSE], blocks: [], refusals: [[3, inHtml(1)], [7, inHtml(1)]] },
  { name: "a <pre> left open below every block", lines: [...FINDING, "", "<pre>", "a"], blocks: [1], refusals: [[6, HTML_NEVER_ENDS]] },
  { name: "a <pre> left open in a record that holds no block", lines: ["<pre>"], blocks: [], refusals: [[1, HTML_NEVER_ENDS]] },
  { name: "a closing tag that is not whole, which ends nothing", lines: ["<pre>", "</pre >", ...FINDING], blocks: [], refusals: [[3, inHtml(1)]] },
  { name: "a fence and a comment in a <pre>, which open nothing", lines: ["<pre>", F, "<!--", "</pre>", ...FINDING], blocks: [5] },
  { name: "a <pre> in a fence and in a comment, which opens nothing, above a fence in a <pre>", lines: ["~~~", "<pre>", "~~~", "<!-- a", "<pre>", "-->", ...FINDING, "<pre>", "~~~", "</pre>", ...CLOSE], blocks: [7, 14] },
];

/** S9: a fence or a comment above a block, none of them a fence that Markdown still has open at the block. */
const FENCES: Placed[] = [
  { name: "a fence behind a quote's mark", lines: [`> ${F}`, "> pnpm test", `> ${F}`, "", ...FINDING], blocks: [5] },
  { name: "a fence in a list", lines: ["- Ran:", `  ${F}`, "  pnpm test", `  ${F}`, "", ...FINDING], blocks: [6] },
  { name: "a fence on a list mark's own line, left open", lines: [`- ${F}sh`, "  pnpm test", ...FINDING], blocks: [3] },
  { name: "an indented fence", lines: [`    ${F}`, "    a", `    ${F}`, ...FINDING], blocks: [4] },
  { name: "a longer fence in a list that holds no block", lines: [`- ${F}\`md`, "  a", `  ${F}\``, ...FINDING], blocks: [4] },
  { name: "a fence of three backticks that a longer run closes", lines: [`${F}ts`, "a", `${F}\``, ...FINDING, `${F}\`ts`, "a", `${F}\``], blocks: [4] },
  { name: "a line of three backticks behind five spaces, above the block, and a fence below it that holds one with a word", lines: [`     ${F}`, ...FINDING, F, `${F}sh`, F], blocks: [2] },
  { name: "a line of tildes a compiler draws under code, above and below the block", lines: ["12   const a: string = 1;", `${" ".repeat(11)}~~~~~~~`, ...FINDING, "30   const b: string = 1;", `${" ".repeat(11)}~~~~~~~`], blocks: [3] },
  { name: "a fence in a nested list, and one on a number's own line", lines: ["- a", "  - b:", `    ${F}`, "    c", `    ${F}`, `1. ${F}`, "   d", `   ${F}`, ...FINDING], blocks: [9] },
  { name: "a block between a fence in a nested list, closed there, and a sample behind four spaces", lines: ["  - Ran:", `    ${F}`, "    a", `    ${F}`, ...FINDING, `    ${F}`, "    b", `    ${F}`], blocks: [5] },
  { name: "a fence in a list item whose lines a blank one parts, which holds a longer one", lines: [`  - ${F}`, "", `      ${F}\``, "  text", ...FINDING, `${F}\``, "b", `${F}\`\``], blocks: [5] },
  { name: "a fence left open in a list item that ends above the block", lines: ["- Ran:", `  ${F}`, "  a", "prose", ...FINDING], blocks: [5] },
  { name: "a fence left open above one that closes", lines: [`${F}sh`, "ls", `${F}ts`, "const a = 1;", F, ...FINDING], blocks: [6] },
  { name: "a comment that closes above the block", lines: ["<!-- a", "note -->", ...FINDING], blocks: [3] },
  { name: "a comment left open", lines: ["<!-- a note", ...FINDING], blocks: [2] },
  { name: "a comment's end with no opener", lines: ["-->", ...FINDING], blocks: [2] },
  { name: "a comment that opens inside a line", lines: ["prose <!-- a", ...FINDING, "-->"], blocks: [2] },
  { name: "an opener behind words inside a fence of prose", lines: [F, `echo ${F}aicd`, "severity: must", F, ...FINDING], blocks: [5] },
  { name: "a run whose word holds a backtick, which opens no fence", lines: [`${F}a\`b`, ...FINDING], blocks: [2] },
  { name: "a block in a longer fence behind a tab", lines: [`\t${F}\``, ...FINDING, `\t${F}\``], blocks: [2] },
  { name: "a block in a longer fence behind four spaces", lines: [`    ${F}\``, ...FINDING, `    ${F}\``], blocks: [2] },
  { name: "a block below a fence on a list mark's line, above another on such a line", lines: [`- ${F}`, ...FINDING, `- ${F}`], blocks: [2] },
  { name: "a block above a fence of three backticks that holds one, which its own last line closes", lines: [...FINDING, `${F}sh`, `- ${F}`, F, ...CLOSE], blocks: [1, 8] },
  { name: "a block one of whose lines names an opener", lines: [`${F}aicd`, "severity: must", `evidence: a line of ${F}aicd`, "location: `src/a.ts:12`", F], blocks: [1] },
  { name: "a block above a fence in a list that nothing closes, which the next block written below it ends", lines: [...FINDING, `- ${F}sh`, "  a"], blocks: [1] },
];

/** S10: a block that prose quotes. */
const QUOTATIONS: Placed[] = [
  { name: "a fence of four backticks", lines: [`${F}\``, ...FINDING, `${F}\``, ...CLOSE], blocks: [7] },
  { name: "a fence of five backticks with a word, behind three spaces", lines: [`   ${F}\`\`md`, ...FINDING, `${F}\`\``], blocks: [] },
  { name: "a fence of four that a run of five closes", lines: [`${F}\`md`, ...FINDING, `${F}\`\` \t`], blocks: [] },
  { name: "a fence of tildes", lines: ["~~~", ...FINDING, "~~~"], blocks: [] },
  { name: "the lines of a block behind a quote's mark", lines: FINDING.map((line) => `> ${line}`), blocks: [] },
  { name: "a quotation in a list, behind a quote's mark", lines: ["- As it stood:", ...FINDING.map((line) => `  > ${line}`)], blocks: [] },
  { name: "a quotation that holds fences of three backticks that pair", lines: [`${F}\`md`, `${F}ts`, "a", F, ...FINDING, `${F}\``], blocks: [] },
  { name: "a quotation above a longer fence that holds a lone fence of three backticks", lines: [`${F}\``, ...FINDING, `${F}\``, `${F}\``, F, `${F}\``], blocks: [] },
  { name: "a quotation whose fence names a language, below a longer fence that quotes a lone line of three backticks", lines: [`${F}\`md`, "The block ends with:", F, `${F}\``, `${F}\`md`, ...FINDING, `${F}\``], blocks: [] },
  { name: "a quotation below a fence of tildes that holds a lone fence of three backticks", lines: ["~~~", F, "~~~", `${F}\``, ...FINDING, `${F}\``], blocks: [] },
  { name: "a quotation below a longer fence closed with three backticks", lines: [`${F}\`ts`, "a", F, `${F}\``, "b", `${F}\``, ...FINDING, `${F}\``], blocks: [] },
  { name: "a quotation that holds a longer fence on a list mark's line and one behind six spaces, which would open no other", lines: [`${F}\``, `- ${F}\``, `      ${F}\`ts`, ...FINDING, `${F}\``], blocks: [] },
  { name: "a quotation of an opener alone", lines: [`${F}\``, FINDING[0] ?? "", `${F}\``, ...CLOSE], blocks: [4] },
  { name: "a quotation above a block that never closes", lines: ["~~~", ...FINDING, "~~~", ...CLOSE, `${F}aicd`, "severity: must"], blocks: [7], refusals: [[11, NO_CLOSER]] },
  { name: "a quotation that names an opener behind white space", lines: [`${F}\``, "It stood behind a space:", ` ${F}aicd`, `${F}\``, ...CLOSE], blocks: [5] },
  { name: "a quotation below a longer fence of a list that its opener is too short to end", lines: [`- ${F}\`\`md`, "  a", `${F}\``, ...FINDING, `${F}\``], blocks: [] },
  { name: "a quotation in tildes below a fence of backticks in a list that never closes", lines: [`- ${F}`, "~~~", ...FINDING, "~~~"], blocks: [] },
];

/** S11: a block in a fence that is no quotation for sure, one that a fence opened wrongly or ended too early may quote though Markdown shows it, and one that never closes, each refused with every other block read. */
const REFUSED: Placed[] = [
  { name: "a block inside a comment", lines: ["prose", "<!--", ...FINDING, "-->", ...CLOSE], blocks: [8], refusals: [[3, inComment(2)]] },
  { name: "a block inside a comment behind white space", lines: ["  <!-- a", ...FINDING, "-->"], blocks: [], refusals: [[2, inComment(1)]] },
  { name: "a comment that ends inside the block's lines", lines: ["<!-- a", `${F}aicd`, "verdict: rejected", "answer: a --> b", F], blocks: [], refusals: [[2, inComment(1)]] },
  { name: "a block whose opener stands behind a comment's, and one whose opener stands behind a comment's end", lines: [`<!-- ${FINDING[0] ?? ""}`, "severity: must", F, `--> ${FINDING[0] ?? ""}`, ...FINDING.slice(1)], blocks: [], refusals: [[1, MISPLACED], [4, MISPLACED]] },
  { name: "a comment that holds a block and names an opener", lines: ["<!--", `See ${F}aicd`, "severity: must", "~~~aicd", ...FINDING, "~~~", "-->"], blocks: [], refusals: [[5, inComment(1)]] },
  { name: "a block quoted in a fence of four backticks closed with three", lines: [`${F}\`md`, ...CLOSE, F], blocks: [], refusals: [[2, inFence(1)]] },
  { name: "a block quoted in a fence of four backticks that never closes", lines: [`${F}\``, ...CLOSE], blocks: [], refusals: [[2, inFence(1)]] },
  { name: "a block quoted in a fence of tildes closed with backticks", lines: ["~~~md", ...CLOSE, F], blocks: [], refusals: [[2, inFence(1)]] },
  { name: "a block below a quoted line and a fence behind three spaces left open", lines: ["> a", `   ${F}`, ...FINDING], blocks: [], refusals: [[3, inFence(2)]] },
  { name: "two blocks in a longer fence that holds a lone fence of three backticks", lines: [`${F}\``, F, ...FINDING, ...CLOSE, `${F}\``], blocks: [], refusals: [[3, inOddFence(1, 2)], [7, inOddFence(1, 2)]] },
  { name: "a block below a lone fence of three backticks in a longer fence, below one on a list mark's line that never closes", lines: [`- ${F}`, `${F}\`md`, F, ...CLOSE, `${F}\``], blocks: [], refusals: [[4, inOddFence(2, 3)]] },
  { name: "a block in a longer fence that the closing line of one in a list opens", lines: [`- ${F}\`ts`, "  a", `${F}\``, ...CLOSE, `${F}\``], blocks: [], refusals: [[4, inOddFence(3, 1)]] },
  { name: "a block below a fence of tildes left open", lines: ["~~~", ...FINDING], blocks: [], refusals: [[2, inFence(1)]] },
  { name: "a block below a longer fence left open above one behind a list mark, which closes none", lines: [`${F}\``, ...FINDING, `- ${F}\``], blocks: [], refusals: [[2, inFence(1)]] },
  { name: "a quotation above a longer fence left open in a list", lines: [`${F}\``, ...FINDING, `${F}\``, `- ${F}\``], blocks: [], refusals: [[2, inOddFence(1, 7)]] },
  { name: "a quotation whose fence names a language, below a longer fence left open", lines: [`${F}\`\`md`, "a", `${F}\`md`, ...FINDING, `${F}\``], blocks: [], refusals: [[4, inFence(1)]] },
  { name: "a quotation above a longer fence that names a language and is closed with three backticks", lines: [`${F}\``, ...FINDING, `${F}\``, `${F}\`ts`, "a", F], blocks: [], refusals: [[2, inOddFence(1, 7)]] },
  { name: "a quotation below a longer fence behind an indent that holds a lone fence", lines: [`      ${F}\``, `- ${F}sh`, `      ${F}\``, `${F}\``, ...FINDING, `${F}\``], blocks: [], refusals: [[5, inOddFence(4, 2)]] },
  { name: "a quotation above a bare fence in a list that is left open", lines: [`${F}\``, ...FINDING, `${F}\``, `- ${F}`], blocks: [], refusals: [[2, inOddFence(1, 7)]] },
  { name: "a quotation above a comment and a fence left open of another character", lines: [`${F}\``, ...FINDING, `${F}\``, "<!-- a", "~~~", ...CLOSE], blocks: [], refusals: [[2, inOddFence(1, 8)], [9, inFence(8)]] },
  { name: "a block in a longer fence of a list item's text, which the list's end parts from the closing line below it", lines: ["- Ran:", `  ${F}\`md`, ...FINDING, `  ${F}\``], blocks: [], refusals: [[3, inFence(2)]] },
  { name: "a block in a longer fence on a list mark's line, with prose between the block and the closing line", lines: [`- ${F}\`md`, ...FINDING, "", "  so it stood", `  ${F}\``], blocks: [], refusals: [[2, inFence(1)]] },
  { name: "a block in a longer fence that holds a fence with a word and one on a list mark's line, neither of them closed", lines: [`${F}\``, `${F}sh`, `- ${F}`, ...FINDING, `${F}\``], blocks: [], refusals: [[4, inOddFence(1, 2)]] },
  { name: "a block below a fence in the outer of two lists on one line, whose closing line stands at the line's start", lines: ["- - a", "", `   ${F}`, F, ...FINDING, F], blocks: [], refusals: [[5, inFence(4)]] },
  { name: "a block between the two lines of a fence in a list whose item opens with a quote", lines: ["- > a", `    ${F}`, ...FINDING, `    ${F}`], blocks: [], refusals: [[3, inFence(2)]] },
  { name: "a fence with a word left open below every block", lines: [...FINDING, `${F}ts`, "a"], blocks: [1], refusals: [[5, NEVER_CLOSES]] },
  { name: "a longer fence with a word closed with three backticks below every block", lines: [...FINDING, "Fix:", `${F}\`ts`, "a", F], blocks: [1], refusals: [[6, NEVER_CLOSES]] },
  { name: "a fence of tildes with a word closed with backticks, in a record that holds no block", lines: ["~~~ts", "a", F], blocks: [], refusals: [[1, NEVER_CLOSES]] },
  { name: "the second of two blocks below a fence left open, above one with a word that never closes", lines: [F, ...FINDING, ...FINDING, `${F}sh`], blocks: [6], refusals: [[2, inFence(1)]] },
  { name: "the second of two blocks below a fence left open, above one on a list mark's line that never closes", lines: [F, ...FINDING, ...FINDING, `- ${F}`], blocks: [6], refusals: [[2, inFence(1)]] },
  { name: "a block below a fence of prose left open, with no bare fence below it", lines: [`${F}ts`, "const a = 1;", ...FINDING, "prose", ...CLOSE], blocks: [8], refusals: [[3, inFence(1)]] },
  { name: "a block below a fence left open, whose own closing line is a longer one", lines: [F, ...FINDING.slice(0, -1), `${F}\``], blocks: [], refusals: [[2, inFence(1)]] },
  { name: "a block below a fence left open and a longer one behind more than three spaces, which closes nothing", lines: [F, `      ${F}\``, ...FINDING], blocks: [], refusals: [[3, inFence(1)]] },
  { name: "a block in a longer fence between one of tildes left open and a bare fence of three backticks", lines: ["~~~", `${F}\`md`, ...FINDING, `${F}\``, F], blocks: [], refusals: [[3, inFence(1)]] },
  { name: "a block in a fence of tildes behind a nested list mark", lines: ["  - ~~~", ...FINDING, "~~~"], blocks: [], refusals: [[2, inFence(1)]] },
  { name: "a block below each of two fences left open", lines: [F, ...FINDING, `${F}sh`, ...CLOSE], blocks: [], refusals: [[2, inFence(1)], [7, inFence(6)]] },
  { name: "a block below a fence left open, above one behind a list mark", lines: [F, ...FINDING, `- ${F}`], blocks: [], refusals: [[2, inFence(1)]] },
  { name: "a block below a fence in a list whose closing line stands at the line's start, where it opens one", lines: [`- ${F}sh`, "  a", F, ...FINDING, ...CLOSE], blocks: [8], refusals: [[4, inFence(3)]] },
  { name: "a block between two fences of four backticks closed with three", lines: [`${F}\`ts`, "a", F, ...FINDING, `${F}\``, "b", F, ...CLOSE], blocks: [], refusals: [[4, inOddFence(1, 3)], [11, inFence(10)]] },
  { name: "a block below a fence in a list inside one of prose, which the list's closing line ends", lines: [`${F}sh`, `- ${F}`, "  a", `  ${F}`, F, ...FINDING, ...CLOSE], blocks: [10], refusals: [[6, inFence(5)]] },
  { name: "a block below a lone fence of three backticks in a longer fence, below a fence that a longer run closes", lines: [F, "a", `${F}\``, `${F}\`md`, F, ...CLOSE, `${F}\``], blocks: [], refusals: [[6, inOddFence(4, 5)]] },
  { name: "a block between a longer fence left open and one closed with three backticks", lines: [`${F}\`ts`, "a", ...FINDING, `${F}\``, "b", F, ...CLOSE], blocks: [], refusals: [[10, inFence(9)]] },
  { name: "a block in a longer fence below one longer still that is left open", lines: [`${F}\`\``, "a", `${F}\``, ...FINDING, `${F}\``], blocks: [], refusals: [[4, inFence(1)]] },
  { name: "a block between a fence left open and a bare one", lines: [F, ...FINDING, F, ...CLOSE], blocks: [], refusals: [[2, inFence(1)], [7, inFence(6)]] },
  { name: "a block between a fence with a word left open and a bare one", lines: [`${F}md`, "a", ...FINDING, "b", F], blocks: [], refusals: [[3, inFence(1)]] },
  { name: "the second of two blocks below a fence left open", lines: [F, ...FINDING, ...CLOSE, F], blocks: [], refusals: [[2, inFence(1)], [6, mayBeExample(10)]] },
  { name: "the second of two blocks with a bare fence above, between and below them", lines: [F, ...FINDING, F, ...CLOSE, F], blocks: [], refusals: [[2, inFence(1)], [7, inFence(6)]] },
  { name: "a block below a longer fence that closes one of three backticks, above another longer one", lines: [F, `${F}\``, "a", ...FINDING, `${F}\``, "b"], blocks: [], refusals: [[4, mayBeExample(8)]] },
  { name: "a block below a longer fence on a list mark's line, above one of three backticks", lines: [`- ${F}\``, ...FINDING, F], blocks: [], refusals: [[2, mayBeExample(6)]] },
  { name: "a block below a list whose mark stands behind a quote's, and an indented line of backticks", lines: ["> - a", `    ${F}`, ...FINDING, F], blocks: [], refusals: [[3, mayBeExample(7)]] },
  { name: "a block above a fence that holds one and closes with its last line, above a bare one that never closes", lines: [...FINDING, F, ...FINDING, F], blocks: [], refusals: [[1, mayBeExample(10)], [6, inFence(5)]] },
  { name: "the second of two blocks below a fence left open, above a longer one that never closes", lines: [F, ...FINDING, ...FINDING, `${F}\``], blocks: [], refusals: [[2, inFence(1)], [6, mayBeExample(10)]] },
  { name: "a block quoted in a fence whose opening line was left out", lines: [...CLOSE, `${F}\``], blocks: [], refusals: [[1, mayBeExample(5)]] },
  { name: "a block quoted in a fence whose opening line stands behind four spaces", lines: [`    ${F}\`md`, ...CLOSE, `${F}\``], blocks: [], refusals: [[2, mayBeExample(6)]] },
  { name: "a block quoted in a fence of tildes whose opening line closes one above that was closed with backticks", lines: ["~~~", "a", F, "~~~", ...CLOSE, "~~~"], blocks: [], refusals: [[5, mayBeExample(9)]] },
  { name: "a block between a bare fence and one left open above a fence that closes", lines: [`${F}sh`, "ls", `${F}ts`, "const a = 1;", F, ...FINDING, F], blocks: [], refusals: [[6, mayBeExample(10)]] },
  { name: "a block between two fences of three backticks inside a comment", lines: ["<!--", F, ...FINDING, F, "-->"], blocks: [], refusals: [[3, inComment(1)]] },
  { name: "a block below a fence left open that holds one in a list", lines: [`${F}sh`, `- ${F}`, F, ...FINDING, F], blocks: [], refusals: [[4, mayBeExample(8)]] },
  { name: "a block that never closes below two others under a fence left open", lines: [F, ...FINDING, ...CLOSE, `${F}aicd`, "severity: must", `    ${F}`], blocks: [6], refusals: [[2, inFence(1)], [10, NO_CLOSER]] },
  { name: "an opener in a list inside a comment", lines: ["<!--", `- ${F}aicd`, "  a", `  ${F}`, "-->", ...CLOSE], blocks: [6], refusals: [[2, MISPLACED]] },
  { name: "an indented opener inside a longer fence in a list", lines: [`- ${F}\`md`, `  ${F}aicd`, "  a", `  ${F}`, `  ${F}\``], blocks: [], refusals: [[2, MISPLACED]] },
  { name: "an indented opener inside a longer fence of a list item's text", lines: ["- Ran:", `  ${F}\`md`, `  ${F}aicd`, "  a", `  ${F}`, `  ${F}\``], blocks: [], refusals: [[3, MISPLACED]] },
  { name: "a block in a longer fence in a list", lines: [`- ${F}\`md`, ...FINDING, `  ${F}\``, ...CLOSE], blocks: [], refusals: [[2, inFence(1)], [7, inFence(6)]] },
  { name: "a block in a longer fence in a list, below another in it that holds one too", lines: [`- ${F}\`md`, "- ~~~", ...FINDING, "  ~~~", ...CLOSE, `  ${F}\``], blocks: [], refusals: [[3, inFence(2)], [8, inFence(7)]] },
  { name: "a block between two longer fences where a third pairs with neither", lines: [`${F}\``, "a", ...FINDING, `${F}\``, "b", `${F}\``, ...CLOSE], blocks: [], refusals: [[3, inOddFence(1, 9)], [10, inFence(9)]] },
  { name: "a block between a longer fence left open and one that closes", lines: [`${F}\`sh`, "ls", ...FINDING, `${F}\`md`, "a", `${F}\``], blocks: [], refusals: [[3, inOddFence(1, 7)]] },
  { name: "an opener in a list", lines: [`- ${F}aicd`, "  severity: must", "  location: `src/a.ts:12`", `  ${F}`, ...CLOSE], blocks: [5], refusals: [[1, MISPLACED]] },
  { name: "an indented opener", lines: FINDING.map((line) => ` ${line}`), blocks: [], refusals: [[1, MISPLACED]] },
  { name: "an opener behind a no-break space", lines: [`\u00a0${F}aicd`, "a", F], blocks: [], refusals: [[1, MISPLACED]] },
  { name: "an indented opener inside a fence of prose", lines: [F, ` ${F}aicd`, " a", F, ...CLOSE], blocks: [5], refusals: [[2, MISPLACED]] },
  { name: "an opener behind words, with a field below it", lines: [`Closed: ${FINDING[0] ?? ""}`, ...FINDING.slice(1)], blocks: [], refusals: [[1, MISPLACED]] },
  { name: "an opener behind words, with a field behind white space below it", lines: [`Closed: ${F}aicd`, "  severity: must", F], blocks: [], refusals: [[1, MISPLACED]] },
  { name: "a longer opener behind words, with a field below it", lines: [`Closed: ${F}\`aicd`, "severity: must", `${F}\``], blocks: [], refusals: [[1, MISPLACED]] },
  { name: "a longer opener at the line's start, with a field below it, which is a fence like a block", lines: [`${F}\`aicd`, ...FINDING.slice(1, -1), `${F}\``, ...CLOSE], blocks: [5], notices: [1] },
  { name: "an opener behind a quote's mark, with a field below it that has none", lines: [`> ${FINDING[0] ?? ""}`, ...FINDING.slice(1)], blocks: [], refusals: [[1, MISPLACED]] },
  { name: "an opener named in a sentence, with prose below it", lines: [`A block opens with ${F}aicd`, "and ends with a bare fence.", ...CLOSE], blocks: [3] },
  { name: "a block that never closes above another", lines: [`${F}aicd`, "severity: must", ...CLOSE], blocks: [3], refusals: [[1, NO_CLOSER]] },
  { name: "a block that never closes at the end of the text", lines: [...CLOSE, `${F}iadd`, "severity: must"], blocks: [1], refusals: [[5, NO_CLOSER]] },
  { name: "an opener with a space after it, which is a fence like a block", lines: [`${F}aicd `, "severity: must", F, ...CLOSE], blocks: [4], notices: [1] },
  { name: "a fence like a block and not one, beside a block", lines: [`${F}aicd close`, "a", F, "~~~IADD", "~~~", ...CLOSE], blocks: [6], notices: [1, 4] },
];

/** What a reader returned: the line and the end of each block, and each refusal and notice by its line. */
interface Read {
  blocks: [number, number][];
  refusals: [number, string][];
  notices: number[];
}

/** The check's answer for each text. `-B` keeps Python from writing its bytecode into `pr-check/`. */
function checkReads(texts: string[]): Read[] {
  const script = [
    "import json, sys",
    "sys.path.insert(0, sys.argv[1])",
    "import fields",
    "out = []",
    "for text in json.loads(sys.stdin.buffer.read().decode('utf-8')):",
    "    got = fields.read(text, fields.ROUND_RECORD)",
    "    out.append({'blocks': [[b.line, b.end] for b in got.blocks], 'refusals': [list(r) for r in got.refusals], 'notices': [n[0] for n in got.notices]})",
    "json.dump(out, sys.stdout)",
  ].join("\n");
  const run = spawnSync("python3", ["-B", "-c", script, PR_CHECK_LIB], { input: JSON.stringify(texts), encoding: "utf8", maxBuffer: 256 * 1024 * 1024, env: { PATH: process.env.PATH ?? "/usr/bin:/bin" } });
  if (run.error) throw run.error;
  if (run.status !== 0) throw new Error(`python3 exited ${String(run.status)}: ${run.stderr}`);
  return JSON.parse(run.stdout) as Read[];
}

/** The daemon's answer for a text. */
function daemonReads(text: string): Read {
  const got = read(text, ROUND_RECORD);
  return { blocks: got.blocks.map(({ line, end }) => [line, end]), refusals: got.refusals.map(({ line, why }) => [line, why]), notices: got.notices.map(({ line }) => line) };
}

/** Holds each text of a table, with each line end a record's lines may have, against both readers. */
function bothRead(table: readonly Placed[]): void {
  for (const end of ["\n", "\r\n"]) {
    const texts = table.map(({ lines }) => `${lines.join(end)}${end}`);
    const check = checkReads(texts);
    for (const [index, { name, blocks, refusals = [], notices = [] }] of table.entries()) {
      const daemon = daemonReads(texts[index] ?? "");
      expect({ ...daemon, blocks: daemon.blocks.map(([line]) => line) }, name).toEqual({ blocks, refusals, notices });
      expect(check[index], name).toEqual(daemon);
    }
  }
}

describe("where a block of a record stands", () => {
  it("reads every block below a line of HTML, closed or left open, but where it shows its text as it is written, and refuses no line, in the daemon and in the pull request check (S8)", () => {
    bothRead(HTML);
  });

  it("refuses at its opener a block in a <pre>, a <script>, a <style> or a <textarea> that has not ended there, and at its own line one that never ends below every block, says what to change, and reads the blocks around it, in both (S37 of #2237)", () => {
    bothRead(RAW_HTML);
  });

  it("reads every block at whose line Markdown has no fence open, below one that is quoted, in a list, indented or closed, or below a comment, and refuses no line, in both (S9)", () => {
    bothRead(FENCES);
  });

  it("reads no block out of a closed longer fence, a closed fence of tildes or the lines behind a quote's mark, and refuses no line for one, in both (S10)", () => {
    bothRead(QUOTATIONS);
  });

  it("refuses at its opener a block that may be a quotation or the record's own, one with something before its opener and one that never closes, says what to change, and reads the blocks around it, in both (S11)", () => {
    bothRead(REFUSED);
  });

  it("passes by no opener with no word, whichever three of the lines the rule asks about stand around a finding, but where a longer fence that closes holds it, and both readers return the same (S9, S10, S11)", () => {
    const pieces = [[F], [`${F}sh`], [`  ${F}`], [`- ${F}\`md`], [`${F}\``], [`${F}\`md`], ["~~~"], [`> ${F}aicd`], ["<!--"], ["-->"], ["<div>"], ["<pre>"], ["</pre>"], [`${F}aicd`], [`- ${F}aicd`], CLOSE];
    const texts: string[][] = [];
    for (const first of pieces) for (const second of pieces) for (const third of pieces) texts.push([...first, ...second, ...FINDING, ...third], [...first, ...FINDING, ...second, ...third]);
    const check = checkReads(texts.map((lines) => lines.join("\n")));
    let quoted = 0;
    for (const [index, lines] of texts.entries()) {
      const text = lines.join("\n");
      const got = daemonReads(text);
      expect(check[index], text).toEqual(got);
      const told = new Set([...got.blocks, ...got.refusals].map(([line]) => line));
      for (const [at, line] of lines.entries()) {
        if (line !== `${F}aicd` || told.has(at + 1)) continue;
        quoted += 1;
        const longer = (each: string): boolean => /^(?:`{4,}(?:md)?|~{3,})$/u.test(each);
        expect([lines.slice(0, at).some(longer), lines.slice(at + 1).some(longer)], `line ${String(at + 1)} of\n${text}`).toEqual([true, true]);
      }
    }
    expect(quoted).toBeGreaterThan(0);
  });
});
