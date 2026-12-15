// layer: process
// The walk over a markdown text (`src/daemon/markdown-walk.ts`), a port of
// the pull request check's walk in Python (`pr-check/lib/blocks.py`). The case
// hands one set of texts to both walks and compares what they return: the
// lines as GFM ends them, and for each line what the walk says it is, whether
// it is sure, which fence openers never close, and the info string of each
// fence it paired.
import { spawnSync } from "node:child_process";
import { describe, expect, it } from "vitest";
import { gfmLines, walk } from "../src/daemon/markdown-walk";
import { F, PR_CHECK_LIB } from "./record-texts";

/**
 * Each text with what it reaches of the walk's rules. Together they reach each
 * kind of line the walk tells apart: fenced, inside a comment, live and sure,
 * live and uncertain, and an opener that never closes.
 */
const TEXTS: { name: string; text: string }[] = [
  { name: "prose alone", text: "# A heading\n\nA paragraph.\nIts second line.\n" },
  { name: "a fence of backticks with an info string, and prose around it", text: `Above.\n\n${F}ts\nconst a = 1;\n${F}\n\nBelow.\n` },
  { name: "a fence of tildes, and a closer longer than its opener", text: "~~~\ninside\n~~~~~\nafter\n" },
  { name: "a fence inside a longer fence", text: `${F}${F}md\n${F}iadd\nrun: a\n${F}\n${F}${F}\nafter\n` },
  { name: "a closer of the other character, which closes nothing", text: `${F}\ninside\n~~~\nstill inside\n${F}\n` },
  { name: "a closer shorter than its opener, which closes nothing", text: `${F}${F}\ninside\n${F}\nstill inside\n${F}${F}\n` },
  { name: "a fence indented up to three spaces", text: `   ${F}\n   inside\n   ${F}\n` },
  { name: "a backtick opener whose info string holds a backtick, which opens nothing", text: `${F}a\`b\nlive\n` },
  { name: "a fence that never closes", text: `Above.\n\n${F}\nnever closed\n\nmore\n` },
  { name: "a closer followed by a vertical tab, which the walk cannot place", text: `${F}\ninside\n${F}\u000b\nafter\n` },
  { name: "an HTML comment block on one line and on three", text: "<!-- one -->\nlive\n<!--\nhidden\n-->\nlive again\n" },
  { name: "an HTML comment block that never closes", text: "live\n<!-- open\nstill open\n" },
  { name: "a comment that a line leaves open inline, then closes", text: "A line <!-- opens\na comment --> and closes it.\n\nAfter a blank line.\n" },
  { name: "a tag a line leaves open inline", text: 'A line <span title="a\nb"> ends.\nStill in the paragraph.\n\nAfter a blank line.\n' },
  { name: "CDATA, a processing instruction and a declaration left open", text: "A <![CDATA[ x\ny\n\nB <? x\ny\n\nC <!DOCTYPE\ny\n\nend\n" },
  { name: "another kind of HTML block at the top level", text: `Above.\n\n<div>\n${F}\nnot a fence\n${F}\n</div>\n` },
  { name: "a line indented four columns, a tab, and a blank line between them", text: "para\n\n    code\n\n\tcode by a tab\n  \tcode by spaces and a tab\nlive\n" },
  { name: "a list item and a block quote", text: "- item\n-     indented code\n> quoted\n>quoted with no space\n1. numbered\n2) numbered\n" },
  { name: "a fence inside a list item, which the walk steps over", text: `- item\n\n  ${F}\n  inside\n  ${F}\n\nafter\n` },
  { name: "a fence in a nested list item, and a fence at the top level below it, which the walk pairs", text: `- item\n  - sub:\n    ${F}\n    code\n    ${F}\n    after.\n\n${F}iadd\nverdict: x\n${F}\n` },
  { name: "a longer fence in a list item that holds a shorter one", text: `- quoted:\n  ${F}\`\n  ${F}iadd\n  verdict: x\n  ${F}\n  ${F}\`\n\n${F}\nbelow\n${F}\n` },
  { name: "a fence in a list item with a less indented line before its closer, which the walk cannot place", text: `- item\n  ${F}\n code\n  ${F}\n${F}\nbelow\n${F}\n` },
  { name: "a fence in a list item closed at another indentation, which the walk cannot place", text: `- item\n  ${F}\n  code\n   ${F}\n${F}\nbelow\n${F}\n` },
  { name: "a blank line inside a fence in a list item, which the walk steps over", text: `- item\n  ${F}\n  a\n\n  b\n  ${F}\n\n${F}\nbelow\n${F}\n` },
  { name: "a closer in a list item followed by a vertical tab, which the walk cannot place", text: `- item\n  ${F}\n  a\n  ${F}\u000b\n\n${F}\nbelow\n${F}\n` },
  { name: "a fence behind a list marker whose lines below stand at the left edge, which the walk cannot place", text: `- ${F}\nx\n${F}\nbelow\n${F}\n` },
  { name: "a fence behind a list marker, which the walk cannot place", text: `- ${F}\n  x\n  ${F}\n\n${F}\nbelow\n${F}\n` },
  { name: "a fence behind a tab, which the walk cannot place", text: `- item\n\t${F}\n\tx\n\t${F}\n\n${F}\nbelow\n${F}\n` },
  { name: "a fence inside a block quote", text: `> ${F}\n> inside\n> ${F}\n` },
  { name: "lines ended by CRLF, CR and LF, with no end after the last", text: `a\r\nb\rc\n${F}\r\ninside\r\n${F}\rlast` },
  { name: "white space Python counts and JavaScript does not, in a closer's info string and on a blank line", text: `${F}\ninside\n${F}\u001c\nafter\n\u0085\n` },
  { name: "a line separator and a no-break space, which end no line", text: "one\u2028still one\nthe\u00a0next\n\u00a0\nlast\n" },
];

/** What a walk returned, in the one shape both walks are compared in. */
interface Walked {
  lines: string[];
  kinds: string[];
  uncertain: boolean[];
  unclosed: number[];
  opens: [number, string][];
}

/** The Python walk's answer for each text. `-B` keeps Python from writing its bytecode into `pr-check/`. */
function pythonWalk(texts: string[]): Walked[] {
  const script = [
    "import json, sys",
    "sys.path.insert(0, sys.argv[1])",
    "import blocks",
    "out = []",
    "for text in json.loads(sys.stdin.buffer.read().decode('utf-8')):",
    "    lines = blocks.gfm_lines(text)",
    "    got = blocks.walk(lines)",
    "    out.append({'lines': lines, 'kinds': got.kinds, 'uncertain': got.uncertain, 'unclosed': got.unclosed, 'opens': sorted([index, info] for index, info in got.opens.items())})",
    "sys.stdout.buffer.write(json.dumps(out).encode('utf-8'))",
  ].join("\n");
  const run = spawnSync("python3", ["-B", "-c", script, PR_CHECK_LIB], {
    input: JSON.stringify(texts),
    encoding: "utf8",
    env: { PATH: process.env.PATH ?? "/usr/bin:/bin" },
  });
  if (run.error) throw run.error;
  if (run.status !== 0) throw new Error(`python3 exited ${run.status}: ${run.stderr}`);
  return JSON.parse(run.stdout) as Walked[];
}

/** This module's answer in the shape the Python walk's is compared in. */
function ownWalk(text: string): Walked {
  const lines = gfmLines(text);
  const got = walk(lines);
  return { lines, kinds: got.kinds, uncertain: got.uncertain, unclosed: got.unclosed, opens: [...got.opens].sort(([a], [b]) => a - b) };
}

describe("the walk over a markdown text", () => {
  it("returns the lines, their kinds, the uncertain lines, the unclosed openers and the paired fences the pull request check's walk returns, for every text", () => {
    const python = pythonWalk(TEXTS.map(({ text }) => text));
    const own = TEXTS.map(({ text }) => ownWalk(text));
    for (const [index, { name }] of TEXTS.entries()) expect(own[index], name).toEqual(python[index]);
    const reached = own.flatMap(({ kinds, uncertain, unclosed }) => [...kinds.map((kind, line) => (kind === "live" ? (uncertain[line] === true ? "uncertain" : "live") : kind)), ...(unclosed.length > 0 ? ["unclosed"] : [])]);
    expect(new Set(reached)).toEqual(new Set(["live", "uncertain", "fence", "comment", "unclosed"]));
  });

  it("steps over a fence behind spaces alone whose closer stands behind the same spaces, uncertain, and pairs the fences below it; and places nothing below one it cannot step over", () => {
    const walked = (name: string): Walked => ownWalk(TEXTS.find((text) => text.name.startsWith(name))?.text ?? "");
    const nested = walked("a fence in a nested list item");
    expect([nested.opens, nested.uncertain]).toEqual([[[7, "iadd"]], [true, true, true, true, true, true, true, false, false, false]]);
    // The quoted close in the longer fence is no fence of its own; the fence below is.
    const longer = walked("a longer fence in a list item");
    expect([longer.opens, longer.uncertain]).toEqual([[[7, ""]], [true, true, true, true, true, true, false, false, false, false]]);
    expect(walked("a blank line inside a fence in a list item").opens).toEqual([[7, ""]]);
    for (const name of ["a fence in a list item with a less indented line", "a fence in a list item closed at another indentation", "a closer in a list item followed by a vertical tab", "a fence behind a list marker whose lines", "a fence behind a list marker, which", "a fence behind a tab"]) {
      const got = walked(name);
      expect([got.opens, got.uncertain.slice(1).every(Boolean)], name).toEqual([[], true]);
    }
  });
});
