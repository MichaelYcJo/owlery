// The daemon's reader and writer of the `iadd` blocks a work item's records
// hold their fields in. The pull request check reads the same blocks in
// Python, on GitHub, where the daemon does not run: this module follows the
// grammar of `pr-check/lib/fields.py` and the walk of `pr-check/lib/blocks.py`,
// and `test/record-blocks.test.ts` hands one set of fixtures to both readers
// and compares what they return. A change to the grammar is a change to both,
// with a fixture for it in that case.
//
// A block is a fenced code block outside every other fence, whose opener is
// the line of three backticks and `iadd` and nothing else. Each line inside it
// is `<key> <value>`, the key spelt with its colon, or the key alone where its
// shape takes nothing. The first line's key names the block's kind among the
// kinds the caller gives.
//
// This module adds two things to the Python grammar: a key a block may hold
// any number of, and a kind's own check, a rule that spans two keys of the
// kind, run after the block's lines parse. The Python reader has neither, and
// the six kinds it shares with this module use neither: the inspector's verdict,
// the broad gate's run, and the four kinds of a round record.
//
// It reads no file and imports nothing, so a test and the daemon read alike.

/** The one line that opens a block. */
export const OPENER = "```iadd";
const FENCE = "```";
const INFO = "iadd";
const COMMENT_OPENER = "<!--";
const COMMENT_CLOSER = "-->";

/**
 * The characters Python's `str.strip`, `str.split` and `\s` take as white
 * space. JavaScript's own list differs: it holds U+FEFF, and lacks U+001C to
 * U+001F and U+0085. The Python reader decides a blank line, the first word
 * of a fence's info string and the shape of a value by this list, so this
 * module spells it out and uses neither `trim` nor `\s`.
 */
const SPACE = "\\t\\n\\x0b\\x0c\\r\\x1c-\\x1f \\x85\\xa0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000";
/** One character that is no white space, for a value's shape. */
export const NOT_SPACE = `[^${SPACE}]`;
const LEADING_SPACE = new RegExp(`^[${SPACE}]+`, "u");
const TRAILING_SPACE = new RegExp(`[${SPACE}]+$`, "u");
const SPACES = new RegExp(`[${SPACE}]+`, "u");

const leftStripped = (text: string): string => text.replace(LEADING_SPACE, "");
/** The text without the white space at its two ends, as Python's `str.strip` gives it. */
export const stripped = (text: string): string => leftStripped(text).replace(TRAILING_SPACE, "");
/** The text without the spaces and tabs at its two ends, which is all CommonMark counts as blank. */
const withoutBlanks = (text: string): string => text.replace(/^[ \t]+/, "").replace(/[ \t]+$/, "");

// ---------------------------------------------------------------------------
// The walk: which lines stand inside a fenced code block or an HTML comment
// block, and where the walk cannot say. A port of `pr-check/lib/blocks.py#walk`,
// whose docstring holds the reasons for each rule.

/** A fence's delimiter line: up to three spaces, a run of three or more backticks or tildes, then the info string. */
const FENCE_LINE = /^ {0,3}(?<run>`{3,}|~{3,})(?<info>.*)$/su;
/** A container's marker run in front of a line: indentation, a block quote's `>`, a list item's bullet or number. */
const CONTAINER = /^(?:[ \t]*(?:>|(?:[-+*]|\p{Nd}{1,9}[.)])(?=[ \t]|$)))*[ \t]*/u;
/** What a line that starts a block the walk does not follow looks like, once the container run is taken off. */
const BLOCK_LOOKING = /^(?:`{3,}|~{3,}|<)/u;
/** Another kind of HTML block, at the top level. */
const OTHER_HTML = /^<[A-Za-z/?!]/u;
/** A fence run at the start of what follows a line's container run. */
const FENCE_RUN = /^(?:`{3,}|~{3,})/u;
/** Inline raw HTML other than a comment, by its opener: CDATA, a processing instruction, a declaration, or a tag. */
const INLINE_HTML = /<(?:(!\[CDATA\[)|(\?)|(![A-Za-z])|\/?[A-Za-z])/gu;
/** A tag's end: the first `>` outside a quoted attribute value. */
const TAG_END = /(?:[^>"']|"[^"]*"|'[^']*')*>/suy;

export type Fence = { character: string; length: number };

/** The text's lines as GFM ends them, at LF, CR or CRLF and nowhere else, with no empty line after the last line end. */
export function gfmLines(text: string): string[] {
  const lines = text.split(/\r\n|\r|\n/);
  if (lines[lines.length - 1] === "") lines.pop();
  return lines;
}

/** The run and the info string of a fence's delimiter line, or null for any other line. */
function fenceLine(line: string): { run: string; info: string } | null {
  const [, run, info] = FENCE_LINE.exec(line) ?? [];
  return run === undefined || info === undefined ? null : { run, info };
}

/** The fence a line opens, or null. A run of backticks whose info string holds a backtick opens none. */
export function fenceOpener(line: string): Fence | null {
  const found = fenceLine(line);
  if (found === null) return null;
  if (found.run.startsWith("`") && found.info.includes("`")) return null;
  return { character: found.run.charAt(0), length: found.run.length };
}

/** Whether a line closes the fence that opener opened. */
export function fenceCloses(line: string, opener: Fence): boolean {
  const found = fenceLine(line);
  return found !== null && found.run.charAt(0) === opener.character && found.run.length >= opener.length && stripped(found.info) === "";
}

/** Whether the text after the line's fence run is white space CommonMark does not count: anything but spaces and tabs. */
function notSpacesAfterTheRun(line: string): boolean {
  const info = fenceLine(line)?.info ?? "";
  return stripped(info) === "" && withoutBlanks(info) !== "";
}

/** The container run in front of a line, which may be empty. */
function containerOf(line: string): string {
  return CONTAINER.exec(line)?.[0] ?? "";
}

/** How far the line's leading spaces and tabs reach, a tab to the next multiple of four. */
function columns(line: string): number {
  let width = 0;
  for (const character of line) {
    if (character === " ") width += 1;
    else if (character === "\t") width += 4 - (width % 4);
    else break;
  }
  return width;
}

/** Whether the text ends inside an inline comment that began in it. */
function leavesOpen(text: string): boolean {
  const at = text.lastIndexOf(COMMENT_OPENER);
  return at !== -1 && !text.slice(at + 2).includes(COMMENT_CLOSER);
}

/** Whether the text ends inside inline raw HTML other than a comment that began in it. Every opener is asked. */
function leavesHtmlOpen(text: string): boolean {
  for (const found of text.matchAll(INLINE_HTML)) {
    const after = found.index + found[0].length;
    const [, cdata, instruction, declaration] = found;
    if (cdata !== undefined || instruction !== undefined || declaration !== undefined) {
      const closer = cdata !== undefined ? "]]>" : instruction !== undefined ? "?>" : ">";
      if (text.indexOf(closer, after) === -1) return true;
    } else {
      TAG_END.lastIndex = after;
      if (TAG_END.exec(text) === null) return true;
    }
  }
  return false;
}

/** What the walk found, one entry per line. */
export interface Walk {
  /** What the walk says each line is. */
  kinds: ("live" | "fence" | "comment")[];
  /** True where the walk does not know. */
  uncertain: boolean[];
  /** The index of every fence opener that never closes, which the walk read as an ordinary line. */
  unclosed: number[];
  /** The info string of every fence the walk paired, by its opener's index. */
  opens: Map<number, string>;
}

/** The walk over the lines of a markdown text, each without its line end. */
export function walk(lines: readonly string[]): Walk {
  const count = lines.length;
  const kinds: Walk["kinds"] = new Array(count).fill("live");
  const uncertain: boolean[] = new Array(count).fill(false);
  const unclosed: number[] = [];
  const opens = new Map<number, string>();

  let allFrom: number | null = null;
  let liveFrom: number | null = null;
  // `pending`: the paragraph this line continues was left inside inline raw
  // HTML. `sticky`: what left it open is not a comment, so only a blank line
  // or a block the walk follows ends it.
  let pending = false;
  let sticky = false;
  let indented = false;
  let index = 0;
  while (index < count) {
    const line = lines[index] ?? "";
    const prefix = containerOf(line);
    const rest = line.slice(prefix.length);
    if ((prefix !== "" && BLOCK_LOOKING.test(rest)) || (prefix === "" && OTHER_HTML.test(rest) && !rest.startsWith(COMMENT_OPENER))) {
      allFrom = index;
      break;
    }
    if (prefix === "") {
      const opener = fenceOpener(line);
      if (opener !== null) {
        let end = -1;
        for (let below = index + 1; below < count; below += 1) {
          if (fenceCloses(lines[below] ?? "", opener)) {
            end = below;
            break;
          }
        }
        if (end !== -1 && notSpacesAfterTheRun(lines[end] ?? "")) {
          // Which block such a line closes is not certain, so nothing below the opener is claimed.
          allFrom = index;
          break;
        }
        if (end !== -1) {
          kinds.fill("fence", index, end + 1);
          opens.set(index, fenceLine(line)?.info ?? "");
          pending = false;
          indented = false;
          index = end + 1;
          continue;
        }
        unclosed.push(index);
        liveFrom ??= index;
      } else if (line.startsWith(COMMENT_OPENER)) {
        let end = -1;
        for (let below = index; below < count; below += 1) {
          if (lines[below]?.includes(COMMENT_CLOSER)) {
            end = below;
            break;
          }
        }
        if (end !== -1) {
          kinds.fill("comment", index, end + 1);
          pending = false;
          indented = false;
          index = end + 1;
          continue;
        }
        liveFrom ??= index;
      }
    }
    if (withoutBlanks(line) === "") {
      // A blank line between two indented lines is no surer than they are.
      pending = false;
      uncertain[index] = indented;
    } else {
      if (pending) {
        uncertain[index] = true;
        sticky = sticky || leavesHtmlOpen(line);
        if (line.includes(COMMENT_CLOSER) && !sticky) pending = leavesOpen(line.slice(line.indexOf(COMMENT_CLOSER) + COMMENT_CLOSER.length));
      } else if (leavesOpen(line) || leavesHtmlOpen(line)) {
        pending = true;
        sticky = leavesHtmlOpen(line);
      }
      // A line behind a container's marker, or indented four columns or more, may be an indented code block.
      indented = withoutBlanks(prefix) !== "" || columns(line) >= 4;
      if (indented) uncertain[index] = true;
    }
    index += 1;
  }

  if (allFrom !== null) {
    for (let below = allFrom; below < count; below += 1) {
      kinds[below] = "live";
      uncertain[below] = true;
    }
  }
  if (liveFrom !== null) {
    for (let below = liveFrom; below < count; below += 1) {
      if (kinds[below] === "live") uncertain[below] = true;
    }
  }
  return { kinds, uncertain, unclosed, opens };
}

// ---------------------------------------------------------------------------
// The kinds.

/** How many lines of a key a block holds. `any number` is the count this module adds to the Python grammar. */
export type Count = "one" | "at most one" | "any number";

/** One key of a kind: the shape its value matches whole, how many a block holds, and what a refusal of its value says. */
export interface Spec {
  shape: RegExp;
  many: Count;
  says: string;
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

function spec(shape: string, many: Count, says: string): Spec {
  return { shape: new RegExp(`^(?:${shape})$`, "su"), many, says };
}

function kind(name: string, keys: [string, Spec][], check: Kind["check"] = null, oneOf: Kind["oneOf"] = []): Kind {
  return { name, keys: new Map(keys), opener: keys[0]?.[0] ?? "", oneOf, check };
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
 * The six keys after `Verdict:` are the lines the daemon writes into the
 * inspector's block: who built the work, who inspected it, the inspecting
 * model, the version of the rules, the workflow and the inspector module that
 * produced the inspection. A block written before the daemon wrote them holds
 * none.
 */
export const VERDICT_BLOCK = kind("verdict", [
  ["target:", spec(`(?<commit>${COMMIT}) against (?<base>${NOT_SPACE}+)`, "one", "it names the audited commit as `<sha> against <base>`, each one word")],
  ["original:", ORIGINAL_SPEC],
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

/** The broad gate's run, as `pr-check/lib/fields.py#RUN_BLOCK` spells it. */
export const RUN_BLOCK = kind("run", [["run:", spec(`(?<commit>${COMMIT}) against (?<base>${COMMIT})`, "one", "a run is `<tree> against <base commit>`, each a commit's SHA")]]);

/** A decision made for a work item without asking the person, with at most one `heavy:` line, why the decision is costly to undo. */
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
        `decided|reversed|applied (?<commit>${COMMIT})|carried (?<home>${NOT_SPACE}(?:.*${NOT_SPACE})?)`,
        "one",
        "a decision's state is `decided`, `reversed`, `applied <commit>` with 7 to 40 hex digits, or `carried <home>`",
      ),
    ],
    ["reversal:", spec(TEXT, "at most one", TEXT_SAYS)],
  ],
  (block) => {
    const state = /^[a-z]*/.exec(field(block, "state:")?.value ?? "")?.[0] ?? "";
    const reversal = field(block, "reversal:");
    if (state === "decided" && reversal !== undefined) return "the decision block holds a `reversal:` line and its state is `decided`: a decision that stands as made holds none";
    if (state !== "decided" && reversal === undefined) return `the decision block's state is \`${state}\` and it holds no \`reversal:\` line: a decision that is not \`decided\` holds the person's message`;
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

/** The block of a record whose batch held no question for the person: `batch: none`, and why. No check reads it, so the pull request check spells none of it. */
export const BATCH_BLOCK = kind("batch", [
  ["batch:", spec("none", "one", "it reads `none`: the batch held no question for the person")],
  ["grounds:", spec(TEXT, "one", TEXT_SAYS)],
]);

/** A step left for the person: what the step does, how the person takes it and why it is theirs, who left it, and whether the person took it. No check reads it, so the pull request check spells none of it. */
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
 * which the batch asks the person (`chain/routing.ts#modelQuestions`). The
 * stage and the model are any lower-case names here, and that reader refuses
 * one that is no stage after the batch or no choice. No check reads it, so the
 * pull request check spells none of it.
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
  ],
  (block) => {
    const held = JUDGED_KEYS.filter((key) => block.fields.has(key));
    if (held.length === 0 && block.fields.has("recommends:")) return "the route block holds a `recommends:` line and no judgment: the orchestrator recommends a model in its judgment of the route";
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
 * the person takes it. Any other word is refused, the park an orchestrator
 * of an earlier bundle answers among them.
 */
export const RULING_BLOCK = kind(
  "ruling",
  [
    [
      "rules:",
      spec(`(?<question>${ID}) (?<ruling>default|scope|answered|chosen|step)`, "one", `it is \`<question> <ruling>\`: the question's number, ${ID_SAYS}, and one of \`default\`, \`scope\`, \`answered\`, \`chosen\` and \`step\``),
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

// ---------------------------------------------------------------------------
// What each refusal and notice says. The sentences shared with the Python
// reader are its own, word for word, and the fixtures compare them.

export const UNCLOSED = "a fence opened here never closes, so every line after it is hidden from the reader";
export const COMMENT_LINE = "the line begins with `<!--`, and a record carries no HTML comment: the check reads one as text, so delete the comment";
export const UNSURE =
  "the walk cannot place this fence line: a line above it opens an HTML block, or a fence stands in a list item, a block quote or an indent, so no `iadd` block from there on is read; write each fence at the start of its line";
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

/** The block whose opener is at index `first` and closer at `last`, or the refusal at its first refused line. */
function blockAt(lines: readonly string[], first: number, last: number, kinds: readonly Kind[]): Block | Refusal {
  const refused = (line: number, why: string): Refusal => ({ line, why, block: first + 1 });
  const openers = listed(
    kinds.map((each) => each.opener),
    "or",
  );
  if (last === first + 1) return refused(first + 1, `an empty \`iadd\` block: its first line opens with ${openers}`);
  const head = lines[first + 1] ?? "";
  const found = kinds.find((each) => keyOf(head, [each.opener]) !== undefined);
  if (found === undefined) return refused(first + 2, `\`${head}\` opens no \`iadd\` block this record holds: a block's first line opens with ${openers}`);
  const fields = new Map<string, Field[]>();
  for (let index = first + 1; index < last; index += 1) {
    const line = lines[index] ?? "";
    const number = index + 1;
    if (stripped(line) === "") return refused(number, "a blank line inside an `iadd` block: its lines are fields, one after another, and the block is not read past it");
    const key = keyOf(line, found.keys.keys());
    const its = key === undefined ? undefined : found.keys.get(key);
    if (key === undefined || its === undefined) return refused(number, `\`${line}\` is no field of a ${found.name} block, which takes ${listed([...found.keys.keys()])}, each written \`<key>: <value>\``);
    if (fields.has(key) && its.many !== "any number") return refused(number, `a second \`${key}\` line: a ${found.name} block holds one`);
    for (const pair of found.oneOf) {
      const other = pair.find((each) => each !== key && fields.has(each));
      if (pair.includes(key) && other !== undefined) return refused(number, `\`${key}\` beside \`${other}\`: a ${found.name} block holds one of the two`);
    }
    const value = line.slice(key.length + 1);
    const match = its.shape.exec(value);
    if (match === null) return refused(number, `\`${line}\` does not read whole as \`${key} <value>\`: ${its.says}`);
    fields.set(key, [...(fields.get(key) ?? []), { value, line: number, groups: { ...match.groups } }]);
  }
  for (const [key, its] of found.keys) {
    if (its.many === "one" && !fields.has(key)) return refused(first + 1, `the ${found.name} block holds no \`${key}\` line, and it holds one`);
  }
  const block: Block = { kind: found, line: first + 1, end: last + 1, fields };
  const broken = found.check?.(block) ?? null;
  return broken === null ? block : refused(first + 1, broken);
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
    if (lines[first] === OPENER) {
      const got = blockAt(lines, first, last, kinds);
      if ("why" in got) refusals.push(got);
      else blocks.push(got);
      continue;
    }
    // Python folds the case of the word. For the four letters of `iadd` lower case does the same: upper case and back would also turn a dotless i into an i, which Python's fold keeps.
    const word = stripped(walked.opens.get(first) ?? "").split(SPACES)[0] ?? "";
    if (word.toLowerCase() === INFO) {
      notices.push({
        line: first + 1,
        why: `not read: \`${lines[first]}\` opens a fence like an \`iadd\` block and is not one, so its lines are no fields; an \`iadd\` block opens with three backticks and \`iadd\` alone on the line`,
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
