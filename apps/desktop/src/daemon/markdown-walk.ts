// The walk over a markdown text: its lines as GFM ends them, and which of
// them stand inside a fenced code block or an HTML comment block, and where
// the walk cannot say. It is a port of `pr-check/lib/blocks.py#walk` and of
// its line split, so the daemon and the pull request check, which runs in
// Python on GitHub, read the same lines as hidden. `test/markdown-walk.test.ts`
// hands one set of texts to both walks and compares what they return. A change
// to the walk is a change to both, with a text for it in that case.
//
// The readers of tables go through this walk. A record's `aicd` blocks have a
// rule of their own (`record-lines.ts`), which reads Python's white-space list
// and some of the patterns below from here.
//
// It reads no file and imports nothing, so a test and the daemon read alike.

/** What opens an HTML comment, as a comment block's first line or inline. */
export const COMMENT_OPENER = "<!--";
export const COMMENT_CLOSER = "-->";

/**
 * The characters Python's `str.strip`, `str.split` and `\s` take as white
 * space. JavaScript's own list differs: it holds U+FEFF, and lacks U+001C to
 * U+001F and U+0085. The Python reader decides a blank line, the first word
 * of a fence's info string and the shape of a value by this list, so this
 * module spells it out and uses neither `trim` nor `\s`.
 */
export const SPACE = "\\t\\n\\x0b\\x0c\\r\\x1c-\\x1f \\x85\\xa0\\u1680\\u2000-\\u200a\\u2028\\u2029\\u202f\\u205f\\u3000";
/** One character that is no white space, for a value's shape. */
export const NOT_SPACE = `[^${SPACE}]`;
const LEADING_SPACE = new RegExp(`^[${SPACE}]+`, "u");
const TRAILING_SPACE = new RegExp(`[${SPACE}]+$`, "u");
/** A run of white space, to split a text into words as Python's `str.split` does. */
export const SPACES = new RegExp(`[${SPACE}]+`, "u");

/** The text without the white space at its start, as Python's `str.lstrip` gives it. */
export const leftStripped = (text: string): string => text.replace(LEADING_SPACE, "");
/** The text without the white space at its end, as Python's `str.rstrip` gives it. */
export const rightStripped = (text: string): string => text.replace(TRAILING_SPACE, "");
/** The text without the white space at its two ends, as Python's `str.strip` gives it. */
export const stripped = (text: string): string => rightStripped(leftStripped(text));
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
export function containerOf(line: string): string {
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
export function leavesOpen(text: string): boolean {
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
  // The last line of a fence behind indentation alone that the walk steps over, uncertain, and does not pair.
  let nestedEnd = -1;
  let index = 0;
  while (index < count) {
    const line = lines[index] ?? "";
    const prefix = containerOf(line);
    const rest = line.slice(prefix.length);
    if (index > nestedEnd && prefix !== "" && FENCE_RUN.test(rest)) {
      // A fence opener behind spaces alone, such as one in a list item, whose
      // closer stands below behind the same spaces, with no line between less
      // indented and none that closes it at another indentation: whatever
      // container holds it, nothing between it and that closer opens a block
      // at the top level or reaches past the closer, so the walk steps over
      // them, uncertain, and pairs the fences below as it pairs any.
      const width = /^ */u.exec(line)?.[0].length ?? 0;
      const opener = width === prefix.length ? fenceOpener(rest) : null;
      let end = -1;
      for (let below = index + 1; opener !== null && below < count; below += 1) {
        const other = lines[below] ?? "";
        if (withoutBlanks(other) === "") continue;
        if (!other.startsWith(" ".repeat(width))) break;
        const bare = other.replace(/^[ \t]+/u, "");
        if (!fenceCloses(bare, opener)) continue;
        if (other.slice(width) === bare && !notSpacesAfterTheRun(bare)) end = below;
        break;
      }
      if (end === -1) {
        allFrom = index;
        break;
      }
      nestedEnd = end;
    }
    if (index > nestedEnd && ((prefix !== "" && BLOCK_LOOKING.test(rest)) || (prefix === "" && OTHER_HTML.test(rest) && !rest.startsWith(COMMENT_OPENER)))) {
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
    if (index <= nestedEnd) uncertain[index] = true;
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
