// The issues a work item's build waits for: the one `aicd` block of its
// `frame/plan.md` whose line opens with `build-after:`
// (`record-blocks.ts#PREREQUISITES_BLOCK`). The framer writes it, and the
// daemon writes its line again where a person takes an issue out of it in the
// work item's view (`withoutPrerequisites`). It says
// that no build stage of the work item starts before the work of each issue is
// in the work item's base, whoever did it (`prerequisite-hold.ts`). The frame's commit
// reads it before it commits the plan (`stages-before-build.ts#recordFrame`),
// and the hold before a build reads it at the head
// (`prerequisite-hold.ts`). No other part of the plan is read for it: a block
// of another kind, an HTML comment, a fence the walk cannot place and a fence
// that never closes are left to the readers of the plan's other parts, and a
// block inside another fence is no block. The walk reads the opener of a fence
// that never closes as an ordinary line (`markdown-walk.ts#walk`), so a block
// under it is read.
//
// It reads no file and writes none: the caller reads the text.
import { gfmLines, stripped } from "./markdown-walk";
import { rewritten } from "./decision-record-text";
import { PREREQUISITES_BLOCK, field, read } from "./record-blocks";

/** The key the block's one line opens with. */
export const BUILD_AFTER = "build-after:";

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

/**
 * The issues the plan's block names, in the block's order, and none where the
 * block reads `build-after: none` or the plan holds no such block, as a plan a
 * framer of an earlier build wrote holds none. A block is the plan's where
 * the first line inside its `aicd` fence opens with `build-after:`. It throws
 * a `PrerequisitesUnread` with the line where such a block does not read as
 * `PREREQUISITES_BLOCK` gives it, where a second one stands, and where the
 * block names `own`, the issue of the work item's own `issue.md`, which a
 * work item made from its name alone does not hold.
 */
export function readPrerequisites(text: string, own: number | null = null): number[] {
  const lines = gfmLines(text);
  const got = read(text, [PREREQUISITES_BLOCK]);
  // A refusal is the block's where it refused a block whose first line opens with the key; the reader names that block by its opener's line.
  const refused = got.refusals.find(({ block }) => block !== null && stripped(lines[block] ?? "").startsWith(BUILD_AFTER));
  if (refused !== undefined) throw new PrerequisitesUnread(refused.line, refused.why);
  const [block, second] = got.blocks;
  if (second !== undefined) throw new PrerequisitesUnread(second.line, `a second \`${BUILD_AFTER}\` block, where the plan holds one and the first stands at line ${String(block?.line ?? 0)}`);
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
