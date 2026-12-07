// layer: process
// The daemon's reader and writer of an `iadd` block. The pull request check
// reads the same blocks in Python (`pr-check/lib/fields.py`), so the first
// case hands one set of fixtures to both readers and compares what they
// return, and the second does the same for the four kinds of a round record.
// The other cases read the count this module adds and what `assemble` builds.
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { earlierRunSays, endedWith } from "../src/daemon/chain/says";
import { gateText } from "../src/daemon/inspection-records";
import { ASK_BLOCK, CLOSING_BLOCK, CONVERGENCE_BLOCK, DECISION_BLOCK, FOLD_BLOCK, ISSUE_BLOCK, LEAVES_BLOCK, QUESTION_BLOCK, ROUND_RECORD, ROUTE_ANSWER_BLOCK, ROUTE_BLOCK, RULING_BLOCK, RUN_BLOCK, STEP_BLOCK, VERDICT_BLOCK, assemble, field, isSessionId, read, type BlocksRead } from "../src/daemon/record-blocks";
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
  { name: "a fence in a list item", text: `- ${F}iadd\n  run: 0123abc against 89abcde\n  ${F}\n`, blocks: 0, refusals: [1, 3], notices: [] },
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
function pythonRead(texts: string[], kinds: "INSPECTION + fields.GATE" | "ROUND_RECORD"): Compared[] {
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
  // The case starts Python, which takes seconds while the rest of the suite runs beside it.
  it("returns the blocks, the refusals and the notices the pull request check's reader returns, for every fixture", { timeout: 30_000 }, () => {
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

  it("reads a verdict block's confirms lines in their place, each finding once, and refuses a line out of its place, a finding named twice and a value that names no finding, as the pull request check's reader does", { timeout: 30_000 }, () => {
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

  it("returns, for the four kinds of a round record, the blocks, the refusals and the notices the pull request check's reader returns, for every fixture", { timeout: 30_000 }, () => {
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

  it("reads the run block of a gate record whose second run passed below the sentence that names the earlier run, as the pull request check's reader does", { timeout: 30_000 }, () => {
    const earlier = earlierRunSays({ commit: "0123abc", ended: "exit code 3", load: 9.04, cores: 4, beside: 1 });
    expect(earlier).toBe("An earlier run on 0123abc ended with exit code 3 while the machine was over its load (load average 9.0 on 4 cores, 1 other heavy command). The run below ran alone.");
    expect(earlierRunSays({ commit: "0123abc", ended: "the signal SIGKILL", load: null, cores: null, beside: 2 })).toBe(
      "An earlier run on 0123abc ended with the signal SIGKILL while the machine was over its load (no load average read, 2 other heavy commands). The run below ran alone.",
    );
    expect([
      endedWith({ exitCode: 3, signal: null, error: null }, false),
      endedWith({ exitCode: null, signal: "SIGKILL", error: null }, false),
      endedWith({ exitCode: 0, signal: null, error: null }, false),
      endedWith({ exitCode: null, signal: null, error: "spawn ENOENT" }, false),
      endedWith({ exitCode: 3, signal: null, error: null }, true),
    ]).toEqual(["exit code 3", "the signal SIGKILL", null, null, null]);
    const text = gateText(null, "1-work", { head: "0123abc", base: "89abcde" }, earlier);
    expect(text).toBe(`# Broad gate: 1-work\n\n${earlier}\n\n${RUN}`);
    const [python] = pythonRead([text], "INSPECTION + fields.GATE");
    const own = compared(read(text, [VERDICT_BLOCK, RUN_BLOCK]));
    expect(own).toEqual(python);
    expect(own.blocks).toHaveLength(1);
    expect(own.refusals).toEqual([]);
  });

  it("returns a verdict's commit and base, and a run's two commits, as named parts of the value", () => {
    const got = read(`${VERDICT}\n${RUN}`, [VERDICT_BLOCK, RUN_BLOCK]);
    expect(got.blocks.map((block) => block.kind.name)).toEqual(["verdict", "run"]);
    expect(got.blocks.map((block) => field(block, block.kind.opener)?.groups)).toEqual([
      { commit: "0123abc", base: "main" },
      { commit: "0123abc", base: "89abcde" },
    ]);
  });

  it("tells a session's id that a verdict block and a commit's trailer can name: one word that holds no comma, and not the name of a session a person drove", () => {
    for (const id of ["s-1", "fake-12", "0199e5c2-7b1d-7a7e-9c7f-3d2b1a0c9e8f", "the-session"]) expect(isSessionId(id), id).toBe(true);
    for (const none of ["", "the session", "s-1, s-2", "s-1,s-2", "s 1", " s-1", "s-1 ", "s-1\n", "s-1\ns-2", "s\t1"]) expect(isSessionId(none), JSON.stringify(none)).toBe(false);
    // The shape is the one the block's `inspected-by:` line takes.
    expect(read(["```iadd", `target: ${"a".repeat(40)} against main`, "Verdict: cleared", "inspected-by: s-1,s-2", "```", ""].join("\n"), [VERDICT_BLOCK]).refusals).toHaveLength(1);
  });

  it("reads a block only for the kinds it is given", () => {
    const got = read(RUN, [VERDICT_BLOCK]);
    expect(got.blocks).toEqual([]);
    expect(got.refusals.map(({ line }) => line)).toEqual([2]);
  });

  it("returns every line of a key a block may hold any number of, in the file's order, and refuses a second line of any other key", () => {
    const question = [
      `${F}iadd`,
      "question: 2",
      "asks: May the run push the branch to `origin`?",
      "grounds: No document of the repository grants it.",
      "option: `yes` The branch is pushed.",
      "option: `no` The work item stays on this machine.",
      "option: `later`",
      "default: `yes`",
      "state: open",
      F,
      "",
    ];
    const got = read(question.join("\n"), [DECISION_BLOCK, QUESTION_BLOCK]);
    expect(got.refusals).toEqual([]);
    expect(got.blocks[0]?.fields.get("option:")?.map((field) => [field.line, field.groups.label, field.groups.implies])).toEqual([
      [5, "yes", "The branch is pushed."],
      [6, "no", "The work item stays on this machine."],
      [7, "later", undefined],
    ]);

    const twice = read([...question.slice(0, 8), "default: `no`", ...question.slice(8)].join("\n"), [DECISION_BLOCK, QUESTION_BLOCK]);
    expect(twice.blocks).toEqual([]);
    expect(twice.refusals).toEqual([{ line: 9, why: "a second `default:` line: a question block holds one", block: 1 }]);
  });

  it("reads a routing's route block as left to the orchestrator alone, or with the four lines of a judgment, and refuses another route, a day, a read and a who it does not take, and some of the four lines without the rest", () => {
    const block = (...lines: string[]): string => [`${F}iadd`, ...lines, F, ""].join("\n");
    const refusal = (text: string): string => read(text, [ROUTE_BLOCK]).refusals.map(({ line, why }) => `${String(line)}: ${why}`).join("; ");
    const COMMIT = "0123456789abcdef0123456789abcdef01234567";
    const four = (read = COMMIT): string[] => ["judged: 2026-11-29", `read: ${read}`, "by: orchestrator", "grounds: One heading's words change."];
    const alone = read(block("route: left to the orchestrator"), [ROUTE_BLOCK]);
    expect(alone.refusals).toEqual([]);
    expect(alone.blocks.map((each) => [each.kind.name, [...each.fields.keys()]])).toEqual([["route", ["route:"]]]);
    const judged = read(block("route: left to the orchestrator", ...four()), [ROUTE_BLOCK]);
    expect(judged.refusals).toEqual([]);
    expect(judged.blocks.map((each) => [field(each, "judged:")?.value, field(each, "read:")?.groups.commit, field(each, "by:")?.value, field(each, "grounds:")?.value])).toEqual([["2026-11-29", COMMIT, "orchestrator", "One heading's words change."]]);
    expect(read(block("route: left to the orchestrator", ...four("nothing built")), [ROUTE_BLOCK]).blocks.map((each) => [field(each, "read:")?.value, field(each, "read:")?.groups.commit])).toEqual([["nothing built", undefined]]);

    expect(refusal(block("route: whole"))).toBe("2: `route: whole` does not read whole as `route: <value>`: it reads `left to the orchestrator`");
    expect(refusal(block("route: left to the orchestrator", "judged: 29 November", ...four().slice(1)))).toBe("3: `judged: 29 November` does not read whole as `judged: <value>`: it is the day of the judgment, written `YYYY-MM-DD`");
    expect(refusal(block("route: left to the orchestrator", ...four("0123abc")))).toBe("4: `read: 0123abc` does not read whole as `read: <value>`: it is the commit whose diff the judgment read, whole, as 40 hex digits, or `nothing built`");
    expect(refusal(block("route: left to the orchestrator", ...four().slice(0, 2), "by: proofer", ...four().slice(3)))).toBe("5: `by: proofer` does not read whole as `by: <value>`: it reads `orchestrator`");
    expect(refusal(block("route: left to the orchestrator", "judged: 2026-11-29", "by: orchestrator"))).toBe("1: the route block holds `judged:` and `by:` and not `read:` or `grounds:`: a judgment writes the four lines together, and a route not judged yet holds none of them");
    expect(refusal(block("route: left to the orchestrator", "grounds: Small."))).toBe("1: the route block holds `grounds:` and not `judged:`, `read:` or `by:`: a judgment writes the four lines together, and a route not judged yet holds none of them");
  });

  it("reads a step left for the person as its id, what it does, how and why, at most one who, and `left` or `taken`, and refuses another state, a key twice and a step that names nothing it does", () => {
    const block = (...lines: string[]): string => [`${F}iadd`, ...lines, F, ""].join("\n");
    const refusal = (text: string): string => read(text, [STEP_BLOCK]).refusals.map(({ line, why }) => `${String(line)}: ${why}`).join("; ");
    const STEP = ["step: 4", "does: Look at the work.", "how: Open `site/index.html` in a browser and read the hero.", "grounds: The person's eye decides that the page is done.", "by: orchestrator", "state: left"];
    const got = read(`${block(...STEP)}\n${block(...STEP.slice(0, 4), "state: taken")}`, [STEP_BLOCK]);
    expect(got.refusals).toEqual([]);
    expect(got.blocks.map((each) => [each.kind.name, field(each, "step:")?.groups.id, field(each, "does:")?.value, field(each, "how:")?.value, field(each, "grounds:")?.value, field(each, "by:")?.value, field(each, "state:")?.value])).toEqual([
      ["step", "4", "Look at the work.", "Open `site/index.html` in a browser and read the hero.", "The person's eye decides that the page is done.", "orchestrator", "left"],
      ["step", "4", "Look at the work.", "Open `site/index.html` in a browser and read the hero.", "The person's eye decides that the page is done.", undefined, "taken"],
    ]);
    expect(refusal(block(...STEP.slice(0, 5), "state: done"))).toBe("7: `state: done` does not read whole as `state: <value>`: a step's state is `left` or `taken`");
    expect(refusal(block(...STEP.slice(0, 2), "does: Look again.", ...STEP.slice(2)))).toBe("4: a second `does:` line: a step block holds one");
    expect(refusal(block(STEP[0] ?? "", ...STEP.slice(2)))).toBe("1: the step block holds no `does:` line, and it holds one");
  });

  describe("the kinds a stage's answer holds", () => {
    const block = (...lines: string[]): string => [`${F}iadd`, ...lines, F, ""].join("\n");
    const refusal = (text: string, kinds: Parameters<typeof read>[1]): string => read(text, kinds).refusals.map(({ line, why }) => `${String(line)}: ${why}`).join("; ");

    it("reads the judgment of a route as a route's name, its grounds and at most one look, any name and a look under any name, and refuses a judgment with no grounds, another key, a second line of either key and a second look", () => {
      const got = read(`${block("route: inspection", "grounds: One heading's words change.")}\n${block("route: review", "grounds: Only the rounds.", "look: Read the hero.")}`, [ROUTE_ANSWER_BLOCK]);
      expect(got.refusals).toEqual([]);
      expect(got.blocks.map((each) => [each.kind.name, field(each, "route:")?.value, field(each, "grounds:")?.value, field(each, "look:")?.value])).toEqual([["route", "inspection", "One heading's words change.", undefined], ["route", "review", "Only the rounds.", "Read the hero."]]);
      expect(refusal(block("route: whole"), [ROUTE_ANSWER_BLOCK])).toBe("1: the route block holds no `grounds:` line, and it holds one");
      expect(refusal(block("route: whole", "grounds: Large.", "read: nothing built"), [ROUTE_ANSWER_BLOCK])).toBe("4: `read: nothing built` is no field of a route block, which takes `route:`, `grounds:` and `look:`, each written `<key>: <value>`");
      expect(refusal(block("route: whole", "route: inspection", "grounds: Both."), [ROUTE_ANSWER_BLOCK])).toBe("3: a second `route:` line: a route block holds one");
      expect(refusal(block("route: direct", "grounds: Taste.", "look: Read the hero.", "look: And the footer."), [ROUTE_ANSWER_BLOCK])).toBe("5: a second `look:` line: a route block holds one");
    });

    it("reads a stage's question: what it asks and its grounds, any number of options each with a label and what it implies, and at most one default that names an option", () => {
      const got = read(block("asks: May the pass push the branch to `origin`?", "grounds: No document grants it.", "option: `yes` The branch is pushed.", "option: `no`", "default: `no`"), [ASK_BLOCK]);
      expect(got.refusals).toEqual([]);
      expect(got.blocks.map((each) => [each.kind.name, field(each, "asks:")?.value, field(each, "grounds:")?.value, field(each, "default:")?.groups.label])).toEqual([["question", "May the pass push the branch to `origin`?", "No document grants it.", "no"]]);
      expect(got.blocks[0]?.fields.get("option:")?.map((option) => [option.groups.label, option.groups.implies])).toEqual([["yes", "The branch is pushed."], ["no", undefined]]);
      expect(read(block("asks: May it?", "grounds: None."), [ASK_BLOCK]).blocks).toHaveLength(1);
    });

    it("refuses a question with no grounds, with a field of a record's question, with two options of one label and with a default that names no option", () => {
      expect(refusal(block("asks: May it?"), [ASK_BLOCK])).toBe("1: the question block holds no `grounds:` line, and it holds one");
      expect(refusal(block("asks: May it?", "grounds: None.", "state: open"), [ASK_BLOCK])).toBe("4: `state: open` is no field of a question block, which takes `asks:`, `grounds:`, `option:` and `default:`, each written `<key>: <value>`");
      expect(refusal(block("asks: May it?", "grounds: None.", "option: `a` One.", "option: `a` Two."), [ASK_BLOCK])).toBe("1: two `option:` lines hold the label `a`: a question block holds each label once");
      expect(refusal(block("asks: May it?", "grounds: None.", "option: `a` One.", "default: `b`"), [ASK_BLOCK])).toBe("1: `default:` names `b`, and no `option:` line of the block holds that label");
      // A record's question opens with its id, so an answer's reader takes it for none of its own.
      expect(read(block("question: 1", "asks: May it?", "grounds: None.", "state: open"), [ASK_BLOCK]).blocks).toEqual([]);
    });

    it("reads the judgment of convergence as yes or no with its grounds, and refuses another word, a judgment with no grounds and a second line of either key", () => {
      const got = read(`${block("converging: yes", "grounds: Each round found less.")}\n${block("converging: no", "grounds: Round 3 reopened a fix.")}`, [CONVERGENCE_BLOCK]);
      expect(got.refusals).toEqual([]);
      expect(got.blocks.map((each) => [each.kind.name, field(each, "converging:")?.groups.converging, field(each, "grounds:")?.value])).toEqual([["judgment", "yes", "Each round found less."], ["judgment", "no", "Round 3 reopened a fix."]]);
      expect(refusal(block("converging: Yes", "grounds: It is."), [CONVERGENCE_BLOCK])).toBe("2: `converging: Yes` does not read whole as `converging: <value>`: it is `yes` or `no`");
      expect(refusal(block("converging: yes"), [CONVERGENCE_BLOCK])).toBe("1: the judgment block holds no `grounds:` line, and it holds one");
      expect(refusal(block("converging: yes", "converging: no", "grounds: Both."), [CONVERGENCE_BLOCK])).toBe("3: a second `converging:` line: a judgment block holds one");
    });

    it("reads the orchestrator's fold before a fix pass as yes with the findings it folds or no, with its grounds, and refuses another word, findings under no, no findings under yes, a finding that is no number and a fold with no grounds (#55, scenario 6)", () => {
      const got = read(`${block("fold: yes", "findings: 2, 3", "grounds: Finding 2 needs a record the frame does not hold.")}\n${block("fold: no", "grounds: Each finding is a fix in the code.")}`, [FOLD_BLOCK]);
      expect(got.refusals).toEqual([]);
      expect(got.blocks.map((each) => [each.kind.name, field(each, "fold:")?.groups.fold, field(each, "findings:")?.value, field(each, "grounds:")?.value])).toEqual([
        ["fold", "yes", "2, 3", "Finding 2 needs a record the frame does not hold."],
        ["fold", "no", undefined, "Each finding is a fix in the code."],
      ]);
      expect(refusal(block("fold: maybe", "grounds: It is."), [FOLD_BLOCK])).toBe("2: `fold: maybe` does not read whole as `fold: <value>`: it is `yes` or `no`");
      expect(refusal(block("fold: no", "findings: 1", "grounds: It is."), [FOLD_BLOCK])).toBe("1: the fold block answers `no` and names findings: a fold of no finding names none");
      expect(refusal(block("fold: yes", "grounds: It is."), [FOLD_BLOCK])).toBe("1: the fold block answers `yes` and names no finding: a fold names the findings it folds into the frame");
      expect(refusal(block("fold: yes", "findings: 2 and 3", "grounds: It is."), [FOLD_BLOCK])).toBe(
        "3: `findings: 2 and 3` does not read whole as `findings: <value>`: it names each finding by its number, a whole number from 1 with no leading zero and at most 15 digits, joined by `, `",
      );
      expect(refusal(block("fold: no"), [FOLD_BLOCK])).toBe("1: the fold block holds no `grounds:` line, and it holds one");
    });

    it("reads a `defer` ruling as the question's number and its `grounds:` line alone, and refuses one that holds a line of any other kind of ruling (#538 H3)", () => {
      const got = read(block("rules: 1 defer", "grounds: Neither the frame nor a policy settles it."), [RULING_BLOCK]);
      expect([got.refusals, got.blocks.map((each) => [field(each, "rules:")?.groups.ruling, field(each, "grounds:")?.value])]).toEqual([[], [["defer", "Neither the frame nor a policy settles it."]]]);
      for (const stray of ["decided: Go.", "does: Publish.", "how: `make`", "heavy: Costly."]) {
        expect(refusal(block("rules: 1 defer", stray, "grounds: The frame."), [RULING_BLOCK]), stray).toBe(`1: the ruling block carries the question to the person and holds a \`${stray.split(":")[0]}:\` line: a \`defer\` holds its \`grounds:\` line alone`);
      }
    });

    it("reads a ruling as the question's number and one of its words: `default`, `scope`, `answered` and `chosen` with what was decided, `step` with what the step does and how, any of those with at most one `heavy:` line but a step; and refuses a decision that says nothing, a step that says no command, a step that decides, a decision that holds a step's lines, a weight on a step, a second weight, and another word, the park of an earlier bundle among them (#55, scenario 8)", () => {
      const text = ["default", "scope", "answered", "chosen"].map((word, index) => block(`rules: ${String(index + 1)} ${word}`, "decided: It stays.", ...(word === "chosen" ? ["heavy: A record format."] : []), "grounds: The frame.")).join("\n");
      const step = block("rules: 5 step", "does: Publish the page.", "how: `pnpm run deploy` after the merge.", "grounds: A publication leaves the machine.");
      const got = read(`${text}\n${step}`, [RULING_BLOCK]);
      expect(got.refusals).toEqual([]);
      expect(got.blocks.map((each) => [field(each, "rules:")?.groups.question, field(each, "rules:")?.groups.ruling, field(each, "decided:")?.value, field(each, "heavy:")?.value, field(each, "does:")?.value, field(each, "how:")?.value])).toEqual([
        ["1", "default", "It stays.", undefined, undefined, undefined],
        ["2", "scope", "It stays.", undefined, undefined, undefined],
        ["3", "answered", "It stays.", undefined, undefined, undefined],
        ["4", "chosen", "It stays.", "A record format.", undefined, undefined],
        ["5", "step", undefined, undefined, "Publish the page.", "`pnpm run deploy` after the merge."],
      ]);
      expect(refusal(block("rules: 1 answered", "grounds: The frame."), [RULING_BLOCK])).toBe("1: the ruling block holds no `decided:` line, and every ruling but `step` says what was decided");
      expect(refusal(block("rules: 1 step", "does: Publish.", "grounds: It leaves."), [RULING_BLOCK])).toBe("1: the ruling block leaves a step and holds no `how:` line: a step says what it does and how the person takes it");
      expect(refusal(block("rules: 1 step", "does: Publish.", "how: `make`", "decided: Go.", "grounds: It leaves."), [RULING_BLOCK])).toBe("1: the ruling block leaves a step and holds a `decided:` line: a step is left for the person, who decides it");
      expect(refusal(block("rules: 1 default", "decided: Go.", "how: `make`", "grounds: The frame."), [RULING_BLOCK])).toBe("1: the ruling block holds a `how:` line and leaves no step: only a step says what it does and how");
      expect(refusal(block("rules: 1 step", "does: Publish.", "how: `make`", "heavy: Costly.", "grounds: It leaves."), [RULING_BLOCK])).toBe("1: the ruling block leaves a step and holds a `heavy:` line: a step holds the merge until the person takes it, and weighs nothing more");
      expect(refusal(block("rules: 1 chosen", "decided: Go.", "heavy: One.", "heavy: Two.", "grounds: The frame."), [RULING_BLOCK])).toBe("5: a second `heavy:` line: a ruling block holds one");
      expect(refusal(block("rules: 1 route", "decided: Go.", "grounds: The frame."), [RULING_BLOCK])).toBe(
        "2: `rules: 1 route` does not read whole as `rules: <value>`: it is `<question> <ruling>`: the question's number, a whole number from 1 with no leading zero and at most 15 digits, and one of `default`, `scope`, `answered`, `chosen`, `step` and `defer`",
      );
      expect(refusal(block("rules: 0 chosen", "decided: Go.", "grounds: A credential."), [RULING_BLOCK])).toContain("2: `rules: 0 chosen` does not read whole");
      expect(refusal(block("rules: 1 park", "grounds: A credential."), [RULING_BLOCK])).toContain("2: `rules: 1 park` does not read whole as `rules: <value>`");
    });

    it("reads an action that leaves the machine as what it is, how the person takes it and why, and refuses one with no command, a second line of a key, and another key (#55, scenario 10)", () => {
      const got = read(`${block("leaves: Publish the page.", "how: `pnpm run deploy` after the merge.", "grounds: A publication leaves the machine.")}\n${block("leaves: Write the release notes on GitHub.", "how: Paste `changelog.md` into the release.", "grounds: A write to an outside service.")}`, [LEAVES_BLOCK]);
      expect(got.refusals).toEqual([]);
      expect(got.blocks.map((each) => [each.kind.name, field(each, "leaves:")?.value, field(each, "how:")?.value, field(each, "grounds:")?.value])).toEqual([
        ["leaves", "Publish the page.", "`pnpm run deploy` after the merge.", "A publication leaves the machine."],
        ["leaves", "Write the release notes on GitHub.", "Paste `changelog.md` into the release.", "A write to an outside service."],
      ]);
      expect(refusal(block("leaves: Publish.", "grounds: It leaves."), [LEAVES_BLOCK])).toBe("1: the leaves block holds no `how:` line, and it holds one");
      expect(refusal(block("leaves: Publish.", "how: `make`", "how: `make again`", "grounds: It leaves."), [LEAVES_BLOCK])).toBe("4: a second `how:` line: a leaves block holds one");
      expect(refusal(block("leaves: Publish.", "how: `make`", "grounds: It leaves.", "state: left"), [LEAVES_BLOCK])).toBe("5: `state: left` is no field of a leaves block, which takes `leaves:`, `how:` and `grounds:`, each written `<key>: <value>`");
    });

    it("reads a pass's close as the finding's number and the lines of a close block, with the close kind's keys, shapes and counts, and refuses another number, a second number, a second verdict, a missing verdict and another key (#869 H1)", () => {
      const got = read(`${block("closes: 2", `verdict: fixed ${"a".repeat(40)}`, "answer: The greeting ends with a full stop.", "location: `docs/greeting.md`, `src/greet.ts:4`")}\n${block("closes: 10", "verdict: deferred #7")}`, [CLOSING_BLOCK]);
      expect(got.refusals).toEqual([]);
      expect(got.blocks.map((each) => [each.kind.name, field(each, "closes:")?.groups.finding, field(each, "verdict:")?.value, field(each, "answer:")?.value, field(each, "location:")?.value])).toEqual([
        ["closing", "2", `fixed ${"a".repeat(40)}`, "The greeting ends with a full stop.", "`docs/greeting.md`, `src/greet.ts:4`"],
        ["closing", "10", "deferred #7", undefined, undefined],
      ]);
      for (const number of ["0", "02", "two", "2 3", "#2"]) expect(refusal(block(`closes: ${number}`, "verdict: rejected"), [CLOSING_BLOCK]), number).toContain(`2: \`closes: ${number}\` does not read whole as \`closes: <value>\``);
      expect(refusal(block("closes: 2", "closes: 3", "verdict: rejected"), [CLOSING_BLOCK])).toBe("3: a second `closes:` line: a closing block holds one");
      expect(refusal(block("closes: 2", "verdict: rejected", "verdict: fixed abcdef0"), [CLOSING_BLOCK])).toBe("4: a second `verdict:` line: a closing block holds one");
      expect(refusal(block("closes: 2", "verdict: shelved"), [CLOSING_BLOCK])).toBe("3: `verdict: shelved` does not read whole as `verdict: <value>`: a verdict is `fixed <commit>`, `rejected` or `deferred <home>`");
      expect(refusal(block("closes: 2", "answer: Fixed."), [CLOSING_BLOCK])).toBe("1: the closing block holds no `verdict:` line, and it holds one");
      expect(refusal(block("closes: 2", "verdict: rejected", "location: feature.txt"), [CLOSING_BLOCK])).toContain("4: `location: feature.txt` does not read whole");
      expect(refusal(block("closes: 2", "verdict: rejected", "grounds: It holds."), [CLOSING_BLOCK])).toBe("4: `grounds: It holds.` is no field of a closing block, which takes `closes:`, `verdict:`, `answer:` and `location:`, each written `<key>: <value>`");
    });
  });

  describe("the kind the record of a picked issue holds", () => {
    const block = (...lines: string[]): string => [`${F}iadd`, ...lines, F, ""].join("\n");
    const refusal = (text: string): string => read(text, [ISSUE_BLOCK]).refusals.map(({ line, why }) => `${String(line)}: ${why}`).join("; ");
    const WHOLE = ["issue: 7", "url: https://github.com/owner/project/issues/7", "title: Start from an issue", "state: closed", "picked: 2026-11-29T10:00:00Z"];

    it("reads the issue's number, address, title, state and time of the pick, and refuses another state, a time not written as GitHub writes one, an address that is not https and a block with no title", () => {
      const got = read(block(...WHOLE), [ISSUE_BLOCK]);
      expect(got.refusals).toEqual([]);
      expect(got.blocks.map((each) => [each.kind.name, field(each, "issue:")?.groups.number, field(each, "state:")?.value])).toEqual([["issue", "7", "closed"]]);
      expect(refusal(block(...WHOLE.slice(0, 3), "state: merged", WHOLE[4] ?? ""))).toBe("5: `state: merged` does not read whole as `state: <value>`: it is `open` or `closed`");
      expect(refusal(block(...WHOLE.slice(0, 4), "picked: 2026-11-29 10:00"))).toBe("6: `picked: 2026-11-29 10:00` does not read whole as `picked: <value>`: it is the time the issue was picked, written as `2026-11-29T10:00:00Z`");
      expect(refusal(block(WHOLE[0] ?? "", "url: http://github.com/owner/project/issues/7", ...WHOLE.slice(2)))).toBe("3: `url: http://github.com/owner/project/issues/7` does not read whole as `url: <value>`: it is the issue's address, `https://` and no white space after it");
      expect(refusal(block(...WHOLE.slice(0, 2), ...WHOLE.slice(3)))).toBe("1: the issue block holds no `title:` line, and it holds one");
    });
  });

  it("says of a refusal which block it refused, by the line of the block's opener, and of a refusal outside every block that it refused none", () => {
    const got = read(`<!-- a note -->\n\n${F}iadd\nrun: 0123abc\n${F}\n`, [RUN_BLOCK]);
    expect(got.refusals.map(({ line, block }) => [line, block])).toEqual([
      [1, null],
      [4, 3],
    ]);
  });
});

describe("the writer of an iadd block", () => {
  it("builds the text the reader reads back as one block of those pairs", () => {
    const text = assemble(
      [
        ["target:", "0123abc against main"],
        ["Verdict:", "cleared"],
      ],
      [VERDICT_BLOCK],
    );
    expect(text).toBe(VERDICT);
  });

  it("throws the reader's refusal for pairs the reader would refuse", () => {
    expect(() => assemble([["target:", "0123abc against main"]], [VERDICT_BLOCK])).toThrow("the verdict block holds no `Verdict:` line, and it holds one");
    expect(() => assemble([["run:", "0123abc"]], [RUN_BLOCK])).toThrow("does not read whole as `run: <value>`");
    expect(() => assemble([], [RUN_BLOCK])).toThrow("an empty `iadd` block");
  });

  it("throws for a value that holds a line break, which the reader would read as another line of the block", () => {
    expect(() =>
      assemble(
        [
          ["decision:", "1 route"],
          ["decided:", "It goes through the chain.\ngrounds: none given"],
          ["state:", "decided"],
        ],
        [DECISION_BLOCK],
      ),
    ).toThrow("a value holds a line break");
  });
});
