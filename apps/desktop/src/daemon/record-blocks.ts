// The daemon's reader and writer of the `aicd` blocks a work item's records
// hold their fields in. The pull request check reads the same blocks in
// Python, on GitHub, where the daemon does not run: this module follows the
// grammar of `pr-check/lib/fields.py`, and `test/record-blocks.test.ts` hands
// one set of fixtures to both readers and compares what they return. A change
// to the grammar is a change to both, with a fixture for it in that case. The
// module reads a text's lines, and which of them stand inside a fence or a
// comment, through `markdown-walk.ts`.
//
// A block is a fenced code block outside every other fence, whose opener is
// the line of three backticks and `iadd`, or of three backticks and `aicd`
// (the method's new name, AICD), and nothing else. The two openers are read
// alike and this module writes `aicd`. Each line inside it
// is `<key> <value>`, the key spelt with its colon, or the key alone where its
// shape takes nothing. The first line's key names the block's kind among the
// kinds the caller gives.
//
// A key a block may hold any number of is in both readers: the verdict
// block's `confirms:` lines. This module's `option:` and `recommends:` lines
// are the same count, which the Python reader holds for no kind it shares.
// A key of any number the verdict kind holds stands in its place in the kind's
// order and names each value once, as `pr-check/lib/fields.py` reads it; the
// other keys of any number of this module have neither rule. This module adds
// one thing the Python reader has not: a kind's own check, a rule that spans
// two keys of the kind, run after the block's lines parse. The six kinds the
// two share use none: the inspector's verdict, a check's run, and the four
// kinds of a round record.
//
// It imports the walk's module alone and reads no file, so a test and the
// daemon read alike.

import { COMMENT_OPENER, FENCE_RUN, NOT_SPACE, SPACE, SPACES, containerOf, gfmLines, leftStripped, stripped, walk } from "./markdown-walk";

/** The one line that opens a block. */
export const OPENER = "```aicd";
const FENCE = "```";
/** The lines that open a block, each spelt as its own literal and none taken from `OPENER`, the one this module writes, so a change of the opener it writes changes no opener it reads (`pr-check/lib/fields.py#OPENERS`). */
const OPENERS_READ: readonly string[] = ["```iadd", "```aicd"];
/** The info strings of those openers, as the words of a fence like a block. */
const INFOS_READ: readonly string[] = ["iadd", "aicd"];

// ---------------------------------------------------------------------------
// The kinds.

/** How many lines of a key a block holds. */
export type Count = "one" | "at most one" | "any number";

/** One key of a kind: the shape its value matches whole, how many a block holds, and what a refusal of its value says. */
export interface Spec {
  shape: RegExp;
  many: Count;
  says: string;
  /** Whether the key stands in its place in the kind's order, and, where a block holds any number of it, names each value once: a line of it after a later key, a key after a line of it that the order puts before, and a repeated value, are each refused. */
  placed: boolean;
}

/** A block's kind: its name, its keys in order, the first of which opens it, and its own check. */
export interface Kind {
  name: string;
  keys: ReadonlyMap<string, Spec>;
  /** The key a block of this kind opens with. */
  opener: string;
  /** The pairs of keys a block holds one of at most, as the Python reader's `one_of` holds them. The second of a pair is refused at its line. */
  oneOf: readonly (readonly [string, string])[];
  /** A rule that spans two keys of the kind: the refusal's sentence, or null where the block holds it. It runs after every line parsed. */
  check: ((block: Block) => string | null) | null;
}

/** One line of a block: the value after its key, its 1-based line, and the named parts of the value's shape. */
export interface Field {
  value: string;
  line: number;
  groups: Record<string, string | undefined>;
}

/** One block whose every line parsed: `line` is its opener's and `end` its closer's, each 1-based. */
export interface Block {
  kind: Kind;
  line: number;
  end: number;
  /** Each key's lines in the file's order. A key of count one, or of at most one, holds one. */
  fields: Map<string, Field[]>;
}

/** A refusal at its 1-based line. `block` is the opener's line of the block it refused, or null for a refusal outside every block. */
export interface Refusal {
  line: number;
  why: string;
  block: number | null;
}

/** A notice at its 1-based line: something named as not read, on which nothing is decided. */
export interface Notice {
  line: number;
  why: string;
}

export interface BlocksRead {
  blocks: Block[];
  refusals: Refusal[];
  notices: Notice[];
}

function spec(shape: string, many: Count, says: string, placed = false): Spec {
  return { shape: new RegExp(`^(?:${shape})$`, "su"), many, says, placed };
}

const declared: Kind[] = [];
/** Every kind this module declares, in its order, for a reader that asks whether a block's first line opens any of them. */
export const KINDS: readonly Kind[] = declared;

function kind(name: string, keys: [string, Spec][], check: Kind["check"] = null, oneOf: Kind["oneOf"] = []): Kind {
  const its: Kind = { name, keys: new Map(keys), opener: keys[0]?.[0] ?? "", oneOf, check };
  declared.push(its);
  return its;
}

/** The first line of a key in a block, or undefined where the block holds none. */
export function field(block: Block, key: string): Field | undefined {
  return block.fields.get(key)?.[0];
}

const COMMIT = "[0-9a-f]{7,40}";
/** Text that opens with a character that is no white space. */
const TEXT = `${NOT_SPACE}.*`;
/** A block's id. At most 15 digits, so that it is a whole number JavaScript holds exactly. */
const ID = "[1-9][0-9]{0,14}";
const ID_SAYS = "a whole number from 1 with no leading zero and at most 15 digits";
/** An option's label: between two backticks, holding no backtick. */
const LABEL = "`(?<label>[^`]+)`";

const TEXT_SAYS = "it is text after the key, opening with a character that is no white space";

/** A character Python's `\\w` takes: a letter or a number of any script, or the underscore. JavaScript's own `\\w` takes those of ASCII alone. */
const WORD = "[\\p{L}\\p{N}_]";
/** One place a finding or a close names: a path between two backticks, with a line or a span of lines after a colon where it names one. */
const PLACE = `\`[^\`${SPACE}:/#][^\`${SPACE}:#]*(?::[0-9]+(?:-[0-9]+)?)?\``;
const PLACES = `${PLACE}(?:, ${PLACE})*`;
const PLACES_SAYS = "a location is one or more of `path`, `path:line` or `path:first-last`, each backticked, joined by `, `";
const ORIGINAL_SPEC = spec(`(?<commit>${COMMIT})`, "at most one", "it names the migration config's baseline commit, as 7 to 40 hex digits");

/** The base a round block's `target:` line takes after `against`: letters, numbers, `_`, `.`, `/` and `-`, ending in a letter, a number or `_`. */
const BASE = `[\\p{L}\\p{N}_./-]*${WORD}`;

/** Whether a name is a base the round block's `target:` line takes. Git allows a branch's name it does not: one with a `+`, an `@`, a `#`, a `,` or a `!`, and one that ends in `-`. */
export const ROUND_BASE = new RegExp(`^(?:${BASE})$`, "su");

/** A round's one block, as `pr-check/lib/fields.py#ROUND_BLOCK` spells it. */
export const ROUND_BLOCK = kind("round", [
  [
    "target:",
    spec(`(?<commit>${COMMIT})(?: against ${BASE}|, fixes ${COMMIT}\\.\\.${COMMIT})`, "one", "it names the reviewed commit as `<sha> against <base>`, or `<sha>, fixes <a>..<b>` for a verifying round"),
  ],
  ["original:", ORIGINAL_SPEC],
]);

/** The six values of a finding's `kind:` line, as `pr-check/lib/fields.py#FINDING_KINDS` spells them: which of a round's reads found the finding. None holds a character a pattern reads, so each value is its own pattern. */
const FINDING_KINDS = ["promise not shown", "handover mismatch", "decision changed", "frame gap", "unforeseen defect", "acted-on record"] as const;

/** One value of a finding's `kind:` line. */
export type FindingKind = (typeof FINDING_KINDS)[number];

/**
 * A finding's block, as `pr-check/lib/fields.py#FINDING_BLOCK` spells it. Its
 * `kind:` and `recurs:` may each be left out, since a record written before
 * those lines holds neither, and `recurs:` may stand beside either reference
 * of the pair: it closes nothing.
 */
export const FINDING_BLOCK = kind(
  "finding",
  [
    ["severity:", spec(".*", "one", "a severity is words after the key")],
    ["kind:", spec(FINDING_KINDS.join("|"), "at most one", `a kind is one of ${listed([...FINDING_KINDS], "or")}, written exactly so`)],
    ["location:", spec(PLACES, "one", PLACES_SAYS)],
    ["evidence:", spec(".*", "at most one", "evidence is words after the key")],
    ["regression:", spec("round-(?<round>[1-9][0-9]*)(?:#(?<finding>[1-9][0-9]*))?", "at most one", "a reference is `round-<N>#<n>` or `round-<N>`")],
    ["reopens:", spec("round-(?<round>[1-9][0-9]*)#(?<finding>[1-9][0-9]*)", "at most one", "a reopened close is a finding's, so the reference is `round-<N>#<n>`")],
    ["recurs:", spec("round-(?<round>[1-9][0-9]*)#(?<finding>[1-9][0-9]*)", "at most one", "it names the earlier finding whose unit this one stands in, so the reference is `round-<N>#<n>`")],
  ],
  null,
  [["regression:", "reopens:"]],
);

/** A finding's close block, as `pr-check/lib/fields.py#CLOSE_BLOCK` spells it. A finding with none is open. */
export const CLOSE_BLOCK = kind("close", [
  ["verdict:", spec(`rejected|fixed (?<commit>${COMMIT})|deferred (?<home>${NOT_SPACE}(?:.*${NOT_SPACE})?)`, "one", "a verdict is `fixed <commit>`, `rejected` or `deferred <home>`")],
  ["answer:", spec(".*", "at most one", "an answer is prose after the key")],
  ["location:", spec(PLACES, "at most one", PLACES_SAYS)],
]);

/** A confirmation's block, as `pr-check/lib/fields.py#CONFIRMATION_BLOCK` spells it. `none` reads for a record of an earlier release's template. */
export const CONFIRMATION_BLOCK = kind("confirmation", [["confirms:", spec("none|round-(?<round>[1-9][0-9]*)#(?<finding>[1-9][0-9]*)", "one", "it is `round-<N>#<n>`, the earlier finding it confirms")]]);

/** The kinds a round record holds, as `pr-check/lib/fields.py#ROUND_RECORD` lists them. */
export const ROUND_RECORD: readonly Kind[] = [ROUND_BLOCK, FINDING_BLOCK, CLOSE_BLOCK, CONFIRMATION_BLOCK];

/** A session's id as a verdict block names it: one word that holds no comma. */
const SESSION = `[^${SPACE},]+`;
/** Whether a text is a session's id as a verdict block names one. The daemon writes no other into a commit's trailer. */
export function isSessionId(text: string): boolean {
  return new RegExp(`^${SESSION}$`, "u").test(text);
}
/** The name a verdict block gives a building session that a person drove, whose id the daemon does not keep. */
export const THE_SESSION = "the session";
/** What joins the names of a verdict block's `built-by:` line. */
export const BUILDERS_JOIN = ", ";
const BUILDER = `(?:${THE_SESSION}|${SESSION})`;

/**
 * The inspector's verdict, as `pr-check/lib/fields.py#VERDICT_BLOCK` spells it.
 * Its `confirms:` lines name each finding of the last round record whose close
 * the inspector read in place of a verifying round, each once, between the
 * `original:` line and the `Verdict:` line. The six keys after `Verdict:` are the lines the daemon writes into the
 * inspector's block: who built the work, who inspected it, the inspecting
 * model, the version of the rules, the workflow and the inspector module that
 * produced the inspection. A block written before the daemon wrote them holds
 * none.
 */
export const VERDICT_BLOCK = kind("verdict", [
  ["target:", spec(`(?<commit>${COMMIT}) against (?<base>${NOT_SPACE}+)`, "one", "it names the audited commit as `<sha> against <base>`, each one word")],
  ["original:", ORIGINAL_SPEC],
  [
    "confirms:",
    spec("round-(?<round>[1-9][0-9]*)#(?<finding>[1-9][0-9]*)", "any number", "it is `round-<N>#<n>`, the finding of the last round record whose close the inspector confirmed", true),
  ],
  [
    "Verdict:",
    spec(
      `cleared|withheld reason: ${NOT_SPACE}.*|undecided question: ${NOT_SPACE}.*`,
      "one",
      "the verdict reads `Verdict: cleared`, `Verdict: withheld reason: <reason>` or `Verdict: undecided question: <question>`, written exactly so",
    ),
  ],
  ["built-by:", spec(`${BUILDER}(?:${BUILDERS_JOIN}${BUILDER})*`, "at most one", `it names each session that built the work, \`${THE_SESSION}\` or a session's id that holds no white space and no comma, joined by \`, \``)],
  ["inspected-by:", spec(SESSION, "at most one", "it is the inspecting session's id, one word that holds no comma")],
  ["model:", spec(`${NOT_SPACE}(?:.*${NOT_SPACE})?`, "at most one", "it is the inspecting model's name, which opens and ends with a character that is no white space")],
  ["rules:", spec(`owlery ${NOT_SPACE}+`, "at most one", "it reads `owlery <version>`, the version one word")],
  ["workflow:", spec(`${NOT_SPACE}+`, "at most one", "it names the workflow that produced the inspection, one word")],
  ["inspector:", spec(`${NOT_SPACE}+`, "at most one", "it names the inspector module that produced the inspection, one word")],
]);

/** The names of a verdict block's `built-by:` line, in its order, and none for a block that holds no such line. */
export function builders(block: Block): string[] {
  const said = field(block, "built-by:");
  return said === undefined ? [] : said.value.split(BUILDERS_JOIN);
}

/** A release's version as a run block's `plugin:` line names AgenticSeal's: three whole numbers joined by `.`, none opening with a 0 but 0 itself. */
const RELEASE_NUMBER = "(?:0|[1-9][0-9]*)";
const RELEASE = `${RELEASE_NUMBER}\\.${RELEASE_NUMBER}\\.${RELEASE_NUMBER}`;

/** The grammar of the name of a check an inspector module names, matched whole: lower-case letters and digits in parts joined by single spaces or single hyphens (`workflow.ts#checksForm`). */
export const CHECK_NAME = "[a-z0-9]+(?:[ -][a-z0-9]+)*";

/** A path in backticks with its line count, and a path in backticks alone, as a run block's `grew:` and `on-base:` lines join them. */
const GREW_ENTRY = "`[^`\\r\\n]+` [1-9][0-9]*";
const FILE_ENTRY = "`[^`\\r\\n]+`";
const FILES_SAY = "it is one or more paths joined by `, `, each in backticks and spelt from the repository's top with `/`";

/** A recorded run of a check of the work item's inspector module, as `pr-check/lib/fields.py#RUN_BLOCK` spells it: its tree against its base; at most one each of the `grew:`, `on-base:` and `on-base-by-hand:` lines that AgenticSeal 0.64.0's gate writes, read here for their shape alone (#1687), where a block holding an `on-base:` or `on-base-by-hand:` line records a run that failed only in the test files they name, which fail at the base too, and one with neither a run that passed (`inspection-records.ts#Run`); at most one `plugin:` line that AgenticSeal 0.50.0's gate writes; and at most one `check:` line, which names the check where it is not the broad gate. A block with no `check:` line is a run of the broad gate. */
export const RUN_BLOCK = kind("run", [
  ["run:", spec(`(?<commit>${COMMIT}) against (?<base>${COMMIT})`, "one", "a run is `<tree> against <base commit>`, each a commit's SHA")],
  ["grew:", spec(`past (?<guide>[1-9][0-9]*): ${GREW_ENTRY}(?:, ${GREW_ENTRY})*`, "at most one", "it is `past <guide>: ` then one or more entries joined by `, `, each a path in backticks, a space and its line count, the guide and each count a whole number in digits")],
  ["on-base:", spec(`${FILE_ENTRY}(?:, ${FILE_ENTRY})*`, "at most one", FILES_SAY)],
  ["on-base-by-hand:", spec(`${FILE_ENTRY}(?:, ${FILE_ENTRY})*`, "at most one", FILES_SAY)],
  ["plugin:", spec(`(?<version>${RELEASE})`, "at most one", "it is a release's version, three whole numbers in digits joined by `.`, each `0` or a run of digits that does not open with `0`, such as `1.2.3`: no `v`, no suffix")],
  ["check:", spec(`(?<name>${CHECK_NAME})`, "at most one", "it names the check of the inspector module that ran, lower-case letters and digits in parts joined by single spaces or single hyphens")],
]);

/** A decision made for a work item without asking the person, with at most one `heavy:` line, why the decision is costly to undo, the person's `reversal:` in every state but `decided`, and in the state `returned` alone an `answer:`, why the fix pass that got the reversal did not carry it out. */
export const DECISION_BLOCK = kind(
  "decision",
  [
    [
      "decision:",
      spec(
        `(?<id>${ID}) (?<kind>route|default|scope|answered|chosen|fold|local)`,
        "one",
        `it is \`<id> <kind>\`: the id ${ID_SAYS}, the kind one of \`route\`, \`default\`, \`scope\`, \`answered\`, \`chosen\`, \`fold\` and \`local\``,
      ),
    ],
    ["decided:", spec(TEXT, "one", TEXT_SAYS)],
    ["grounds:", spec(TEXT, "one", TEXT_SAYS)],
    ["heavy:", spec(TEXT, "at most one", TEXT_SAYS)],
    ["by:", spec(TEXT, "at most one", TEXT_SAYS)],
    [
      "state:",
      spec(
        `decided|reversed|returned|applied (?<commit>${COMMIT})|carried (?<home>${NOT_SPACE}(?:.*${NOT_SPACE})?)`,
        "one",
        "a decision's state is `decided`, `reversed`, `applied <commit>` with 7 to 40 hex digits, `returned`, or `carried <home>`",
      ),
    ],
    ["reversal:", spec(TEXT, "at most one", TEXT_SAYS)],
    ["answer:", spec(TEXT, "at most one", TEXT_SAYS)],
  ],
  (block) => {
    const state = /^[a-z]*/.exec(field(block, "state:")?.value ?? "")?.[0] ?? "";
    const reversal = field(block, "reversal:");
    const answer = field(block, "answer:");
    if (state === "decided" && reversal !== undefined) return "the decision block holds a `reversal:` line and its state is `decided`: a decision that stands as made holds none";
    if (state !== "decided" && reversal === undefined) return `the decision block's state is \`${state}\` and it holds no \`reversal:\` line: a decision that is not \`decided\` holds the person's message`;
    if (state === "returned" && answer === undefined) return "the decision block's state is `returned` and it holds no `answer:` line: a `returned` decision holds why its reversal was not carried out";
    if (state !== "returned" && answer !== undefined) return `the decision block holds an \`answer:\` line and its state is \`${state}\`: only a \`returned\` decision holds one`;
    return null;
  },
);

const OPTION_SPEC = spec(`${LABEL}(?: (?<implies>${TEXT}))?`, "any number", "an option is its label between two backticks, holding no backtick, then optionally a space and what the option implies");
const DEFAULT_SPEC = spec(LABEL, "at most one", "a default is an option's label between two backticks");

/** What is wrong with a block's `option:` and `default:` lines, or null: each label stands once, and the default names one of them. */
function brokenOptions(block: Block): string | null {
  const labels = (block.fields.get("option:") ?? []).map((option) => option.groups.label ?? "");
  const twice = labels.find((label, at) => labels.indexOf(label) !== at);
  if (twice !== undefined) return `two \`option:\` lines hold the label \`${twice}\`: a ${block.kind.name} block holds each label once`;
  const fallback = field(block, "default:")?.groups.label;
  if (fallback !== undefined && !labels.includes(fallback)) return `\`default:\` names \`${fallback}\`, and no \`option:\` line of the block holds that label`;
  return null;
}

/**
 * A question of a work item's record: one asked in the batch at the outset,
 * which holds `asked: batch`, or one the work item is parked with, which
 * holds no `asked:` line. A question of the batch whose answer rewrites the
 * work item's route holds `sets: route`, and offers each route as an
 * `option:`; one whose answer sets the model a stage runs on holds
 * `sets: model <stage>`, and offers each model as an `option:`. The stage is
 * any lower-case name here, and the reader of a record
 * (`decision-record-text.ts#readDecisionRecord`) refuses one that is no stage.
 */
export const QUESTION_BLOCK = kind(
  "question",
  [
    ["question:", spec(`(?<id>${ID})`, "one", `it is the id, ${ID_SAYS}`)],
    ["asks:", spec(TEXT, "one", TEXT_SAYS)],
    ["grounds:", spec(TEXT, "one", TEXT_SAYS)],
    ["by:", spec(TEXT, "at most one", TEXT_SAYS)],
    ["asked:", spec("batch", "at most one", "it reads `batch`, for a question asked in the batch at the outset")],
    ["sets:", spec("route|model (?<stage>[a-z][a-z-]*)", "at most one", "it reads `route`, for a question whose answer rewrites the work item's route, or `model <stage>`, for one whose answer sets the model a stage runs on")],
    ["option:", OPTION_SPEC],
    ["default:", DEFAULT_SPEC],
    ["state:", spec("open|answered", "one", "a question's state is `open` or `answered`")],
    ["answer:", spec(TEXT, "at most one", TEXT_SAYS)],
  ],
  (block) => {
    const state = field(block, "state:")?.value;
    const answer = field(block, "answer:");
    if (state === "answered" && answer === undefined) return "the question block's state is `answered` and it holds no `answer:` line";
    if (state !== "answered" && answer !== undefined) return "the question block holds an `answer:` line and its state is `open`: an open question holds none";
    if (block.fields.has("sets:") && !block.fields.has("asked:")) return "the question block holds a `sets:` line and no `asked: batch`: only a question of the batch rewrites the work item's route or a stage's model";
    if (block.fields.has("sets:") && !block.fields.has("option:")) return "the question block holds a `sets:` line and no `option:` line: a question that rewrites the route or a stage's model offers each answer as an option";
    return brokenOptions(block);
  },
);

/**
 * A question a stage's answer asked, as the record of decisions holds it
 * until it has its ruling and after: who asked, `at:` which stage,
 * a build by its phase, and a round or a fix pass by its round, which is 0
 * for a pass that ran before any round. It holds no state: its ruling is the
 * decision, the step or the answered question whose grounds name it
 * (`chain/stage-rulings.ts`).
 * No check reads it, so the pull request check spells none of it.
 */
export const STAGE_QUESTION_BLOCK = kind(
  "stage question",
  [
    ["ask:", spec(`(?<id>${ID})`, "one", `it is the id, ${ID_SAYS}`)],
    ["asks:", spec(TEXT, "one", TEXT_SAYS)],
    ["grounds:", spec(TEXT, "one", TEXT_SAYS)],
    ["by:", spec("crafter|proofer", "one", "it names the role that asked, `crafter` or `proofer`")],
    ["at:", spec(`(?:build|round) ${ID}|fix-pass (?:0|${ID})`, "one", "it names the stage that asked, `build <phase>`, `round <N>` or `fix-pass <N>`, each number whole with no leading zero, and 0 under `fix-pass` alone")],
    ["option:", OPTION_SPEC],
    ["default:", DEFAULT_SPEC],
  ],
  brokenOptions,
);

/** The block of a record whose batch held no question for the person: `batch: none`, and why. No check reads it, so the pull request check spells none of it. */
export const BATCH_BLOCK = kind("batch", [
  ["batch:", spec("none", "one", "it reads `none`: the batch held no question for the person")],
  ["grounds:", spec(TEXT, "one", TEXT_SAYS)],
]);

/** The block a batch of the person's line comments, or of comments handed from the pull request, opens with (`comment-batch.ts`): the batch's number, the day it was sent, the branch's head when it was written, whole, and who sent it. No check reads it, so the pull request check spells none of it. */
export const COMMENT_BATCH_BLOCK = kind("comment batch", [
  ["batch:", spec(`(?<batch>${ID})`, "one", `it is the batch's number, ${ID_SAYS}`)],
  ["sent:", spec("[0-9]{4}-[0-9]{2}-[0-9]{2}", "one", "it is the day the batch was sent, as `YYYY-MM-DD`")],
  ["head:", spec("(?<commit>[0-9a-f]{40})", "one", "it is the branch's head when the batch was written, as 40 hex digits")],
  ["by:", spec("the person", "one", "it reads `the person`")],
]);

/** The block a failure record opens with (`gate-failure-record.ts`): the record's number, the check that failed alone by its name as the inspector module spells it, the commit its run ran on, whole, and the code its command exited with. It holds nothing the command printed. No check reads it, so the pull request check spells none of it. */
export const FAILURE_BLOCK = kind("failure", [
  ["failure:", spec(`(?<failure>${ID})`, "one", `it is the record's number, ${ID_SAYS}`)],
  ["check:", spec(`(?<name>${CHECK_NAME})`, "one", "it names the check of the inspector module that failed, lower-case letters and digits in parts joined by single spaces or single hyphens")],
  ["head:", spec("(?<commit>[0-9a-f]{40})", "one", "it is the commit the run ran on, as 40 hex digits")],
  ["exit:", spec(`(?<code>${ID})`, "one", `it is the code the command exited with, ${ID_SAYS}`)],
]);

/**
 * The close block of a failure record, which a crafter's pass writes: `fixed
 * <commit>` with one `case:` line or more, each the name of a failing case
 * in the spelling of what the failed run printed, each named once, or
 * `rejected` with the crafter's `answer:` and no `case:` line. A `fixed`
 * close may say what the pass did on an `answer:` line. No check reads it,
 * so the pull request check spells none of it.
 */
export const FAILURE_CLOSE_BLOCK = kind(
  "close",
  [
    ["verdict:", spec(`rejected|fixed (?<commit>${COMMIT})`, "one", "a failure's verdict is `fixed <commit>` or `rejected`")],
    ["case:", spec(TEXT, "any number", "a case is the name of a failing case as the failed run printed it, opening with a character that is no white space", true)],
    ["answer:", spec(TEXT, "at most one", TEXT_SAYS)],
  ],
  (block) => {
    const rejected = field(block, "verdict:")?.value === "rejected";
    const cases = block.fields.has("case:");
    if (!rejected && !cases) return "the close block reads `fixed` and holds no `case:` line: a `fixed` close names each failing case on a `case:` line";
    if (rejected && cases) return "the close block reads `rejected` and holds a `case:` line: a `rejected` close names no case";
    if (rejected && !block.fields.has("answer:")) return "the close block reads `rejected` and holds no `answer:` line: a `rejected` close holds the crafter's answer";
    return null;
  },
);

const WHOLE_COMMIT = "(?<commit>[0-9a-f]{40})";

/** The block a merge record opens with (`merge-record.ts`): the record's number, the base's name as the work item stores it, the base's commit that was merged, the branch's head before the merge and the merge commit, each whole, and one `path:` line for each path git left in conflict, in git's order. No check reads it, so the pull request check spells none of it. */
export const MERGE_BLOCK = kind(
  "merge",
  [
    ["merge:", spec(`(?<merge>${ID})`, "one", `it is the record's number, ${ID_SAYS}`)],
    ["base:", spec(`${NOT_SPACE}+`, "one", "it is the base's name as the work item stores it, one word")],
    ["commit:", spec(WHOLE_COMMIT, "one", "it is the base's commit that was merged, as 40 hex digits")],
    ["onto:", spec(WHOLE_COMMIT, "one", "it is the branch's head before the merge, as 40 hex digits")],
    ["merged:", spec(WHOLE_COMMIT, "one", "it is the merge commit, as 40 hex digits")],
    ["path:", spec(TEXT, "any number", "it is a path git left in conflict, from the worktree's top", true)],
  ],
  (block) => (block.fields.has("path:") ? null : "the merge block holds no `path:` line: it names each path git left in conflict"),
);

/**
 * The crafter's account of a merge it resolved, the second block of a merge
 * record, which its pass hands back in its answer: the record's number, then
 * for each path in conflict one `resolved:` line and one `how:` line under
 * it, then one `case:` line or more, each a case the pass added where the two
 * works meet, or in their place one `no-case:` line. That the `resolved:`
 * lines name the merge block's paths in its order is the reader's of the
 * record (`merge-record.ts#accountFault`). No check reads it, so the pull
 * request check spells none of it.
 */
export const ACCOUNT_BLOCK = kind(
  "merge account",
  [
    ["account:", spec(`(?<account>${ID})`, "one", `it is the merge record's number, ${ID_SAYS}`)],
    ["resolved:", spec(TEXT, "any number", "it is a path in conflict the pass resolved, from the worktree's top")],
    ["how:", spec(TEXT, "any number", "it says what of each side the resolution keeps at the path above it")],
    ["case:", spec(TEXT, "any number", "it is the file of a case the pass added, from the worktree's top, then the case's name", true)],
    ["no-case:", spec(TEXT, "at most one", "it is the reason no case holds where the two works meet")],
  ],
  (block) => {
    const keys = [...block.fields].flatMap(([key, lines]) => lines.map(({ line }) => ({ key, line }))).sort((a, b) => a.line - b.line).map(({ key }) => key).slice(1);
    if (keys[0] !== "resolved:") return "the account block opens with no `resolved:` line: it accounts for each path in conflict before its cases";
    let at = 0;
    while (keys[at] === "resolved:" && keys[at + 1] === "how:") at += 2;
    const rest = keys.slice(at);
    if (rest.some((key) => key === "resolved:" || key === "how:")) return "the account block holds a `resolved:` line with no `how:` line under it, or a `how:` line or a `resolved:` line out of that pairing: each `resolved:` line has its one `how:` line under it, before the cases";
    if (rest.length === 0) return "the account block holds no `case:` line and no `no-case:` line: it names each case the pass added, or why none holds";
    return null;
  },
  [["case:", "no-case:"]],
);

/** A merge pass's answer that it made no merge: why, on one line. It is read in an answer and written to no record, so the pull request check spells none of it. */
export const NO_MERGE_BLOCK = kind("no-merge", [["no-merge:", spec(TEXT, "one", TEXT_SAYS)]]);

/** A step left for the person: what the step does, how the person takes it and why it is theirs, who left it, and whether the person took it. The pull request check spells it too, in `pr-check/lib/fields.py`, to know a step the inspector left and a step marked taken. */
export const STEP_BLOCK = kind("step", [
  ["step:", spec(`(?<id>${ID})`, "one", `it is the id, ${ID_SAYS}`)],
  ["does:", spec(TEXT, "one", TEXT_SAYS)],
  ["how:", spec(TEXT, "one", TEXT_SAYS)],
  ["grounds:", spec(TEXT, "one", TEXT_SAYS)],
  ["by:", spec(TEXT, "at most one", TEXT_SAYS)],
  ["state:", spec("left|taken", "one", "a step's state is `left` or `taken`")],
]);

/** The four lines a route block holds once the orchestrator judged the route, in their order. */
const JUDGED_KEYS = ["judged:", "read:", "by:", "grounds:"] as const;

/**
 * A route the person left to the orchestrator, as `routing.md` of the work
 * item's directory holds it: `route: left to the orchestrator` alone until
 * the orchestrator judges, and with the day of the judgment, the commit
 * whose diff it read or `nothing built`, who judged and the grounds after
 * it, and after them, any number of them, the orchestrator's recommendations
 * of a model for a stage, each `recommends: <stage> <model>: <grounds>`,
 * which the batch asks the person (`chain/routing.ts#modelQuestions`), and
 * the models applied inside a stage's range with no question, each
 * `applies: <stage> <model>: <grounds>`, or `applies: <stage> <model> in
 * place of <recommended>: <grounds>` where the range brought the
 * orchestrator's model to its nearest end, at most one for a stage. The
 * stage and the models are any lower-case names here, and that reader
 * refuses a recommendation that names no stage after the batch or no choice.
 * No check reads it, so the pull request check spells none of it.
 */
export const ROUTE_BLOCK = kind(
  "route",
  [
    ["route:", spec("left to the orchestrator", "one", "it reads `left to the orchestrator`")],
    ["judged:", spec("[0-9]{4}-[0-9]{2}-[0-9]{2}", "at most one", "it is the day of the judgment, written `YYYY-MM-DD`")],
    ["read:", spec("(?<commit>[0-9a-f]{40})|nothing built", "at most one", "it is the commit whose diff the judgment read, whole, as 40 hex digits, or `nothing built`")],
    ["by:", spec("orchestrator", "at most one", "it reads `orchestrator`")],
    ["grounds:", spec(TEXT, "at most one", TEXT_SAYS)],
    ["recommends:", spec(`(?<stage>[a-z][a-z-]*) (?<model>[a-z]+): (?<grounds>${TEXT})`, "any number", "it is `<stage> <model>: <grounds>`, the orchestrator's recommendation of a model for a stage")],
    ["applies:", spec(`(?<stage>[a-z][a-z-]*) (?<model>[a-z]+)(?: in place of (?<from>[a-z]+))?: (?<grounds>${TEXT})`, "any number", "it is `<stage> <model>: <grounds>` or `<stage> <model> in place of <recommended>: <grounds>`, a model applied inside a stage's range")],
  ],
  (block) => {
    const held = JUDGED_KEYS.filter((key) => block.fields.has(key));
    if (held.length === 0 && block.fields.has("recommends:")) return "the route block holds a `recommends:` line and no judgment: the orchestrator recommends a model in its judgment of the route";
    if (held.length === 0 && block.fields.has("applies:")) return "the route block holds an `applies:` line and no judgment: the orchestrator's choice of a model is applied in its judgment of the route";
    const applied = (block.fields.get("applies:") ?? []).map(({ groups }) => groups.stage ?? "");
    const twice = applied.find((stage, at) => applied.indexOf(stage) !== at);
    if (twice !== undefined) return `the route block holds two \`applies:\` lines for \`${twice}\`: a model is applied once for a stage`;
    if (held.length === 0 || held.length === JUDGED_KEYS.length) return null;
    return `the route block holds ${listed([...held])} and not ${listed(JUDGED_KEYS.filter((key) => !block.fields.has(key)), "or")}: a judgment writes the four lines together, and a route not judged yet holds none of them`;
  },
);

// The kinds a stage's answer holds. Each is read in an answer and written to
// no record, so the pull request check spells none of them.

/** A question a stage of a chain asks in its answer: the daemon has the orchestrator decide it from the code and the policy, or leave it as a step for the person where its answer is an action that leaves the machine. */
export const ASK_BLOCK = kind(
  "question",
  [
    ["asks:", spec(TEXT, "one", TEXT_SAYS)],
    ["grounds:", spec(TEXT, "one", TEXT_SAYS)],
    ["option:", OPTION_SPEC],
    ["default:", DEFAULT_SPEC],
  ],
  brokenOptions,
);

/** The orchestrator's judgment of whether a work item's review rounds are converging. */
export const CONVERGENCE_BLOCK = kind("judgment", [
  ["converging:", spec("(?<converging>yes|no)", "one", "it is `yes` or `no`")],
  ["grounds:", spec(TEXT, "one", TEXT_SAYS)],
]);

/** The orchestrator's settlement of one open finding of a round, `fix`, `reject` or `defer`, or its weighing of one open `should`, `fix` or `follow-up`, with its grounds, and for a `follow-up` what the finding costs a person in a word of `COSTS`. The value is any text here, so the reader of the answer (`chain/settlement.ts#settlementOf`, `chain/should-weighing.ts#weighingOf`) names a value it refuses and one the prompt did not offer. The cost is any text or none, on any number of lines, since a cost Owlery cannot read refuses nothing (`chain/put-off-costs.ts#costOf`). */
export const SETTLEMENT_BLOCK = kind("settlement", [
  ["settles:", spec(`(?<finding>${ID}) (?<settles>${TEXT})`, "one", `it is \`<finding> <value>\`: the finding's number, ${ID_SAYS}, and one of the values the prompt offers`)],
  ["grounds:", spec(TEXT, "one", TEXT_SAYS)],
  ["costs:", spec(".*", "any number", "it is one word, or nothing")],
]);

/** A pass's close of one finding of a round record, or of one comment of a batch, which the pass hands back in its answer and Owlery places in the record (`record-closes.ts#withCloses`): `closes:` with the finding's number, then the lines of the record's close block, with the keys, shapes and counts of `CLOSE_BLOCK`. That the number names a finding the record holds open is the reader's of the answer (`chain/answers.ts#closesOf`). */
export const CLOSING_BLOCK = kind("closing", [["closes:", spec("(?<finding>[1-9][0-9]*)", "one", "it is the number of the finding, or of the comment, it closes, a whole number from 1 with no leading zero")], ...CLOSE_BLOCK.keys]);

/** What became of one reversal a fix pass got, which the pass hands back in its answer: the decision's id, then `applied` with the commit that holds what the person asked for, or `returned` with an `answer:`, why the pass did not carry it out. That the id names a decision the pass got, and the commit one the branch holds, is the reader's of the answer (`chain/reversal-answers.ts#reversalsAnswered`). */
export const REVERSAL_BLOCK = kind(
  "reversal",
  [
    ["reversal:", spec(`(?<id>${ID})`, "one", `it is the reversed decision's id, ${ID_SAYS}`)],
    ["verdict:", spec(`returned|applied (?<commit>${COMMIT})`, "one", "a reversal's verdict is `applied <commit>` with 7 to 40 hex digits, or `returned`")],
    ["answer:", spec(TEXT, "at most one", TEXT_SAYS)],
  ],
  (block) => (field(block, "verdict:")?.value === "returned" && !block.fields.has("answer:") ? "the reversal block reads `returned` and holds no `answer:` line: a `returned` reversal says why the pass did not carry it out" : null),
);

/** The orchestrator's fold before a fix pass on a framed work item: whether the round's open findings change the design, `yes` with the findings it folds into the frame by their numbers, or `no` with none. */
export const FOLD_BLOCK = kind(
  "fold",
  [
    ["fold:", spec("(?<fold>yes|no)", "one", "it is `yes` or `no`")],
    ["findings:", spec(`${ID}(?:, ${ID})*`, "at most one", `it names each finding by its number, ${ID_SAYS}, joined by \`, \``)],
    ["grounds:", spec(TEXT, "one", TEXT_SAYS)],
  ],
  (block) => {
    const yes = field(block, "fold:")?.groups.fold === "yes";
    const named = field(block, "findings:") !== undefined;
    if (yes && !named) return "the fold block answers `yes` and names no finding: a fold names the findings it folds into the frame";
    if (!yes && named) return "the fold block answers `no` and names findings: a fold of no finding names none";
    return null;
  },
);

/** The orchestrator's judgment of a route the person left to it, with at most one `look:` line, what the person looks at under a judgment of direct. The route's name is any text here, and a `look:` line stands under any route, so the reader of the answer (`chain/judgments.ts#routeJudgmentOf`) names the value it refuses and the route a look stands under. */
export const ROUTE_ANSWER_BLOCK = kind("route", [
  ["route:", spec(TEXT, "one", TEXT_SAYS)],
  ["grounds:", spec(TEXT, "one", TEXT_SAYS)],
  ["look:", spec(TEXT, "at most one", TEXT_SAYS)],
]);

/** The orchestrator's recommendation of a model for one stage after the batch, beside its judgment of a route left to it. The stage and the model are any text here, so the reader of the answer (`chain/judgments.ts#routeJudgmentOf`) names the value it refuses. */
export const RECOMMEND_ANSWER_BLOCK = kind("recommend", [
  ["recommend:", spec(TEXT, "one", TEXT_SAYS)],
  ["model:", spec(TEXT, "one", TEXT_SAYS)],
  ["grounds:", spec(TEXT, "one", TEXT_SAYS)],
]);

/**
 * The orchestrator's ruling on one question of a stage: a decision of one of
 * four kinds, with what was decided and at most one `heavy:` line, why it is
 * costly to undo, or a step left for the person, with what it does and how
 * the person takes it, or a `defer`, which carries the question to the
 * person and holds its `grounds:` line alone. Any other word is refused, the
 * park an orchestrator of an earlier bundle answers among them. That a
 * `defer` is offered only to the ruling on an inspector's question past the
 * ceiling of rulings is the reader's of the answer
 * (`chain/judgments.ts#rulingsOf`).
 */
export const RULING_BLOCK = kind(
  "ruling",
  [
    [
      "rules:",
      spec(`(?<question>${ID}) (?<ruling>default|scope|answered|chosen|step|defer)`, "one", `it is \`<question> <ruling>\`: the question's number, ${ID_SAYS}, and one of \`default\`, \`scope\`, \`answered\`, \`chosen\`, \`step\` and \`defer\``),
    ],
    ["decided:", spec(TEXT, "at most one", TEXT_SAYS)],
    ["does:", spec(TEXT, "at most one", TEXT_SAYS)],
    ["how:", spec(TEXT, "at most one", TEXT_SAYS)],
    ["heavy:", spec(TEXT, "at most one", TEXT_SAYS)],
    ["grounds:", spec(TEXT, "one", TEXT_SAYS)],
  ],
  (block) => {
    const ruling = field(block, "rules:")?.groups.ruling;
    const has = (key: string): boolean => block.fields.has(key);
    if (ruling === "defer") {
      const stray = ["decided:", "does:", "how:", "heavy:"].find(has);
      return stray === undefined ? null : `the ruling block carries the question to the person and holds a \`${stray}\` line: a \`defer\` holds its \`grounds:\` line alone`;
    }
    if (ruling === "step") {
      if (has("decided:")) return "the ruling block leaves a step and holds a `decided:` line: a step is left for the person, who decides it";
      if (has("heavy:")) return "the ruling block leaves a step and holds a `heavy:` line: a step holds the merge until the person takes it, and weighs nothing more";
      const lacks = ["does:", "how:"].find((key) => !has(key));
      return lacks === undefined ? null : `the ruling block leaves a step and holds no \`${lacks}\` line: a step says what it does and how the person takes it`;
    }
    const stepLine = ["does:", "how:"].find(has);
    if (stepLine !== undefined) return `the ruling block holds a \`${stepLine}\` line and leaves no step: only a step says what it does and how`;
    if (!has("decided:")) return "the ruling block holds no `decided:` line, and every ruling but `step` says what was decided";
    return null;
  },
);

/** An action that leaves the machine, which a stage's answer prepares and leaves for the person: what the action is, `how:` the command or the instructions that take it, and `grounds:`. The daemon writes each as a step of the work item's record (`decision-record-text.ts#withStep`). */
export const LEAVES_BLOCK = kind("leaves", [
  ["leaves:", spec(TEXT, "one", TEXT_SAYS)],
  ["how:", spec(TEXT, "one", TEXT_SAYS)],
  ["grounds:", spec(TEXT, "one", TEXT_SAYS)],
]);

/** What a finding costs a person, in the words of a `costs:` line: work, data or an answer is lost; a run or a flow stops and does not go on by itself; something shown or recorded says what is not so; a secret is exposed or an approval is passed by; none of those, and the cost is time or effort; and the stage could not tell which. */
export const COSTS = ["loses", "stops", "misstates", "exposes", "convenience", "unsettled"] as const;

/** One word of a `costs:` line. */
export type Cost = (typeof COSTS)[number];

/** What a stage met outside its work item, which its answer hands over: what happens and to whom, one word of `COSTS`, how a person comes to it, where it stands, and whether the stage read it or ran a command that showed it. Each line stands once, in this order. The daemon writes each as a step of the work item's record (`chain/met-findings.ts`). */
export const MET_BLOCK = kind("met", [
  ["met:", spec(TEXT, "one", TEXT_SAYS, true)],
  ["costs:", spec(COSTS.join("|"), "one", `a cost is one of ${listed([...COSTS], "or")}, written exactly so`, true)],
  ["how:", spec(TEXT, "one", TEXT_SAYS, true)],
  ["where:", spec(PLACES, "one", PLACES_SAYS, true)],
  ["shown:", spec(`read|run ${TEXT}`, "one", "it is `read`, or `run ` and the command that showed it", true)],
]);

/** A change's reference in a proposal's block: one word, as `#12`. */
const REFERENCE = `${NOT_SPACE}+`;

/** The orchestrator's proposal of the number a release is planned to take: the version, its grounds, and the reference of the change whose pull request moves the version. The version and the reference are any word here, so the reader of the answer (`release-proposal.ts#numberOf`) names a version a release does not take and a reference that names no change the judgment was given. */
export const PROPOSED_NUMBER_BLOCK = kind("release", [
  ["number:", spec(`${NOT_SPACE}+`, "one", "it is the version the release is planned to take, one word")],
  ["grounds:", spec(TEXT, "one", TEXT_SAYS)],
  ["moves:", spec(REFERENCE, "one", "it is the reference of the change whose pull request moves the version, one word, as `#12`")],
]);

/** One change's place in the order a proposal gives: the track it runs in, the change's reference, and its grounds. The changes of one track run in the order of their blocks. That the reference names a change the judgment was given, once, is the reader's of the answer (`release-proposal.ts#tracksOf`). */
export const PROPOSED_TRACK_BLOCK = kind("track", [
  ["track:", spec(`(?<track>${ID})`, "one", `it is the track's number, ${ID_SAYS}`)],
  ["issue:", spec(REFERENCE, "one", "it is the reference of the change, one word, as `#12`")],
  ["grounds:", spec(TEXT, "one", TEXT_SAYS)],
]);

/**
 * The issue a work item was picked from, as `issue.md` of its directory holds
 * it (`issue-record.ts`): its number, its address, its title, its state and
 * the time it was picked, written as GitHub writes a time. No check reads
 * it, so the pull request check spells none of it.
 */
export const ISSUE_BLOCK = kind("issue", [
  ["issue:", spec(`(?<number>${ID})`, "one", `it is the issue's number, ${ID_SAYS}`)],
  ["url:", spec(`https://${NOT_SPACE}+`, "one", "it is the issue's address, `https://` and no white space after it")],
  ["title:", spec(TEXT, "one", TEXT_SAYS)],
  ["state:", spec("open|closed", "one", "it is `open` or `closed`")],
  ["picked:", spec("[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}Z", "one", "it is the time the issue was picked, written as `2026-11-29T10:00:00Z`")],
]);

/**
 * The issues a work item's build waits for, as `frame/plan.md` holds them
 * (`prerequisites-record.ts`): `none`, or one issue or more, each `#<N>`,
 * separated by single spaces and each named once. No check reads it, so the
 * pull request check spells none of it.
 */
export const PREREQUISITES_BLOCK = kind(
  "prerequisites",
  [["build-after:", spec(`none|#${ID}(?: #${ID})*`, "one", `it is \`none\`, or one issue or more, each written \`#<N>\` with \`<N>\` ${ID_SAYS}, separated by single spaces`)]],
  (block) => {
    const named = (field(block, "build-after:")?.value ?? "").split(" ");
    const twice = named.find((issue, at) => issue !== "none" && named.indexOf(issue) !== at);
    return twice === undefined ? null : `the prerequisites block names \`${twice}\` twice: it names each issue once`;
  },
);

/** A value of a closing memo's block: text, and not one placeholder between `<` and `>` alone, as the memo's template writes one. */
const MEMO_TEXT = `(?!<[^<>]*>$)${TEXT}`;
const MEMO_TEXT_SAYS = "it is text after the key, opening with a character that is no white space, and no placeholder between `<` and `>` alone";
/** The keys of a closing memo's block that a row holds, each once, and that a block `unverified: none` holds none of. */
const ROW_KEYS = ["item:", "answerer:", "state:"] as const;

/**
 * A row of a work item's closing memo, `gaps.md` (`closing-memo.ts`): its id,
 * what was not verified, who or what can answer it, its state, and, exactly
 * where its state is `closed`, what closed it. A memo with nothing unverified
 * holds the block `unverified: none` with its `grounds:` alone. The lines
 * stand in the order of the keys. No check of the pull request reads it, so
 * the pull request check spells none of it.
 */
export const CLOSING_MEMO_BLOCK = kind(
  "closing memo",
  [
    ["unverified:", spec(`(?<id>${ID})|none`, "one", `it is the row's id, ${ID_SAYS}, or \`none\` for a memo with nothing unverified`)],
    ["item:", spec(MEMO_TEXT, "at most one", MEMO_TEXT_SAYS)],
    ["answerer:", spec(MEMO_TEXT, "at most one", MEMO_TEXT_SAYS)],
    ["state:", spec("open|closed", "at most one", "a row's state is `open` or `closed`")],
    ["closure:", spec(MEMO_TEXT, "at most one", MEMO_TEXT_SAYS)],
    ["grounds:", spec(MEMO_TEXT, "at most one", MEMO_TEXT_SAYS)],
  ],
  (block) => {
    const order = [...block.kind.keys.keys()];
    const held = [...block.fields].map(([key, [one]]) => ({ key, line: one?.line ?? 0 })).sort((a, b) => a.line - b.line);
    const early = held.find((each, at) => at > 0 && order.indexOf(each.key) < order.indexOf(held[at - 1]?.key ?? ""));
    if (early !== undefined) return `the closing memo block holds \`${early.key}\` after a key that follows it: it holds ${listed(order)}, in that order`;
    const has = (key: string): boolean => block.fields.has(key);
    if (field(block, "unverified:")?.value === "none") {
      const stray = [...ROW_KEYS, "closure:"].find(has);
      if (stray !== undefined) return `the closing memo block reads \`unverified: none\` and holds the key \`${stray}\`, and a memo with nothing unverified holds its \`grounds:\` line alone`;
      return has("grounds:") ? null : "the closing memo block reads `unverified: none` and holds no `grounds:` line: it says why nothing is unverified";
    }
    if (has("grounds:")) return "the closing memo block is a row and holds a `grounds:` line: only `unverified: none` holds one";
    const lacks = ROW_KEYS.find((key) => !has(key));
    if (lacks !== undefined) return `the closing memo block is a row and holds no \`${lacks}\` line, and a row holds one`;
    const closed = field(block, "state:")?.value === "closed";
    if (closed && !has("closure:")) return "the row's state is `closed` and it holds no `closure:` line: a closed row says what closed it";
    if (!closed && has("closure:")) return "the row holds a `closure:` line and its state is `open`: an open row holds none";
    return null;
  },
);

// ---------------------------------------------------------------------------
// What each refusal and notice says. The sentences shared with the Python
// reader are its own, word for word, and the fixtures compare them.

export const UNCLOSED = "a fence opened here never closes, so every line after it is hidden from the reader";
export const COMMENT_LINE = "the line begins with `<!--`, and a record carries no HTML comment: the check reads one as text, so delete the comment";
export const UNSURE =
  "the walk cannot place this fence line: a line above it opens an HTML block, or a fence stands in a list item, a block quote or an indent, so it opens no `aicd` block; write each fence at the start of its line";
const LINE_BREAK = "a value holds a line break, and a block's line holds one field";

/** The words in backticks as a list in prose: `a`, `b` and `c`, with another word than "and" before the last where `last` names one. */
export function listed(words: string[], last = "and"): string {
  const quoted = words.map((word) => `\`${word}\``);
  if (quoted.length < 2) return quoted.join("");
  return `${quoted.slice(0, -1).join(", ")} ${last} ${quoted[quoted.length - 1]}`;
}

/** The key of `keys` the line is written with, or undefined. */
function keyOf(line: string, keys: Iterable<string>): string | undefined {
  for (const key of keys) if (line === key || line.startsWith(`${key} `)) return key;
  return undefined;
}

/** The block that `content`, the lines under an opener that stands at the 1-based line `opener`, makes as one of the kinds, or the refusal at its first refused line. */
export function blockOf(content: readonly string[], opener: number, kinds: readonly Kind[]): Block | Refusal {
  const refused = (line: number, why: string): Refusal => ({ line, why, block: opener });
  const openers = listed(
    kinds.map((each) => each.opener),
    "or",
  );
  if (content.length === 0) return refused(opener, `an empty \`aicd\` block: its first line opens with ${openers}`);
  const head = content[0] ?? "";
  const found = kinds.find((each) => keyOf(head, [each.opener]) !== undefined);
  if (found === undefined) return refused(opener + 1, `\`${head}\` opens no \`aicd\` block this record holds: a block's first line opens with ${openers}`);
  const fields = new Map<string, Field[]>();
  for (const [index, line] of content.entries()) {
    const number = opener + 1 + index;
    if (stripped(line) === "") return refused(number, "a blank line inside an `aicd` block: its lines are fields, one after another, and the block is not read past it");
    const key = keyOf(line, found.keys.keys());
    const its = key === undefined ? undefined : found.keys.get(key);
    if (key === undefined || its === undefined) return refused(number, `\`${line}\` is no field of a ${found.name} block, which takes ${listed([...found.keys.keys()])}, each written \`<key>: <value>\``);
    if (fields.has(key) && its.many !== "any number") return refused(number, `a second \`${key}\` line: a ${found.name} block holds one`);
    for (const pair of found.oneOf) {
      const other = pair.find((each) => each !== key && fields.has(each));
      if (pair.includes(key) && other !== undefined) return refused(number, `\`${key}\` beside \`${other}\`: a ${found.name} block holds one of the two`);
    }
    const order = [...found.keys.keys()];
    const later = [...fields.keys()].find((other) => order.indexOf(other) > order.indexOf(key) && (its.placed || found.keys.get(other)?.placed === true));
    if (later !== undefined) return refused(number, `\`${line}\` stands after \`${later}\`: a ${found.name} block holds ${listed(order)}, in that order`);
    const value = line.slice(key.length + 1);
    const match = its.shape.exec(value);
    if (match === null) return refused(number, `\`${line}\` does not read whole as \`${key} <value>\`: ${its.says}`);
    if (its.placed && (fields.get(key) ?? []).some((held) => held.value === value)) return refused(number, `a second \`${key}\` line naming \`${value}\`: a ${found.name} block names each once`);
    fields.set(key, [...(fields.get(key) ?? []), { value, line: number, groups: { ...match.groups } }]);
  }
  for (const [key, its] of found.keys) {
    if (its.many === "one" && !fields.has(key)) return refused(opener, `the ${found.name} block holds no \`${key}\` line, and it holds one`);
  }
  const block: Block = { kind: found, line: opener, end: opener + content.length + 1, fields };
  const broken = found.check?.(block) ?? null;
  return broken === null ? block : refused(opener, broken);
}

/**
 * Every block of the text whose lines all parse as one of the kinds, in the
 * file's order, with each refusal in line order and each notice. A refused
 * block is not returned, and nothing is decided on a notice.
 */
export function read(text: string, kinds: readonly Kind[]): BlocksRead {
  const lines = gfmLines(text);
  const walked = walk(lines);
  const blocks: Block[] = [];
  const refusals: Refusal[] = [];
  const notices: Notice[] = [];
  const inside = new Set<number>();
  for (const first of [...walked.opens.keys()].sort((a, b) => a - b)) {
    let last = first + 1;
    while (last + 1 < lines.length && walked.kinds[last + 1] === "fence" && !walked.opens.has(last + 1)) last += 1;
    for (let index = first; index <= last; index += 1) inside.add(index);
    if (OPENERS_READ.includes(lines[first] ?? "")) {
      const got = blockOf(lines.slice(first + 1, last), first + 1, kinds);
      if ("why" in got) refusals.push(got);
      else blocks.push(got);
      continue;
    }
    // Python folds the case of the word. For the four letters of `iadd` and of `aicd` lower case does the same: upper case and back would also turn a dotless i into an i, which Python's fold keeps.
    const word = stripped(walked.opens.get(first) ?? "").split(SPACES)[0] ?? "";
    if (INFOS_READ.includes(word.toLowerCase())) {
      notices.push({
        line: first + 1,
        why: `not read: \`${lines[first]}\` opens a fence like an \`aicd\` block and is not one, so its lines are no fields; an \`aicd\` block opens with three backticks and \`aicd\` or \`iadd\` alone on the line`,
      });
    }
  }
  const unclosed = new Set(walked.unclosed);
  for (const index of walked.unclosed) refusals.push({ line: index + 1, why: UNCLOSED, block: null });
  for (const [index, line] of lines.entries()) {
    if (inside.has(index) || unclosed.has(index)) continue;
    if (leftStripped(line).startsWith(COMMENT_OPENER)) refusals.push({ line: index + 1, why: COMMENT_LINE, block: null });
    else if (walked.uncertain[index] && FENCE_RUN.test(line.slice(containerOf(line).length))) refusals.push({ line: index + 1, why: UNSURE, block: null });
  }
  refusals.sort((a, b) => a.line - b.line || (a.why < b.why ? -1 : a.why > b.why ? 1 : 0));
  return { blocks, refusals, notices };
}

/**
 * The text of the block holding the pairs, each a key and its value in
 * order, as a record of those kinds reads it: the opener, one line a pair, the
 * closer, each ended by a line feed. Throws the first refusal's sentence where
 * the reader would refuse the block, and for a value that holds a line break,
 * which the reader would read as a line of its own.
 */
export function assemble(pairs: readonly (readonly [string, string])[], kinds: readonly Kind[]): string {
  const body = pairs.map(([key, value]) => (value === "" ? key : `${key} ${value}`));
  const text = `${[OPENER, ...body, FENCE].join("\n")}\n`;
  const got = read(text, kinds);
  const [refused] = got.refusals;
  if (refused !== undefined) throw new Error(refused.why);
  if (got.blocks.length !== 1 || got.blocks[0]?.end !== pairs.length + 2 || got.notices.length > 0) throw new Error(LINE_BREAK);
  return text;
}
