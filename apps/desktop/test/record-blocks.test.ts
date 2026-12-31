// layer: process
// The daemon's reader of an `iadd` block against the pull request check's,
// which reads the same blocks in Python (`pr-check/lib/fields.py`): the first
// case hands one set of fixtures to both readers and compares what they
// return, and the others do the same for a verdict's `confirms:` lines, the
// four kinds of a round record, a gate record's run block and a step left for
// the person. The reader's
// and the writer's cases on text alone stand in `record-blocks-text.test.ts`.
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { earlierRunSays, endedWith } from "../src/daemon/chain/says";
import { gateText } from "../src/daemon/inspection-records";
import { ROUND_RECORD, RUN_BLOCK, STEP_BLOCK, VERDICT_BLOCK, read, type BlocksRead } from "../src/daemon/record-blocks";
import { RAN_IN_WORKTREE } from "../src/daemon/gate-where";
import { ownPath } from "./own-repository";

const PR_CHECK_LIB = join(ownPath("pr-check", __filename), "lib");

const F = "```";
const VERDICT = [`${F}iadd`, "target: 0123abc against main", "Verdict: cleared", F, ""].join("\n");
const RUN = [`${F}iadd`, "run: 0123abc against 89abcde", F, ""].join("\n");

/** A block from its lines. */
const fenced = (...lines: string[]): string => [`${F}iadd`, ...lines, F, ""].join("\n");

/** A verdict block that holds the lines given after its target and its verdict: the lines the daemon writes on who built and who inspected. */
const judged = (...lines: string[]): string => fenced("target: 0123abc against main", "Verdict: cleared", ...lines);

/**
 * Each fixture with what both readers return of it: how many blocks, and the
 * lines of the refusals and of the notices. The first ten are the shapes
 * scenario 18 of the design names.
 */
const FIXTURES: { name: string; text: string; blocks: number; refusals: number[]; notices: number[] }[] = [
  { name: "a block alone", text: `# Inspection\n\n${VERDICT}\nProse below it.\n`, blocks: 1, refusals: [], notices: [] },
  { name: "a block inside another fence", text: `${F}${F}\n${VERDICT}${F}${F}\n`, blocks: 0, refusals: [], notices: [] },
  { name: "a fence that never closes", text: `${F}iadd\ntarget: 0123abc against main\nVerdict: cleared\n`, blocks: 0, refusals: [1], notices: [] },
  { name: "a line that begins with an HTML comment", text: `<!-- a note -->\n\n${RUN}`, blocks: 1, refusals: [1], notices: [] },
  { name: "an indented fence", text: `    ${F}iadd\n    run: 0123abc against 89abcde\n    ${F}\n`, blocks: 0, refusals: [1, 3], notices: [] },
  { name: "an opener with a word after iadd", text: `${F}iadd verdict\ntarget: 0123abc against main\nVerdict: cleared\n${F}\n`, blocks: 0, refusals: [], notices: [1] },
  { name: "a blank line inside a block", text: `${F}iadd\ntarget: 0123abc against main\n\nVerdict: cleared\n${F}\n`, blocks: 0, refusals: [3], notices: [] },
  { name: "a line that is no field", text: `${F}iadd\ntarget: 0123abc against main\nVerdict: cleared\nnote: read twice\n${F}\n`, blocks: 0, refusals: [4], notices: [] },
  { name: "a key twice", text: `${F}iadd\ntarget: 0123abc against main\ntarget: 0123abd against main\nVerdict: cleared\n${F}\n`, blocks: 0, refusals: [3], notices: [] },
  { name: "a block that lacks a key", text: `prose\n\n${F}iadd\ntarget: 0123abc against main\n${F}\n`, blocks: 0, refusals: [3], notices: [] },
  { name: "an empty block", text: `${F}iadd\n${F}\n`, blocks: 0, refusals: [1], notices: [] },
  { name: "a first line that opens no kind given", text: `${F}iadd\nseverity: P1\n${F}\n`, blocks: 0, refusals: [2], notices: [] },
  { name: "a value of another shape", text: `${F}iadd\ntarget: 0123abc\nVerdict: cleared\n${F}\n`, blocks: 0, refusals: [2], notices: [] },
  { name: "a key alone where its shape takes a value", text: `${F}iadd\nrun:\n${F}\n`, blocks: 0, refusals: [2], notices: [] },
  { name: "a run block that names the release of the plugin whose gate took it, as AgenticSeal 0.50.0 writes one", text: `${F}iadd\nrun: 0123abc against 89abcde\nplugin: 0.50.0\n${F}\n`, blocks: 1, refusals: [], notices: [] },
  { name: "a run block whose plugin line names no release: a v before it, a number that opens with 0, and a fourth number", text: `${F}iadd\nrun: 0123abc against 89abcde\nplugin: v0.50.0\n${F}\n\n${F}iadd\nrun: 0123abc against 89abcde\nplugin: 0.050.0\n${F}\n\n${F}iadd\nrun: 0123abc against 89abcde\nplugin: 0.50.0.1\n${F}\n`, blocks: 0, refusals: [3, 8, 13], notices: [] },
  { name: "a run block that names the files the run failed at the base, by the gate's own run and by hand, and the files past the length guide it read, as AgenticSeal 0.64.0's gate writes one (#1687)", text: `${F}aicd\nrun: c617cc6eb against 5db719b3c\non-base-by-hand: \`apps/desktop/test/theme-controls.test.ts\`\nplugin: 0.64.0\n${F}\n\n${F}aicd\nrun: 0123abc against 89abcde\ngrew: past 800: \`a/b.ts\` 942, \`c d.ts\` 823\non-base: \`a/x.test.ts\`, \`a/y.test.ts\`\non-base-by-hand: \`a/z.test.ts\`\nplugin: 0.64.0\n${F}\n`, blocks: 2, refusals: [], notices: [] },
  { name: "a run block whose on-base-by-hand line names a path out of backticks, and one whose grew line names no guide (#1687)", text: `${F}aicd\nrun: 0123abc against 89abcde\non-base-by-hand: a/z.test.ts\n${F}\n\n${F}aicd\nrun: 0123abc against 89abcde\ngrew: \`a/b.ts\` 942\n${F}\n`, blocks: 0, refusals: [3, 8], notices: [] },
  { name: "a run block whose on-base line joins two paths by a comma alone, one whose grew line names a count that opens with 0, and one whose grew line names a guide that opens with 0 (#1687)", text: `${F}aicd\nrun: 0123abc against 89abcde\non-base: \`a/x.test.ts\`,\`a/y.test.ts\`\n${F}\n\n${F}aicd\nrun: 0123abc against 89abcde\ngrew: past 800: \`a/b.ts\` 0942\n${F}\n\n${F}aicd\nrun: 0123abc against 89abcde\ngrew: past 0800: \`a/b.ts\` 942\n${F}\n`, blocks: 0, refusals: [3, 8, 13], notices: [] },
  { name: "a run block with two plugin lines", text: `${F}iadd\nrun: 0123abc against 89abcde\nplugin: 0.50.0\nplugin: 0.50.1\n${F}\n`, blocks: 0, refusals: [4], notices: [] },
  // A run of a check of the inspector module beyond the broad gate names the check (H3 of #768).
  { name: "a run block that names the check it ran, with a plugin line and without one", text: `${F}iadd\nrun: 0123abc against 89abcde\ncheck: lint\n${F}\n\n${F}iadd\nrun: 0123abc against 89abcde\nplugin: 0.50.0\ncheck: type-check 2\n${F}\n`, blocks: 2, refusals: [], notices: [] },
  { name: "a run block whose check line names no check: upper case, an underscore, two spaces, a trailing hyphen, and nothing", text: `${F}iadd\nrun: 0123abc against 89abcde\ncheck: Lint\n${F}\n\n${F}iadd\nrun: 0123abc against 89abcde\ncheck: lint_fast\n${F}\n\n${F}iadd\nrun: 0123abc against 89abcde\ncheck: lint  fast\n${F}\n\n${F}iadd\nrun: 0123abc against 89abcde\ncheck: lint-\n${F}\n\n${F}iadd\nrun: 0123abc against 89abcde\ncheck:\n${F}\n`, blocks: 0, refusals: [3, 8, 13, 18, 23], notices: [] },
  { name: "a run block with two check lines", text: `${F}iadd\nrun: 0123abc against 89abcde\ncheck: lint\ncheck: types\n${F}\n`, blocks: 0, refusals: [4], notices: [] },
  {
    name: "a run block and a verdict block with its original, each line ended by a carriage return and a line feed",
    text: [`${F}iadd`, "run: 0123abc against 89abcde", F, "", `${F}iadd`, "target: 0123abc against release/v1", "original: 89abcde", "Verdict: cleared", F, ""].join("\r\n"),
    blocks: 2,
    refusals: [],
    notices: [],
  },
  {
    name: "a withheld verdict and an undecided one",
    text: `${F}iadd\ntarget: 0123abc against main\nVerdict: withheld reason: the gate did not run\n${F}\n\n${F}iadd\ntarget: 0123abc against main\nVerdict: undecided question: may it push?\n${F}\n`,
    blocks: 2,
    refusals: [],
    notices: [],
  },
  {
    name: "a verdict block with the daemon's lines: two builders, the judge, its model and the rules",
    text: judged("built-by: the session, 00000000-0000-4000-8000-000000000001", "inspected-by: s-2", "model: claude-opus-5-5", "rules: owlery 0.0.2"),
    blocks: 1,
    refusals: [],
    notices: [],
  },
  { name: "a block that opens with one of the daemon's lines, which opens no kind", text: fenced("rules: owlery 0.0.2", "target: 0123abc against main", "model: owl large", "inspected-by: s-2", "built-by: s-1", "Verdict: cleared"), blocks: 0, refusals: [2], notices: [] },
  { name: "the daemon's lines in another order above the verdict, a builder that is an id alone, and a model of two words", text: fenced("target: 0123abc against main", "rules: owlery 0.0.2", "model: owl large", "inspected-by: s-2", "built-by: s-1", "Verdict: cleared"), blocks: 1, refusals: [], notices: [] },
  { name: "a second judge", text: judged("built-by: the session", "inspected-by: s-2", "inspected-by: s-3"), blocks: 0, refusals: [6], notices: [] },
  { name: "a second line of builders, of a model and of the rules", text: `${judged("built-by: s-1", "built-by: s-2")}\n${judged("model: owl", "model: owl")}\n${judged("rules: owlery 1", "rules: owlery 2")}`, blocks: 0, refusals: [5, 12, 19], notices: [] },
  { name: "builders joined by a comma alone", text: judged("built-by: the session,s-1"), blocks: 0, refusals: [4], notices: [] },
  { name: "two ids joined by a comma alone, as builders and as the judge: an id holds no comma", text: `${judged("built-by: s-1,s-2")}\n${judged("inspected-by: s-1,s-2")}`, blocks: 0, refusals: [4, 10], notices: [] },
  { name: "a builder of two words that is not the session", text: judged("built-by: a session"), blocks: 0, refusals: [4], notices: [] },
  { name: "a builder's id that holds a no-break space, and a line of builders that names none", text: `${judged("built-by: s\u00a01")}\n${judged("built-by:")}\n${judged("built-by: s-1, ")}`, blocks: 0, refusals: [4, 10, 16], notices: [] },
  { name: "a verdict block with the lines of the workflow and the inspector module that produced it", text: judged("built-by: s-1", "inspected-by: s-2", "model: owl", "rules: owlery 0.0.2", "workflow: owl-chain", "inspector: owl-chain"), blocks: 1, refusals: [], notices: [] },
  { name: "a second workflow line, and an inspector line that names no module", text: `${judged("workflow: owl-chain", "workflow: other")}\n${judged("inspector:")}`, blocks: 0, refusals: [5, 11], notices: [] },
  { name: "a judge named as the session, two judges on one line, and a judge with no id", text: `${judged("inspected-by: the session")}\n${judged("inspected-by: s-1, s-2")}\n${judged("inspected-by:")}`, blocks: 0, refusals: [4, 10, 16], notices: [] },
  { name: "a model with no name, and one that ends with a no-break space", text: `${judged("model:")}\n${judged("model: owl\u00a0")}`, blocks: 0, refusals: [4, 10], notices: [] },
  { name: "rules of another product, rules with no version, and a version of two words", text: `${judged("rules: agentic 0.0.2")}\n${judged("rules: owlery")}\n${judged("rules: owlery 0.0.2 beta")}`, blocks: 0, refusals: [4, 10, 16], notices: [] },
  { name: "a fence of tildes named iadd", text: `~~~iadd\nrun: 0123abc against 89abcde\n~~~\n`, blocks: 0, refusals: [], notices: [1] },
  { name: "the opener in capitals", text: `${F}IADD\nrun: 0123abc against 89abcde\n${F}\n`, blocks: 0, refusals: [], notices: [1] },
  { name: "the opener with a dotless i, which Python's case fold keeps and an upper case and back would turn into an i", text: `${F}\u0131add\nrun: 0123abc against 89abcde\n${F}\n`, blocks: 0, refusals: [], notices: [] },
  { name: "a block whose fence is seal, the earlier form, which is no block and no fence like one", text: `${F}seal\ntarget: 0123abc against main\nVerdict: sealed\n${F}\n`, blocks: 0, refusals: [], notices: [] },
  // The openers both readers take: `aicd`, the method's new name, beside `iadd` (S5, S6 of #1426).
  { name: "a verdict block opened by aicd", text: `# Inspection\n\n${F}aicd\ntarget: 0123abc against main\nVerdict: cleared\n${F}\n`, blocks: 1, refusals: [], notices: [] },
  { name: "a run block opened by aicd below a verdict block opened by iadd", text: `${VERDICT}\n${F}aicd\nrun: 0123abc against 89abcde\n${F}\n`, blocks: 2, refusals: [], notices: [] },
  { name: "a blank line inside a block opened by aicd", text: `${F}aicd\ntarget: 0123abc against main\n\nVerdict: cleared\n${F}\n`, blocks: 0, refusals: [3], notices: [] },
  { name: "an aicd fence that never closes", text: `${F}aicd\ntarget: 0123abc against main\nVerdict: cleared\n`, blocks: 0, refusals: [1], notices: [] },
  { name: "the aicd opener in capitals", text: `${F}AICD\nrun: 0123abc against 89abcde\n${F}\n`, blocks: 0, refusals: [], notices: [1] },
  { name: "an aicd opener with a word after it", text: `${F}aicd verdict\ntarget: 0123abc against main\nVerdict: cleared\n${F}\n`, blocks: 0, refusals: [], notices: [1] },
  { name: "a fence of tildes named aicd", text: `~~~aicd\nrun: 0123abc against 89abcde\n~~~\n`, blocks: 0, refusals: [], notices: [1] },
  { name: "an aicd fence in a list item", text: `- ${F}aicd\n  run: 0123abc against 89abcde\n  ${F}\n`, blocks: 0, refusals: [1, 3], notices: [] },
  { name: "the aicd opener with a dotless i, which Python's case fold keeps", text: `${F}a\u0131cd\nrun: 0123abc against 89abcde\n${F}\n`, blocks: 0, refusals: [], notices: [] },
  { name: "a fence in a list item", text: `- ${F}iadd\n  run: 0123abc against 89abcde\n  ${F}\n`, blocks: 0, refusals: [1, 3], notices: [] },
  { name: "a run block below a command fenced in a list item, which the reader reads", text: `- Ran:\n  ${F}\n  pnpm test\n  ${F}\n\n${RUN}`, blocks: 1, refusals: [2, 4], notices: [] },
  { name: "a fence after a list number of another script", text: `١. ${F}iadd\nrun: 0123abc against 89abcde\n${F}\n`, blocks: 0, refusals: [1, 3], notices: [] },
  { name: "a block below an HTML block", text: `<div>\n\n${RUN}`, blocks: 0, refusals: [3, 5], notices: [] },
  { name: "a comment line inside another fence", text: `${F}\n<!-- quoted -->\n${F}\n\n${RUN}`, blocks: 1, refusals: [], notices: [] },
  { name: "a block below a fence that never closes", text: `~~~\n\n${RUN}`, blocks: 1, refusals: [1], notices: [] },
  { name: "a reason that opens with a next-line character", text: `${F}iadd\ntarget: 0123abc against main\nVerdict: withheld reason: \u0085late\n${F}\n`, blocks: 0, refusals: [3], notices: [] },
  { name: "a line of a unit separator alone inside a block", text: `${F}iadd\ntarget: 0123abc against main\n\u001f\nVerdict: cleared\n${F}\n`, blocks: 0, refusals: [3], notices: [] },
  { name: "a closing fence followed by a no-break space", text: `${F}iadd\nrun: 0123abc against 89abcde\n${F} \n`, blocks: 0, refusals: [1, 3], notices: [] },
  { name: "a key with no space after its colon", text: `${F}iadd\ntarget: 0123abc against main\nVerdict:cleared\n${F}\n`, blocks: 0, refusals: [3], notices: [] },
  { name: "a fence of backticks whose info string holds a backtick", text: `${F}iadd \`verdict\`\ntarget: 0123abc against main\nVerdict: cleared\n${F}\n`, blocks: 0, refusals: [4], notices: [] },
  { name: "a block inside an HTML comment block", text: `<!--\n${RUN}-->\n`, blocks: 0, refusals: [1], notices: [] },
  // A fence run whose info string holds a backtick opens no fence, so the walk reads the line as a paragraph's and says where it is not sure of it.
  { name: "a fence run on the line after a comment left open", text: `prose <!-- open\n${F}a\`b\n`, blocks: 0, refusals: [2], notices: [] },
  { name: "a fence run on the line after a tag left open", text: `prose <span\n${F}a\`b\n`, blocks: 0, refusals: [2], notices: [] },
  { name: "a fence run after a comment left open and a blank line", text: `prose <!-- open\n\n${F}a\`b\n`, blocks: 0, refusals: [], notices: [] },
  { name: "a fence run after a comment left open and closed on the next line", text: `prose <!-- open\nclosed --> here\n${F}a\`b\n`, blocks: 0, refusals: [], notices: [] },
  { name: "a fence run after a tag left open and a comment's closer", text: `prose <span\nmore -->\n${F}a\`b\n`, blocks: 0, refusals: [3], notices: [] },
];

/** The six values a finding's `kind:` line takes, each as AgenticSeal 0.45.0's reader spells it. */
const FINDING_KINDS = ["promise not shown", "handover mismatch", "decision changed", "frame gap", "unforeseen defect", "acted-on record"];
/** What both readers say of a `kind:` line whose value is none of the six, and of a `recurs:` line of another shape: AgenticSeal 0.45.0's sentences. */
const KIND_SAYS = "a kind is one of `promise not shown`, `handover mismatch`, `decision changed`, `frame gap`, `unforeseen defect` or `acted-on record`, written exactly so";
const RECURS_SAYS = "it names the earlier finding whose unit this one stands in, so the reference is `round-<N>#<n>`";

/**
 * Each fixture of a round record's four kinds with what both readers return
 * of it, as `FIXTURES` gives it for the verdict kind and the run kind, and
 * where `why` is given, the sentence of each refusal.
 */
const ROUND_FIXTURES: { name: string; text: string; blocks: number; refusals: number[]; notices: number[]; why?: string[] }[] = [
  { name: "a round block that names a base", text: fenced("target: 0123abc against release/v0.0.2"), blocks: 1, refusals: [], notices: [] },
  { name: "a round block of a verifying round, with its original", text: fenced("target: 0123abc, fixes 89abcde..0123abc", "original: 89abcde"), blocks: 1, refusals: [], notices: [] },
  { name: "a target with neither a base nor a range", text: fenced("target: 0123abc"), blocks: 0, refusals: [2], notices: [] },
  { name: "a target whose base ends with a dot", text: fenced("target: 0123abc against main."), blocks: 0, refusals: [2], notices: [] },
  { name: "a target whose base is spelt in letters of another script", text: fenced("target: 0123abc against 기준"), blocks: 1, refusals: [], notices: [] },
  { name: "a target whose base ends with a combining mark, which is no letter", text: fenced("target: 0123abc against main\u0301"), blocks: 0, refusals: [2], notices: [] },
  { name: "a target whose range names one commit", text: fenced("target: 0123abc, fixes 89abcde"), blocks: 0, refusals: [2], notices: [] },
  {
    name: "a finding block with every key but a reopening",
    text: fenced("severity: must", "location: `src/a.ts:12`, `src/b.ts:3-9`, `docs/c.md`", "evidence: read `src/a.ts:12`", "regression: round-1#2"),
    blocks: 1,
    refusals: [],
    notices: [],
  },
  { name: "a finding block whose severity and evidence hold no word, and a regression that names a round alone", text: fenced("severity:", "location: `a.ts`", "evidence:", "regression: round-2"), blocks: 1, refusals: [], notices: [] },
  { name: "a finding block that reopens a finding", text: fenced("severity: should", "location: `a.ts:1`", "reopens: round-1#1"), blocks: 1, refusals: [], notices: [] },
  { name: "a reopening that names a round alone", text: fenced("severity: should", "location: `a.ts:1`", "reopens: round-1"), blocks: 0, refusals: [4], notices: [] },
  { name: "a regression beside a reopening", text: fenced("severity: must", "location: `a.ts:1`", "regression: round-1#1", "reopens: round-1#1"), blocks: 0, refusals: [5], notices: [] },
  { name: "a reopening beside a regression, the second of another shape", text: fenced("severity: must", "location: `a.ts:1`", "reopens: round-1#1", "regression: nothing"), blocks: 0, refusals: [5], notices: [] },
  { name: "a finding block with no location", text: fenced("severity: must", "evidence: read it"), blocks: 0, refusals: [1], notices: [] },
  { name: "a location with no backticks", text: fenced("severity: must", "location: src/a.ts:12"), blocks: 0, refusals: [3], notices: [] },
  { name: "a location that opens with a slash", text: fenced("severity: must", "location: `/src/a.ts`"), blocks: 0, refusals: [3], notices: [] },
  { name: "a location that holds a no-break space", text: fenced("severity: must", "location: `src/a\u00a0b.ts`"), blocks: 0, refusals: [3], notices: [] },
  { name: "two locations joined by a comma alone", text: fenced("severity: must", "location: `a.ts`,`b.ts`"), blocks: 0, refusals: [3], notices: [] },
  { name: "a round numbered from zero", text: fenced("severity: must", "location: `a.ts`", "regression: round-0#1"), blocks: 0, refusals: [4], notices: [] },
  {
    name: "a finding block with every key, a regression among them, and a recurrence beside it",
    text: fenced("severity: must", "kind: unforeseen defect", "location: `a.ts:1`", "evidence: read `a.ts:1`", "regression: round-1#2", "recurs: round-1#1"),
    blocks: 1,
    refusals: [],
    notices: [],
  },
  { name: "a finding block for each kind", text: FINDING_KINDS.map((each) => fenced("severity: should", `kind: ${each}`, "location: `a.ts`")).join("\n"), blocks: 6, refusals: [], notices: [] },
  { name: "a recurrence beside a reopening", text: fenced("severity: should", "location: `a.ts:1`", "reopens: round-1#1", "recurs: round-2#3"), blocks: 1, refusals: [], notices: [] },
  { name: "a kind of none of the six values", text: fenced("severity: must", "kind: defect", "location: `a.ts`"), blocks: 0, refusals: [3], notices: [], why: [`\`kind: defect\` does not read whole as \`kind: <value>\`: ${KIND_SAYS}`] },
  {
    name: "a kind spelt in capitals, and one with a space after it",
    text: `${fenced("severity: must", "kind: Frame gap", "location: `a.ts`")}\n${fenced("severity: must", "kind: frame gap ", "location: `a.ts`")}`,
    blocks: 0,
    refusals: [3, 9],
    notices: [],
    why: [`\`kind: Frame gap\` does not read whole as \`kind: <value>\`: ${KIND_SAYS}`, `\`kind: frame gap \` does not read whole as \`kind: <value>\`: ${KIND_SAYS}`],
  },
  { name: "a second kind", text: fenced("severity: must", "kind: frame gap", "kind: frame gap", "location: `a.ts`"), blocks: 0, refusals: [4], notices: [], why: ["a second `kind:` line: a finding block holds one"] },
  { name: "a second recurrence", text: fenced("severity: must", "location: `a.ts`", "recurs: round-1#1", "recurs: round-1#2"), blocks: 0, refusals: [5], notices: [], why: ["a second `recurs:` line: a finding block holds one"] },
  { name: "a recurrence that names a round alone", text: fenced("severity: must", "location: `a.ts`", "recurs: round-1"), blocks: 0, refusals: [4], notices: [], why: [`\`recurs: round-1\` does not read whole as \`recurs: <value>\`: ${RECURS_SAYS}`] },
  {
    name: "a line of a key a finding block does not take",
    text: fenced("severity: must", "location: `a.ts`", "confirms: round-1#1"),
    blocks: 0,
    refusals: [4],
    notices: [],
    why: ["`confirms: round-1#1` is no field of a finding block, which takes `severity:`, `kind:`, `location:`, `evidence:`, `regression:`, `reopens:` and `recurs:`, each written `<key>: <value>`"],
  },
  { name: "a close block that reads fixed, with its answer and a location", text: fenced("verdict: fixed 0123abc", "answer: The guard moved above the read.", "location: `src/c.ts`"), blocks: 1, refusals: [], notices: [] },
  { name: "a close block that reads rejected, and one deferred to an issue", text: `${fenced("verdict: rejected", "answer:")}\n${fenced("verdict: deferred #42")}`, blocks: 2, refusals: [], notices: [] },
  { name: "a deferral whose home is several words", text: fenced("verdict: deferred the frame, at its next fold"), blocks: 1, refusals: [], notices: [] },
  { name: "a deferral with no home", text: fenced("verdict: deferred"), blocks: 0, refusals: [2], notices: [] },
  { name: "a deferral whose home ends with a no-break space", text: fenced("verdict: deferred #42\u00a0"), blocks: 0, refusals: [2], notices: [] },
  { name: "a verdict that reads open", text: fenced("verdict: open"), blocks: 0, refusals: [2], notices: [] },
  { name: "a fixed verdict with no commit, and one whose commit is six digits", text: `${fenced("verdict: fixed")}\n${fenced("verdict: fixed 0123ab")}`, blocks: 0, refusals: [2, 6], notices: [] },
  { name: "a confirmation, and one of an earlier release that names none", text: `${fenced("confirms: round-1#2")}\n${fenced("confirms: none")}`, blocks: 2, refusals: [], notices: [] },
  { name: "a confirmation that names a round alone", text: fenced("confirms: round-1"), blocks: 0, refusals: [2], notices: [] },
  { name: "a verdict block of an inspection, which a round record holds no kind for", text: VERDICT, blocks: 0, refusals: [3], notices: [] },
];

const CONFIRMS_SAYS = "it is `round-<N>#<n>`, the finding of the last round record whose close the inspector confirmed";
const VERDICT_ORDER = "`target:`, `original:`, `confirms:`, `Verdict:`, `built-by:`, `inspected-by:`, `model:`, `rules:`, `workflow:` and `inspector:`";

/**
 * The verdict blocks that hold `confirms:` lines, each with what both readers return of it and the sentence of each
 * refusal: the lines in their place, and the ways a line stands out of it or names no finding.
 */
const CONFIRMS_FIXTURES: { name: string; text: string; blocks: number; refusals: number[]; why?: string[] }[] = [
  { name: "two confirmations between the target and the verdict", text: fenced("target: 0123abc against main", "confirms: round-1#1", "confirms: round-1#2", "Verdict: cleared"), blocks: 1, refusals: [] },
  { name: "a confirmation after the original, and the daemon's six lines after the verdict", text: fenced("target: 0123abc against main", "original: 89abcde", "confirms: round-2#3", "Verdict: cleared", "built-by: s-1", "inspected-by: s-2", "model: owl", "rules: owlery 0.0.2", "workflow: owl-chain", "inspector: owl-chain"), blocks: 1, refusals: [] },
  { name: "a confirmation beside a withheld verdict", text: fenced("target: 0123abc against main", "confirms: round-1#1", "Verdict: withheld reason: the gate did not run"), blocks: 1, refusals: [] },
  { name: "a block with no confirmation", text: judged(), blocks: 1, refusals: [] },
  {
    name: "a confirmation after the verdict",
    text: fenced("target: 0123abc against main", "Verdict: cleared", "confirms: round-1#1"),
    blocks: 0,
    refusals: [4],
    why: [`\`confirms: round-1#1\` stands after \`Verdict:\`: a verdict block holds ${VERDICT_ORDER}, in that order`],
  },
  {
    name: "a confirmation after one of the daemon's six lines",
    text: fenced("target: 0123abc against main", "built-by: s-1", "confirms: round-1#1", "Verdict: cleared"),
    blocks: 0,
    refusals: [4],
    why: [`\`confirms: round-1#1\` stands after \`built-by:\`: a verdict block holds ${VERDICT_ORDER}, in that order`],
  },
  {
    name: "the original after a confirmation",
    text: fenced("target: 0123abc against main", "confirms: round-1#1", "original: 89abcde", "Verdict: cleared"),
    blocks: 0,
    refusals: [4],
    why: [`\`original: 89abcde\` stands after \`confirms:\`: a verdict block holds ${VERDICT_ORDER}, in that order`],
  },
  {
    name: "a second confirmation of one finding",
    text: fenced("target: 0123abc against main", "confirms: round-1#1", "confirms: round-1#2", "confirms: round-1#1", "Verdict: cleared"),
    blocks: 0,
    refusals: [5],
    why: ["a second `confirms:` line naming `round-1#1`: a verdict block names each once"],
  },
  { name: "a confirmation that names a round alone", text: fenced("target: 0123abc against main", "confirms: round-1", "Verdict: cleared"), blocks: 0, refusals: [3], why: [`\`confirms: round-1\` does not read whole as \`confirms: <value>\`: ${CONFIRMS_SAYS}`] },
  { name: "a confirmation that reads none, which a round record's confirmation block takes and a verdict block does not", text: fenced("target: 0123abc against main", "confirms: none", "Verdict: cleared"), blocks: 0, refusals: [3], why: [`\`confirms: none\` does not read whole as \`confirms: <value>\`: ${CONFIRMS_SAYS}`] },
  { name: "a confirmation with no value", text: fenced("target: 0123abc against main", "confirms:", "Verdict: cleared"), blocks: 0, refusals: [3] },
];

/** What a reader returned, in the one shape both readers are compared in. */
interface Compared {
  blocks: { kind: string; line: number; end: number; fields: Record<string, { value: string; line: number; groups: Record<string, string | null> }[]> }[];
  refusals: [number, string][];
  notices: [number, string][];
}

/** The Python reader's answer for each text, for the kinds its module holds under that name. `-B` keeps Python from writing its bytecode into `pr-check/`. */
function pythonRead(texts: string[], kinds: "INSPECTION + fields.GATE" | "ROUND_RECORD" | "STEPS"): Compared[] {
  const script = [
    "import json, sys",
    "sys.path.insert(0, sys.argv[1])",
    "import fields",
    "out = []",
    "for text in json.loads(sys.stdin.buffer.read().decode('utf-8')):",
    `    got = fields.read(text, fields.${kinds})`,
    "    out.append({",
    "        'blocks': [{'kind': b.kind.name, 'line': b.line, 'end': b.end, 'fields': {k: [{'value': f.value, 'line': f.line, 'groups': f.match.groupdict()} for f in fields.lines(b, k)] for k in b.fields}} for b in got.blocks],",
    "        'refusals': [list(r) for r in got.refusals],",
    "        'notices': [list(n) for n in got.notices],",
    "    })",
    "json.dump(out, sys.stdout)",
  ].join("\n");
  const run = spawnSync("python3", ["-B", "-c", script, PR_CHECK_LIB], {
    input: JSON.stringify(texts),
    encoding: "utf8",
    env: { PATH: process.env.PATH ?? "/usr/bin:/bin" },
  });
  if (run.error) throw run.error;
  if (run.status !== 0) throw new Error(`python3 exited ${run.status}: ${run.stderr}`);
  return JSON.parse(run.stdout) as Compared[];
}

/** This module's answer in the shape the Python reader's is compared in: each key's lines, in the file's order. */
function compared(got: BlocksRead): Compared {
  return {
    blocks: got.blocks.map((block) => ({
      kind: block.kind.name,
      line: block.line,
      end: block.end,
      fields: Object.fromEntries(
        [...block.fields].map(([key, held]) => [key, held.map((each) => ({ value: each.value, line: each.line, groups: Object.fromEntries(Object.entries(each.groups).map(([name, value]) => [name, value ?? null])) }))]),
      ),
    })),
    refusals: got.refusals.map(({ line, why }) => [line, why]),
    notices: got.notices.map(({ line, why }) => [line, why]),
  };
}

describe("the reader of an iadd block", () => {
  it("returns the blocks, the refusals and the notices the pull request check's reader returns, for every fixture", () => {
    const python = pythonRead(
      FIXTURES.map((fixture) => fixture.text),
      "INSPECTION + fields.GATE",
    );
    for (const [index, fixture] of FIXTURES.entries()) {
      const own = compared(read(fixture.text, [VERDICT_BLOCK, RUN_BLOCK]));
      expect(own, fixture.name).toEqual(python[index]);
      expect({ blocks: own.blocks.length, refusals: own.refusals.map(([line]) => line), notices: own.notices.map(([line]) => line) }, fixture.name).toEqual({
        blocks: fixture.blocks,
        refusals: fixture.refusals,
        notices: fixture.notices,
      });
    }
  });

  it("refuses a fence line the walk cannot place with a sentence that says that line opens no block, and reads the block below a list item's fence, as the pull request check's reader does (round 4 of #147)", () => {
    const text = FIXTURES.find(({ name }) => name.startsWith("a run block below a command fenced"))?.text ?? "";
    const own = read(text, [VERDICT_BLOCK, RUN_BLOCK]);
    const sentence = "the walk cannot place this fence line: a line above it opens an HTML block, or a fence stands in a list item, a block quote or an indent, so it opens no `aicd` block; write each fence at the start of its line";
    expect([own.blocks.map(({ line }) => line), own.refusals.map(({ line, why }) => [line, why])]).toEqual([[6], [[2, sentence], [4, sentence]]]);
  });

  it("reads a verdict block's confirms lines in their place, each finding once, and refuses a line out of its place, a finding named twice and a value that names no finding, as the pull request check's reader does", () => {
    const python = pythonRead(
      CONFIRMS_FIXTURES.map((fixture) => fixture.text),
      "INSPECTION + fields.GATE",
    );
    for (const [index, fixture] of CONFIRMS_FIXTURES.entries()) {
      const own = compared(read(fixture.text, [VERDICT_BLOCK, RUN_BLOCK]));
      expect(own, fixture.name).toEqual(python[index]);
      expect({ blocks: own.blocks.length, refusals: own.refusals.map(([line]) => line) }, fixture.name).toEqual({ blocks: fixture.blocks, refusals: fixture.refusals });
      if (fixture.why !== undefined) expect(own.refusals.map(([, why]) => why), fixture.name).toEqual(fixture.why);
    }
    const [two] = read(CONFIRMS_FIXTURES[0]?.text ?? "", [VERDICT_BLOCK]).blocks;
    expect(two?.fields.get("confirms:")?.map((each) => [each.line, each.groups.round, each.groups.finding])).toEqual([
      [3, "1", "1"],
      [4, "1", "2"],
    ]);
  });

  it("returns, for the four kinds of a round record, the blocks, the refusals and the notices the pull request check's reader returns, for every fixture", () => {
    const python = pythonRead(
      ROUND_FIXTURES.map((fixture) => fixture.text),
      "ROUND_RECORD",
    );
    for (const [index, fixture] of ROUND_FIXTURES.entries()) {
      const own = compared(read(fixture.text, ROUND_RECORD));
      expect(own, fixture.name).toEqual(python[index]);
      expect({ blocks: own.blocks.length, refusals: own.refusals.map(([line]) => line), notices: own.notices.map(([line]) => line) }, fixture.name).toEqual({
        blocks: fixture.blocks,
        refusals: fixture.refusals,
        notices: fixture.notices,
      });
      if (fixture.why !== undefined) expect(own.refusals.map(([, why]) => why), fixture.name).toEqual(fixture.why);
    }
  });

  it("returns, for a step left for the person, what the pull request check's reader returns, for every fixture", () => {
    const step = (...lines: string[]): string => fenced("step: 5", "does: File it.", "how: In the tracker.", "grounds: No run opens an issue.", ...lines);
    const texts: [string, number][] = [
      [step("by: inspector", "state: left"), 1],
      [step("state: taken"), 1],
      [step("by: inspector", "state: done"), 0],
      [step("by: inspector", "state: left", "state: taken"), 0],
      [step("by: a", "by: b", "state: left"), 0],
      [step("by: inspector"), 0],
      [step("by: \u00a0inspector", "state: left"), 0],
      [step("state: left").replace("step: 5", "step: 05"), 0],
      [fenced("step: 5", "does: File it.", "state: left"), 0],
      [fenced("decision: 1 local", "decided: Short.", "grounds: The issue.", "state: decided"), 0],
    ];
    const own = texts.map(([text]) => compared(read(text, [STEP_BLOCK])));
    expect(own).toEqual(pythonRead(texts.map(([text]) => text), "STEPS"));
    expect(own.map(({ blocks }) => blocks.length)).toEqual(texts.map(([, blocks]) => blocks));
  });

  it("reads the run block of a gate record whose second run passed below the sentence that names the earlier run and, inside it, what earlier runs left, as the pull request check's reader does, and below that sentence as an older build wrote it, with nothing of what earlier runs left (A9, A12)", () => {
    const earlier = earlierRunSays({ commit: "0123abc", ended: "exit code 3", load: 9.04, cores: 4, beside: 1, left: "1 process left by earlier runs was running, using 1.0 cores (pid 802)" });
    expect(earlier).toBe("An earlier run on 0123abc ended with exit code 3 while the machine was over its load (load average 9.0 on 4 cores, 1 other heavy command); 1 process left by earlier runs was running, using 1.0 cores (pid 802). The run below ran alone.");
    expect(earlierRunSays({ commit: "0123abc", ended: "the signal SIGKILL", load: null, cores: null, beside: 2, left: "no process left by an earlier run was running" })).toBe(
      "An earlier run on 0123abc ended with the signal SIGKILL while the machine was over its load (no load average read, 2 other heavy commands); no process left by an earlier run was running. The run below ran alone.",
    );
    const older = "An earlier run on 0123abc ended with exit code 3 while the machine was over its load (load average 9.0 on 4 cores, 1 other heavy command). The run below ran alone.";
    const olderText = gateText(null, "1-work", { head: "0123abc", base: "89abcde" }, older);
    expect(olderText).toBe(`# Broad gate: 1-work\n\n${older}\n\n${RAN_IN_WORKTREE}\n\n${RUN.replace(`${F}iadd`, `${F}aicd`)}`);
    expect(compared(read(olderText, [VERDICT_BLOCK, RUN_BLOCK]))).toMatchObject({ blocks: [expect.anything()], refusals: [] });
    expect([
      endedWith({ exitCode: 3, signal: null, error: null }, false),
      endedWith({ exitCode: null, signal: "SIGKILL", error: null }, false),
      endedWith({ exitCode: 0, signal: null, error: null }, false),
      endedWith({ exitCode: null, signal: null, error: "spawn ENOENT" }, false),
      endedWith({ exitCode: 3, signal: null, error: null }, true),
    ]).toEqual(["exit code 3", "the signal SIGKILL", null, null, null]);
    const text = gateText(null, "1-work", { head: "0123abc", base: "89abcde" }, earlier);
    expect(text).toBe(`# Broad gate: 1-work\n\n${earlier}\n\n${RAN_IN_WORKTREE}\n\n${RUN.replace(`${F}iadd`, `${F}aicd`)}`);
    const [python] = pythonRead([text], "INSPECTION + fields.GATE");
    const own = compared(read(text, [VERDICT_BLOCK, RUN_BLOCK]));
    expect(own).toEqual(python);
    expect(own.blocks).toHaveLength(1);
    expect(own.refusals).toEqual([]);
  });
});
