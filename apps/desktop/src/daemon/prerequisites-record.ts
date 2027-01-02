// The issues a work item's build waits for: the one `aicd` block of its
// `frame/plan.md` whose line opens with `build-after:`
// (`record-blocks.ts#PREREQUISITES_BLOCK`). The framer writes it, and the
// daemon writes its line again where a person takes an issue out of it in the
// work item's view (`withoutPrerequisites`). It says
// that no build stage of the work item starts before the work of each issue is
// in the work item's base, whoever did it (`prerequisite-hold.ts`). The frame's commit
// reads it before it commits the plan (`stages-before-build.ts#recordFrame`),
// and the hold before a build reads it at the head
// (`prerequisite-hold.ts`).
//
// The block is read as the records' blocks are (`record-blocks.ts#read`), so
// one behind a list's mark, or one it refuses for where it stands, is passed
// by. Such a block that names work is refused with its line, since the build would start
// without that work and nobody would hear of it. It is looked for as the
// blocks of a stage's answer are (`chain/answer-blocks.ts`), in the places
// where a line opens one and Markdown shows none too. One that names no work
// stops nothing, and nor does a quotation: a block inside a comment that
// closes, or inside a closed fence that is longer or of the other character.
// But where the records' reader finds that a block may be the record's own
// though Markdown shows none there (`record-lines.ts#RecordLines`), its refusal
// stands: a block in a longer fence where a fence above was closed with another
// length than its own, and one whose opener stands behind words.
// A block of another kind is left to the readers of the plan's other parts.
//
// It reads no file and writes none: the caller reads the text.
import { answerText } from "./chain/answer-blocks";
import { gfmLines, stripped } from "./markdown-walk";
import { rewritten } from "./decision-record-text";
import { type BlocksRead, PREREQUISITES_BLOCK, field, read } from "./record-blocks";

/** The key the block's one line opens with. */
export const BUILD_AFTER = "build-after:";

/** The first line of a block meant to name the plan's prerequisites, however the key is spelt around its colon and in whatever letter case. */
const MEANT = /^build-after\s*:/iu;

/** Where a plan's block stands, for one in a place the reader says nothing of. */
const STANDS = `the plan holds one such block, opened by three backticks and \`aicd\` alone, with each of its lines at the start of a line and outside every list, quote, comment and other fence, and its line opens with \`${BUILD_AFTER}\``;

/** Why a plan's prerequisites are not read: the 1-based line, and why. */
export class PrerequisitesUnread extends Error {
  constructor(
    readonly line: number,
    readonly why: string,
  ) {
    super(`line ${String(line)}: ${why}`);
  }
}

/** The sentence of a plan whose block the reader refuses (`readPrerequisites`), which the frame's commit and the read at the step `build` stop with: the plan's path from the worktree's top, and the line and why. */
export function planUnreadSays(path: string, unread: PrerequisitesUnread): string {
  return `${path} does not name the work its build waits for: ${unread.message}`;
}

/** The lines under an opener, up to the one that ends the block. */
function linesUnder(lines: readonly string[], opener: number): string[] {
  const under = lines.slice(opener);
  const end = under.findIndex((line) => /^ {0,3}`{3,}[ \t]*$/u.test(line));
  return end === -1 ? under : under.slice(0, end);
}

/** The refusal of the first block of the text that names work the build waits for and that `got`, what the plan's reader took, does not hold as read, or null where no such block stands. It says what to change in the reader's own words for an opener it refused, and else where a plan's block stands. A block that reads `none`, that names nothing, or that holds a placeholder between `<` and `>`, as a form does, names no work. */
function passedBy(text: string, got: BlocksRead): PrerequisitesUnread | null {
  const read = new Set(got.blocks.map(({ line }) => line));
  const refused = new Map(got.refusals.map(({ line, why }) => [line, why]));
  const { blocks, openings } = answerText(text);
  const all = gfmLines(text);
  const mayBeOwn = got.refusals.flatMap(({ line, mayBeOwn }) => (mayBeOwn === true ? [{ line, lines: linesUnder(all, line) }] : []));
  for (const { line, lines } of [...blocks, ...openings, ...mayBeOwn].sort((a, b) => a.line - b.line)) {
    const said = lines.join(" ").trim();
    if (read.has(line) || !MEANT.test(said)) continue;
    const names = said.replace(MEANT, "").trim();
    if (names === "" || names === "none" || /^<.*>$/u.test(names)) continue;
    return new PrerequisitesUnread(line, `the block that names it stands where Owlery does not read it, and the build would start without that work: ${refused.get(line) ?? STANDS}`);
  }
  return null;
}

/**
 * The issues the plan's block names, in the block's order, and none where the
 * block reads `build-after: none` or the plan holds no such block, as a plan a
 * framer of an earlier build wrote holds none. A block is the plan's where
 * the first line inside its `aicd` fence opens with `build-after:`. It throws
 * a `PrerequisitesUnread` with the line where such a block does not read as
 * `PREREQUISITES_BLOCK` gives it, where a second one stands, where a block
 * that names such work stands where this reader does not look (`passedBy`),
 * and where the block names `own`, the issue of the work item's own
 * `issue.md`, which a work item made from its name alone does not hold.
 */
export function readPrerequisites(text: string, own: number | null = null): number[] {
  const lines = gfmLines(text);
  const got = read(text, [PREREQUISITES_BLOCK]);
  // A refusal is the block's where it refused the lines of a block whose first line opens with the key; the reader names that block by its opener's line. One refused for where it stands is `passedBy`'s.
  const refused = got.refusals.find(({ block, unplaced }) => unplaced !== true && stripped(lines[block] ?? "").startsWith(BUILD_AFTER));
  if (refused !== undefined) throw new PrerequisitesUnread(refused.line, refused.why);
  const [block, second] = got.blocks;
  if (second !== undefined) throw new PrerequisitesUnread(second.line, `a second \`${BUILD_AFTER}\` block, where the plan holds one and the first stands at line ${String(block?.line ?? 0)}`);
  const passed = passedBy(text, got);
  if (passed !== null) throw passed;
  const named = block === undefined ? undefined : field(block, BUILD_AFTER);
  if (named === undefined || named.value === "none") return [];
  const issues = named.value.split(" ").map((issue) => Number(issue.slice(1)));
  if (own !== null && issues.includes(own)) throw new PrerequisitesUnread(named.line, `the block names #${String(own)}, the work item's own issue, and a work item is not built after itself`);
  return issues;
}

/** The plan's text with the issues given taken out of its block, whose line then names the issues left, in their order, or `none`. Every other line stays as it is, and a plan with no block is given back as it is. It throws what `readPrerequisites` throws. */
export function withoutPrerequisites(text: string, freed: readonly number[]): string {
  const left = readPrerequisites(text).filter((issue) => !freed.includes(issue));
  const [block] = read(text, [PREREQUISITES_BLOCK]).blocks;
  return block === undefined ? text : rewritten(text, block, [[BUILD_AFTER, left.length === 0 ? "none" : left.map((issue) => `#${String(issue)}`).join(" ")]], [PREREQUISITES_BLOCK]);
}
