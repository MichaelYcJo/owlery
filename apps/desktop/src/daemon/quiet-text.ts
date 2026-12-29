// What GitHub acts on in a text Owlery sends it, and how a role's text is
// written so that GitHub acts on none of it (issue #2063's `frame/design.md`
// H1): a reference to an issue, a pull request or a discussion, which a
// closing word before it closes and which writes a link back into the thing
// it names, and a mention, which notifies.
//
// The text stays Markdown and reads as its writer wrote it. An empty
// `<b></b>` parts the sign from what follows it, so GitHub's renderer links
// neither. In code the two tags would be read, so nothing is written there.
// Whether a stretch is code is certain only where no other reading of the
// text is possible, and a stretch that is not certain is written in: at worst
// a person sees the tags, and no issue closes.
//
// The renderer makes a formula of what stands between `$$` and `$$`. It takes
// most tags and the signs of bold and of struck text out of it first and
// links what is left, so an empty `<span></span>` or a comment parts nothing
// there. It makes no formula of a text that holds a `<b></b>`.
//
// `closing-issues.ts` reads what a description closes from the same places
// (`placesOf`) and takes a doubt the other way: it counts what is certainly
// prose alone. So a doubt has a place of its own, `UNSURE`, which each of the
// two reads as it needs.
//
// The CommonMark parser of the package `commonmark` says which lines are a
// paragraph, a fence, lines indented as code or HTML. It gives no place of
// what stands inside a line, so `scan` reads a paragraph's code spans, tags
// and link targets. It holds one as certain where GitHub's renderer, whose
// Markdown is another, reads the same. The two part in these places, each run
// against the renderer on 2026-12-28:
//
// - a cell of a table ends a code span, and a table's row can open HTML,
// - an address standing bare takes a backtick into it,
// - a backtick after `$`, and a fence of the language `math`, hold a formula,
//   whose references are live, and
// - a footnote holds what is indented under it.
//
// It reads no file, so a test and the daemon read alike.
import { type Node, Parser } from "commonmark";
import { containerOf } from "./markdown-walk";

/** What parts a sign from what follows it. GitHub draws it as nothing, and a person who copies what is drawn copies nothing of it. */
const MARK = "<b></b>";
/** The same in a footnote's label, which GitHub draws as a number of its own. A tag there would cost the note its text. */
const LABEL_MARK = "-";
/** The host GitHub names for an address that writes no link back and closes nothing. */
const REDIRECT = "redirect.github.com";
/** How far into a line the last of the list and quote marks in front of it may stand where the text is read for code: the parser's time grows with the depth of its lists times its lines, and each depth is opened by such a mark. */
const MARKS = 100;

/** What a character of the text stands in, as far as a reference beside it is concerned. This one is certain prose, where GitHub reads a reference. */
export const PROSE = 0;
/** Certain code, or an image's words, where GitHub reads nothing. */
const KEPT = 1;
/** A link's target or a tag, where only the address of an issue is live. */
export const TARGET = 2;
/** The same where it may as well be prose. */
const UNSURE_TARGET = 3;
/** An address between `<` and `>`. */
const AUTOLINK = 4;
/** Prose, code or nothing GitHub draws, by the reading: a code span over a line's end, a comment, what `scan` is not certain of. */
const UNSURE = 5;
/** An address that stands bare, up to the end of its link, or a mention or a mail address from its `@`: a reference in it is live, and a word in it is a link's word. */
export const ADDRESS = 6;

/** An escape or an entity of Markdown that stands for one character. */
const ESCAPED = /\\([!-/:-@[-`{-~])|&(?:#([0-9]{1,7})|#x([0-9a-f]{1,6})|(num|commat|sol|colon|period|lowbar));/giu;
const NAMED: Readonly<Record<string, string>> = { num: "#", commat: "@", sol: "/", colon: ":", period: ".", lowbar: "_" };

/**
 * What GitHub may act on, in a stretch that holds no blank: the scheme or the
 * `www.` that makes the stretch a link, the host of an address, and the four
 * signs before what they name: `/issues/`, `/pull/` or `/discussions/` and `#`
 * and `GH-` before a digit, and `@` before a letter or a digit. GitHub reads
 * no `GH-` and no `@` after a letter or a digit of ASCII. After `_` it reads
 * one where the `_` is an emphasis, so it counts here. Without the flag `u`,
 * no sign of another script counts as a letter of ASCII, as `ſ` would for `s`.
 */
const SIGN = /(?<scheme>(?:https?|ftp):)(?=\/\/)|(?<www>w)(?=ww\.)|\/\/(?<host>[^/@#]+)(?=\/)|(?<address>\/(?:issues|pull|discussions)\/)(?=[0-9])|#(?=[0-9])|(?<![a-z0-9])(?:GH-(?=[0-9])|@(?=[a-z0-9]))/gi;

const REPOSITORY = "[\\p{L}\\p{N}_.-]+/[\\p{L}\\p{N}_.-]+";
/** An issue's number. GitHub has none that begins with a zero. */
const NUMBER = "[1-9][0-9]{0,9}";
/** A closing word that is part of no longer word. */
const CLOSING_WORD = "(?<![\\p{L}\\p{N}_])(?:close[sd]?|fix(?:e[sd])?|resolve[sd]?)";
/**
 * A closing word, a colon or none, blanks, and the reference GitHub reads after them:
 * `#12` or `owner/name#12`, whose repository is `named`, `GH-12`, or an
 * issue's address on `github.com`, whose repository is `of` and which may be a
 * link's target behind `link`, the link's words in their brackets. The address
 * may go on behind the number, which its reader asks. No end of a line stands
 * inside one.
 */
export const CLOSING = new RegExp(
  `${CLOSING_WORD}:?[ \\t]+(?:(?:(?<named>${REPOSITORY})?#|GH-)(?<number>${NUMBER})(?![\\p{L}\\p{N}_])|(?<link>\\[[^[\\]\\n]*\\]\\()?https://github\\.com/(?<of>${REPOSITORY})/issues/(?<issue>${NUMBER}))`,
  "giu",
);

/**
 * The same in a commit's message, which is no Markdown: a line's end may
 * stand between the word and the reference, and an address may be a pull
 * request's and go on with an anchor or a query, up to the punctuation of the
 * sentence around it. No bracket, no quote and no backtick may stand before
 * the reference. Run over 982 public commits on 2026-12-28, it finds each
 * closing word that GitHub's own drawing of them marks, and besides them only
 * some before a reference it draws no link for. A host of any name counts,
 * since the server may be another than `github.com`.
 */
const CLOSING_IN_MESSAGE = new RegExp(
  `${CLOSING_WORD}(?::\\s*|\\s+)(?<reference>(?:(?<named>${REPOSITORY})?#|GH-)(?<number>${NUMBER})(?![\\p{L}\\p{N}_])|https://[^\\s/]+/(?<of>${REPOSITORY})/(?:issues|pull)/(?<issue>${NUMBER})(?![\\p{L}\\p{N}_]|/[\\p{L}\\p{N}_])(?:[/?#](?:[^\\s<>()\`]*[^\\s<>()\`.,:;!?'"*])?)?)`,
  "giu",
);
/** A person or a team named in a title, or a package's scope, which GitHub reads as one. */
const MENTION = /(?<![a-z0-9])@[a-z0-9][a-z0-9-]*(?:\/[a-z0-9][a-z0-9._-]*)?/gi;
/** A code span of a title, from its first backtick to its last. */
const SPAN = /(?<!`)(`+)(?!`)[\s\S]*?(?<!`)\1(?!`)/gu;

/** What `scan` stops at: an escape, a run of backticks, what opens a tag, a bracket, an address, a cell's or a line's end. */
const STOP = /\\[^\n]|`+|<|!?\[|\]|:\/\/|www\.|\||\n/giu;
/** The rest of a bare address, as GitHub's renderer takes it. */
const BARE = /[^\s<]*/uy;
/** A bare address, up to the punctuation that GitHub leaves behind its link, or a mention or the end of a mail address with whatever stands behind it. */
const LINKED = /(?:(?:https?|ftp)?:\/\/|www\.)(?:[^\s<]*[^\s<?!.,:;*_~'")])?|@[^\s<]*/giu;
const LINK_TARGET = /\]\(\s*(?:<(?:[^<>\n\\]|\\.)*>|(?:[^\s()<\\]|\\.)(?:[^\s()\\]|\\.|\((?:[^\s()\\]|\\.)*\))*)?(?:\s+(?:"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\((?:[^()\\]|\\.)*\)))?\s*\)/uy;
const ANGLED = /<[a-zA-Z][a-zA-Z0-9.+-]{1,31}:[^<>\s]*>/uy;
/** A tag as Markdown reads one, whose blanks are those of ASCII. */
const TAG = "<(?:[a-zA-Z][a-zA-Z0-9-]*(?:[ \\t\\n\\v\\f\\r]+[a-zA-Z_:][\\w.:-]*(?:[ \\t\\n\\v\\f\\r]*=[ \\t\\n\\v\\f\\r]*(?:[^ \\t\\n\\v\\f\\r\"'=<>`]+|'[^']*'|\"[^\"]*\"))?)*[ \\t\\n\\v\\f\\r]*/?|/[a-zA-Z][a-zA-Z0-9-]*[ \\t\\n\\v\\f\\r]*)>";
const TAG_HERE = new RegExp(TAG, "uy");
/**
 * What a block of HTML is read for, each up to the end HTML itself gives it: a
 * comment, a declaration, which ends at its first `>`, and a tag, which ends
 * at the first `>` outside a quoted value, whatever its name and its
 * attributes hold. A value is quoted where its quote stands right behind the
 * `=`. The last alternative is one of these whose end the block does not hold.
 * No part of a tag can be read in two ways, so one with no end takes no longer.
 * HTML knows five blanks, and `\\s` stands for them here.
 */
const HTML = new RegExp(
  "<!--(?:-?>|[^]*?--!?>)|<(?:!(?!--)|\\?|/(?![a-zA-Z]))[^>]*>|</?[a-zA-Z][^\\s/>]*(?![^\\s/>])(?:[\\s/]|[^\\s/>][^\\s/>=]*(?![^\\s/>=])(?:(?![\\s]*=)|[\\s]*=[\\s]*(?:\"[^\"]*\"|'[^']*'|[^\\s\"'>][^\\s>]*(?![^\\s>])|(?=>))))*>|<[a-zA-Z/!?]".replaceAll("\\s", "\\t\\n\\f\\r "),
  "gu",
);
/** What the renderer may link in a formula once it took the markup out: a `#`, an `@`, `//` or `GH-`, with the signs of bold and struck text in it, a tag, an image or a comment, any of which may part a sign from its number. A `MARK` is none. */
const IN_FORMULA = new RegExp(`${MARK}|(?<named>[#@]|/(?:\\*\\*|__|~)*/|g(?:\\*\\*|__|~)*h(?:\\*\\*|__|~)*-(?:\\*\\*|__|~)*[0-9]|!\\[|<!|${TAG})`, "giu");
/** The last of a run of `$` that may open a formula, right behind another `$` or behind one that markup follows, which the renderer may take out, but for a `MARK`. The look behind it stands after it, so that it is taken at a `$` alone. */
const FORMULA = new RegExp(`\\$(?!\\$)(?<=\\$(?:(?!${MARK})[*_~<!][^$]*)?\\$)`, "gu");
/** A line that says what the words between brackets link to. One with a `^` is a footnote. */
const DEFINITION = /^\[(?!\^)(?=[^\]]*[^\s\]])(?:[^[\]\\]|\\.)+\]:[ \t]*(?:<[^<>]*>|[^\s<]\S*)(?:[ \t]+(?:"[^"\\]*"|'[^'\\]*'|\([^()\\]*\)))?[ \t]*$/u;
/** The line under a table's head. */
const DELIMITERS = /^(?=[^\n]*[|:])[ \t>]*(?:\|[ \t]*)?:?-+:?[ \t]*(?:\|[ \t]*:?-+:?[ \t]*)*\|?[ \t]*$/mu;
/** What opens a footnote's note, behind the marks of a quote and a list, with its label. */
const FOOTNOTE = /^[ \t>*+\d.)-]*\[\^([^[\]\n]+)\]:/gmu;
/** Brackets whose words open with a `^`, over the lines of a paragraph, with brackets inside them or none: the renderer reads a footnote's label there. */
const LABEL = /\[\^((?:[^[\]\n]|\n(?![ \t]*\n)|\[[^[\]\n]*\])+)\]/gu;

/** The text as a reader of Markdown reads its characters outside code, an escape or an entity as what it stands for, with the place in the text of each. */
function read(text: string): { characters: string; at: number[] } {
  const parts: string[] = [];
  const at: number[] = [];
  let from = 0;
  const upTo = (to: number): void => {
    parts.push(text.slice(from, to));
    for (let place = from; place < to; place += 1) at.push(place);
  };
  for (const found of text.matchAll(ESCAPED)) {
    const [whole, escaped, decimal, hexadecimal, named = ""] = found;
    const code = decimal !== undefined ? Number.parseInt(decimal, 10) : Number.parseInt(hexadecimal ?? "", 16);
    const character = escaped ?? NAMED[named] ?? (code > 0 && code <= 0x10ffff ? String.fromCodePoint(code) : undefined);
    if (character === undefined) continue;
    upTo(found.index);
    parts.push(character);
    for (let unit = 0; unit < character.length; unit += 1) at.push(found.index);
    from = found.index + whole.length;
  }
  upTo(text.length);
  at.push(text.length);
  return { characters: parts.join(""), at };
}

/** An open bracket: where it stands, where its line ends, and whether it opens an image. */
interface Bracket {
  from: number;
  end: number;
  image: boolean;
}

/** The index of the next `mark` in the text at `from` or below, or the text's length, for calls whose `from` never falls. */
function ahead(text: string, mark: string): (from: number) => number {
  let found = -1;
  return (from) => {
    if (found < from) found = text.indexOf(mark, from);
    if (found === -1) found = text.length;
    return found;
  };
}

/** What `pattern`, which is sticky, matches of the text at `from`, or null. */
function here(pattern: RegExp, text: string, from: number): string | null {
  pattern.lastIndex = from;
  return pattern.exec(text)?.[0] ?? null;
}

/** What one reading of a text gathers: the place of each character, the stretches that are in doubt whatever stands in them, and each tag and comment, by where it stands. `defines` says whether the text may define a link's target or a footnote apart from it. */
interface Reading {
  defines: boolean;
  places: Uint8Array;
  doubts: { from: number; to: number }[];
  tags: { from: number; tag: string }[];
}

/**
 * Writes into `places` what each character of one paragraph or heading, whose
 * text `own` stands at `from`, stands in. `sure` is false where nothing in it is
 * certain. A code span, a tag or a target that crosses the end of a line, or
 * of a cell where the paragraph may be a table, is not certain, and nor is any
 * code below it, since another reading ends it there and pairs the backticks
 * that follow another way. The prose below it is certain where the paragraph
 * can be no table, since a line's end alone parts no code span.
 */
function scan(own: string, from: number, { defines, places, doubts, tags }: Reading, sure: boolean): void {
  const table = DELIMITERS.test(own);
  const lineEnd = ahead(own, "\n");
  const commentEnd = ahead(own, "-->");
  // A bar behind a backslash ends no cell.
  const crosses = (start: number, end: number): boolean => (table ? /\n|(?<!\\)\|/u : /\n/u).test(own.slice(start, end));
  const paint = (start: number, end: number, place: number): void => void places.fill(place, from + start, from + end);
  const doubt = (start: number, end: number): void => void doubts.push({ from: from + start, to: from + end });
  // A footnote nothing points to is not drawn.
  if (!sure || own.search(FOOTNOTE) !== -1) doubt(0, own.length);
  // Whether a closing word in a formula closes is not known.
  const formula = own.indexOf("$$");
  if (formula !== -1) doubt(formula, own.lastIndexOf("$$"));
  let at = 0;
  // The definitions a paragraph opens with.
  while (at < own.length) {
    const line = own.slice(at, lineEnd(at));
    const marks = containerOf(line).length;
    if (!DEFINITION.test(line.slice(marks).trimEnd())) break;
    paint(at + line.indexOf("]:", marks) + 2, at + line.length, sure ? TARGET : UNSURE_TARGET);
    doubt(at, at + line.length);
    at += line.length + 1;
  }
  // Where each run of backticks stands, by its length, the first at the end of its list.
  const runs = new Map<number, number[]>();
  for (const { index, 0: run } of [...own.matchAll(/`+/gu)].reverse()) {
    const same = runs.get(run.length);
    if (same === undefined) runs.set(run.length, [index]);
    else same.push(index);
  }
  let brackets: Bracket[] = [];
  // How many of the open brackets, from the first, hold a link already, so that none but an image's opens another.
  let holding = 0;
  // How far the bare addresses read so far reach.
  let addressed = 0;
  for (;;) {
    STOP.lastIndex = at;
    const found = STOP.exec(own);
    if (found === null) return;
    const [stop] = found;
    const start = found.index;
    at = start + stop.length;
    if (stop.startsWith("`")) {
      const same = runs.get(stop.length) ?? [];
      while ((same.at(-1) ?? own.length) < at) same.pop();
      const end = same.at(-1);
      if (end === undefined) continue;
      at = end + stop.length;
      const crossed = crosses(start, end);
      if (crossed) sure = false;
      if (sure && own[start - 1] !== "$") paint(start, at, KEPT);
      else doubt(start, crossed && table ? own.length : at);
    } else if (stop === "\n" || stop === "|") {
      // A link's words may run over a line's end, but for a table's.
      if (!table) continue;
      brackets = [];
      holding = 0;
      // A row that opens HTML ends the table, and the backticks below it are text.
      if (stop === "\n" && /^[ \t>]*</u.test(own.slice(at, at + MARKS))) {
        sure = false;
        doubt(at, own.length);
      }
    } else if (stop === "<") {
      const angled = here(ANGLED, own, start);
      const tag = angled ?? here(TAG_HERE, own, start);
      if (tag === null) {
        const comment = own.startsWith("<!--", start) && commentEnd(start + 4) < own.length;
        // In a paragraph, what is no tag of Markdown is text, but for a comment and a declaration.
        if (!/^<[!?]/u.test(own.slice(start, start + 2))) continue;
        sure = false;
        if (comment) at = commentEnd(start + 4) + 3;
        doubt(start, comment && !(table && crosses(start, at)) ? at : own.length);
        continue;
      }
      at = start + tag.length;
      const crossed = crosses(start, at);
      if (crossed) sure = false;
      if (crossed && table) doubt(start, own.length);
      if (angled === null) tags.push({ from: from + start, tag });
      paint(start, at, angled !== null && !crossed ? AUTOLINK : sure ? TARGET : UNSURE_TARGET);
    } else if (stop.endsWith("[")) brackets.push({ from: start, end: lineEnd(start), image: stop.startsWith("!") });
    else if (stop === "]") {
      const bracket = brackets.pop();
      const open = bracket !== undefined && (bracket.image || brackets.length >= holding);
      holding = Math.min(holding, brackets.length);
      const target = here(LINK_TARGET, own, start);
      // No link holds another, so the brackets around one open none.
      if (bracket?.image !== true && (defines || own[at] === "(")) holding = brackets.length;
      // GitHub reads no reference in a link's words.
      if (bracket !== undefined && (defines || own[at] === "(")) doubt(bracket.from + 1, start);
      if (target === null) continue;
      at = start + target.length;
      const links = open && sure && bracket.end > start && !crosses(start, at);
      paint(start + 1, at, links ? TARGET : UNSURE_TARGET);
      if (links && bracket.image) paint(bracket.from, start, KEPT);
    } else if (!stop.startsWith("\\") && start >= addressed) {
      const address = here(BARE, own, at) ?? "";
      if (address.includes("`")) {
        sure = false;
        doubt(start, own.length);
      }
      addressed = at + address.length;
    }
  }
}

/** Whether a fence holds its lines as code whatever stands below the text: it closes, and it is no formula. */
function isCode(node: Node): boolean {
  const [[first], [last]] = node.sourcepos;
  return last - first > (node.literal ?? "").split("\n").length - 1 && (node.info ?? "").trim().split(/\s/u, 1)[0]?.toLowerCase() !== "math";
}

/** The stretches of a text that stand in a `<code>`, a `<pre>`, an `<a>` or a `<video>` of its HTML, where GitHub reads no reference, each to the tag that ends it, or to the text's end. */
function unreadIn(tags: Reading["tags"], end: number): Reading["doubts"] {
  const found: Reading["doubts"] = [];
  const open = new Map<string, { from: number; depth: number }>();
  for (const { from, tag } of tags) {
    const [, closes, name = ""] = /^<(\/?)(code|pre|a|video)(?=[\s/>])/iu.exec(tag) ?? [];
    if (closes === undefined) continue;
    const element = open.get(name.toLowerCase());
    if (closes === "") open.set(name.toLowerCase(), { from: element?.from ?? from, depth: (element?.depth ?? 0) + 1 });
    else if (element !== undefined && element.depth > 1) element.depth -= 1;
    else if (element !== undefined) {
      found.push({ from: element.from, to: from });
      open.delete(name.toLowerCase());
    }
  }
  return [...found, ...[...open.values()].map(({ from }) => ({ from, to: end }))];
}

/**
 * What each character of a text stands in, in time that grows with the text's
 * length: `PROSE` and `KEPT` where the text has no other reading, `ADDRESS`
 * for a bare address and a mention, and `UNSURE` for what may be either.
 *
 * A doubt ends where the thing it is about ends: a span, a tag, a comment, a
 * cell's rest or a block. It runs to the text's end where that end is found
 * nowhere certain, and over the whole text where `MARKS` says so. Each end is
 * read by the rule of the language the thing is of, Markdown or HTML, and not
 * from a list of shapes.
 */
export function placesOf(text: string): Uint8Array {
  const reading: Reading = { defines: text.includes("]:"), places: new Uint8Array(text.length + 1), doubts: [], tags: [] };
  const { places, doubts, tags } = reading;
  // Where a comment or a tag begins that takes in the blocks below its own, or the text's end.
  let unended = text.length;
  const starts = [0, ...[...text.matchAll(/\r\n|\r|\n/gu)].map((end) => end.index + end[0].length)];
  // Blanks behind the last mark open nothing.
  if (starts.some((start, line) => containerOf(text.slice(start, starts[line + 1])).trimEnd().length > MARKS)) scan(text, 0, reading, false);
  else {
    const footnotes = text.search(FOOTNOTE) !== -1;
    const parser = new Parser();
    parser.inlineParser = { parse: () => undefined, parseReference: () => 0 };
    // GitHub reads a declaration of HTML behind a capital alone, and this parser behind any letter.
    const parsed = text.replace(/<!(?=[a-z])/gu, "<.");
    const walker = parser.parse(parsed).walker();
    for (let event = walker.next(); event !== null; event = walker.next()) {
      const { node } = event;
      if (!event.entering) continue;
      const [[first], [last]] = node.sourcepos;
      const from = starts[first - 1] ?? 0;
      const to = starts[last] ?? text.length;
      // The lines of the block as the parser read them, with blanks for the marks of the quotes and lists around it, so that no mark ends a tag and each character keeps its place.
      const lines = (node.literal ?? node._string_content ?? "").split("\n");
      const own = (): string =>
        starts
          .slice(first - 1, last)
          .map((start, line) => {
            const end = starts[first + line];
            const whole = parsed.slice(start, end).replace(/[\r\n]+$/u, "");
            const kept = lines[line]?.trimStart() ?? whole;
            const marks = whole.endsWith(kept) ? whole.length - kept.length : 0;
            return " ".repeat(marks) + text.slice(start + marks, end);
          })
          .join("");
      if (node.type === "paragraph" || node.type === "heading") scan(own(), from, reading, true);
      else if (node.type === "html_block") {
        // What opens with `<?` or `<!`, but for a comment, which GitHub does not draw.
        if ([3, 4, 5].includes(node._htmlBlockType ?? 0)) doubts.push({ from, to });
        for (const { index, 0: tag } of own().matchAll(HTML)) {
          const start = from + index;
          const end = start + tag.length;
          if (!tag.endsWith(">")) {
            // What the renderer makes of the blocks below decides where it ends, so nothing below it is certain.
            doubts.push({ from: start, to: text.length });
            unended = Math.min(unended, start);
            break;
          }
          places.fill(TARGET, start, end);
          tags.push({ from: start, tag });
        }
      } else if (node.type === "code_block") {
        if (node._isFenced ? isCode(node) : !footnotes) places.fill(KEPT, from, to);
        else doubts.push({ from, to });
      }
    }
  }
  // GitHub reads no closing word in a link's words, and a bare address, a mention and a mail address are links. One that stands in no prose is none.
  const prose = text.replace(/[\s\S]/gu, (character, index: number) => (places[index] === PROSE ? character : " ".repeat(character.length)));
  for (const { index, 0: link } of prose.matchAll(LINKED)) places.fill(ADDRESS, index, index + link.length);
  // How many of the doubts open and end at each character, so that many that overlap cost no more than one.
  const turns = new Int32Array(text.length + 1);
  for (const { from, to } of [...doubts, ...unreadIn(tags, text.length)]) {
    turns[from] = (turns[from] ?? 0) + 1;
    turns[to] = (turns[to] ?? 0) - 1;
  }
  let depth = 0;
  for (const [index, turn] of turns.entries()) {
    depth += turn;
    if (depth > 0 && places[index] === PROSE) places[index] = UNSURE;
    // A quote of a tag below it may be the one that ends it.
    if (index >= unended && places[index] === TARGET) places[index] = UNSURE_TARGET;
  }
  return places;
}

/** Where `MARK` stops a formula: right behind the `$` that open it, where the text up to the next `$$` holds what `IN_FORMULA` names and opens with no `MARK`. */
function openings(characters: string): number[] {
  const end = ahead(characters, "$$");
  const held = [...characters.matchAll(IN_FORMULA)].filter(({ groups = {} }) => groups.named !== undefined).map(({ index }) => index);
  let next = 0;
  return [...characters.matchAll(FORMULA)].map(({ index }) => index + 1).filter((from) => {
    while ((held[next] ?? characters.length) < from) next += 1;
    return (held[next] ?? characters.length) < end(from) && !characters.startsWith(MARK, from);
  });
}

/** A closing word before a reference: the words as they stand, from the closing word to the reference's end, the reference with the place in the text it begins at, and the issue or the pull request it names, by its repository as `<owner>/<name>` and its number. */
export interface Closing {
  words: string;
  reference: string;
  at: number;
  repository: string;
  number: number;
}

/**
 * Each closing word before a reference in a commit's message or a title, in
 * its order (H4). `repository` is the one a reference that names none is of.
 * A message is no Markdown, so a backtick around the words changes nothing,
 * and one right before the reference parts the two. Where it is not certain
 * that GitHub closes, as over an empty line or by an address on a host that
 * is no GitHub, the words are given: a person who reads one line too many
 * loses less than one whose issue closed unseen.
 */
export function closingsOf(message: string, repository: string): Closing[] {
  return [...message.matchAll(CLOSING_IN_MESSAGE)].map(({ index, 0: words, groups = {} }) => {
    const { reference = "", named, of, number, issue } = groups;
    return { words, reference, at: index + words.length - reference.length, repository: named ?? of ?? repository, number: Number(number ?? issue) };
  });
}

/** An issue as one text that is the same however its repository's name is cased: `owner/name#12`. */
export function issueName({ repository, number }: Pick<Closing, "repository" | "number">): string {
  return `${repository.toLowerCase()}#${String(number)}`;
}

/**
 * A commit's message written so that it closes no issue but those `kept`
 * names, each as `issueName` gives it (H2): the reference after a closing
 * word stands in backticks, where GitHub reads none, though the two stand in
 * backticks already, as a pull request's body quotes a commit's words.
 * `repository` is the one a reference that names none is of. A reference with
 * no closing word before it stays, and so does a mention, since GitHub
 * notifies nobody by a commit. Given its own result, it gives it back.
 */
export function quietMessage(message: string, repository: string, kept: ReadonlySet<string>): string {
  let quiet = "";
  let from = 0;
  for (const closing of closingsOf(message, repository)) {
    if (kept.has(issueName(closing))) continue;
    const { at, reference } = closing;
    quiet += `${message.slice(from, at)}\`${reference}\``;
    from = at + reference.length;
  }
  return quiet + message.slice(from);
}

/**
 * A title written so that it closes nothing once it is a merge's message,
 * and notifies nobody (H2): `quietMessage` of it with no issue kept, and each
 * mention outside a code span in backticks. A reference with no
 * closing word before it stays, as `release-note.ts` reads one at a subject's
 * end. The fence of a mention is longer than any backtick that opens no span
 * before it, which would pair with it. Given its own result, it gives it back.
 */
export function quietTitle(title: string): string {
  const quiet = quietMessage(title, "", new Set());
  const prose = quiet.split(SPAN).filter((_, index) => index % 2 === 0);
  const spans = [...quiet.matchAll(SPAN)].map(([span]) => span);
  const fence = "`".repeat(Math.max(0, ...prose.flatMap((text) => [...text.matchAll(/`+/gu)].map(([run]) => run.length))) + 1);
  return prose.map((text, index) => `${text.replace(MENTION, (mention) => `${fence}${mention}${fence}`)}${spans[index] ?? ""}`).join("");
}

/**
 * A role's text in Markdown, written so that nothing in it closes, refers to
 * or notifies anything on GitHub, and so that it reads as before.
 *
 * - In prose, `MARK` stands after the `#`, the `GH-` or the `@`, and before
 *   the number of an issue's address. The scheme of the address around it is
 *   parted too, or its first part would stay a link to another page. So the
 *   address is a link no more, and one between `<` and `>` loses those two.
 * - A formula between `$$` and `$$` that may name an issue or a person once
 *   its markup is taken out opens with `MARK`, so it is drawn as its text.
 * - In the label of a footnote, `LABEL_MARK` stands in the place of `MARK`.
 *   Brackets that open with a `^` and have no note take `MARK` before it too.
 * - As a link's target or in a tag, the address of an issue names `REDIRECT`
 *   in the place of `github.com`, and with any other host the first digit of
 *   its number is percent-encoded. It leads where it led.
 * - Certain code, an image's words and every other target and tag stay byte
 *   for byte.
 *
 * Given its own result, it gives it back.
 */
export function quietText(text: string): string {
  const { characters, at } = read(text);
  const places = placesOf(text);
  const edits = new Map<number, { to: number; by: string }>();
  const place = (index: number): number => at[index] ?? text.length;
  // -1 in a label that has a note. In one that has none, which is drawn as it stands, the place of its `^`: the renderer drops what stands behind the first tag in what it reads as a label, and reads none where one stands before the `^`.
  const labels = new Int32Array(text.length);
  // A label holds no blank, and a note in code is none.
  const notes = new Set([...text.matchAll(FOOTNOTE)].filter(({ index, 0: opening, 1: label = "" }) => !/\s/u.test(label) && places[index + opening.length - 1] !== KEPT).map(([, label = ""]) => label.toLowerCase()));
  for (const { index, 0: whole, 1: label = "" } of text.matchAll(LABEL)) labels.fill(notes.has(label.toLowerCase()) ? -1 : index + 1, index, index + whole.length);
  const mark = (index: number): void => {
    const label = labels[index] ?? 0;
    edits.set(index, { to: index, by: label < 0 ? LABEL_MARK : MARK });
    if (label > 0) edits.set(label, { to: label, by: MARK });
  };
  openings(characters).forEach((opening) => {
    const stands = places[place(opening - 1)];
    if (stands !== KEPT && stands !== TARGET && stands !== UNSURE_TARGET && stands !== AUTOLINK) mark(place(opening));
  });
  for (const stretch of characters.matchAll(/[^\s<>]+/gu)) {
    /** The places after each scheme that is not parted yet, and the host of the address read last. */
    let schemes: number[] = [];
    let host: { from: number; to: number; name: string } | null = null;
    /** The signs an address between `<` and `>` holds, which are live once it is a link no more. */
    const held: number[] = [];
    let parts = false;
    for (const { index, 0: sign, groups = {} } of stretch[0].matchAll(SIGN)) {
      const from = place(stretch.index + index);
      const after = stretch.index + index + sign.length;
      const stands = places[from];
      if (groups.scheme !== undefined || groups.www !== undefined) {
        if (stands === AUTOLINK) held.push(place(after));
        else if (stands !== KEPT && stands !== TARGET) schemes.push(place(after));
      } else if (groups.host !== undefined) host = { from: place(after - groups.host.length), to: place(after), name: groups.host.toLowerCase() };
      else if (stands === KEPT || (groups.address !== undefined && host?.name === REDIRECT)) continue;
      else if (groups.address !== undefined && (stands === TARGET || stands === UNSURE_TARGET)) {
        if (host !== null && /^(?:www\.)?github\.com$/u.test(host.name)) edits.set(host.from, { to: host.to, by: REDIRECT });
        else edits.set(place(after), { to: place(after + 1), by: `%3${characters.charAt(after)}` });
      } else if (stands === AUTOLINK) {
        held.push(place(after));
        parts ||= groups.address !== undefined;
      } else if (stands !== TARGET) {
        for (const each of [...schemes, place(after)]) mark(each);
        schemes = [];
      }
    }
    if (!parts) continue;
    const open = text.lastIndexOf("<", held[0]);
    const close = text.indexOf(">", held[0]);
    // The address read as prose, where each of these would be a mark of Markdown.
    for (const { index } of text.slice(open, close).matchAll(/[*_`~[\]\\&]/gu)) edits.set(open + index, { to: open + index, by: "\\" });
    for (const each of [open, close]) edits.set(each, { to: each + 1, by: "" });
    for (const each of held) mark(each);
  }
  let quiet = "";
  let from = 0;
  for (const [start, { to, by }] of [...edits].sort(([one], [other]) => one - other)) {
    quiet += text.slice(from, start) + by;
    from = to;
  }
  return quiet + text.slice(from);
}
