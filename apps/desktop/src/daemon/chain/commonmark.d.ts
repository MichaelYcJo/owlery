// What `answer-blocks.ts` and `../quiet-text.ts` use of the package
// `commonmark`, which ships no types. The members under an underscore,
// `blocks`, `blockStarts`, `lineNumber` and `inlineParser` are the package's
// own and not its documented interface, so `package.json` pins its version
// whole, and the cases of `test/answer-blocks.test.ts` and
// `test/quiet-text.test.ts` hold what the two modules take from them.
declare module "commonmark" {
  export interface Node {
    type: string;
    parent: Node | null;
    /** The 1-based line and column a block opens at, then those it ends at. */
    sourcepos: [[number, number], [number, number]];
    /** A code block's or an HTML block's own lines, without the marks of the list and the quote around them. */
    literal: string | null;
    /** A fence's info string. */
    info: string | null;
    walker: () => { next: () => { entering: boolean; node: Node } | null };
    _isFenced: boolean;
    _fenceChar: string | null;
    _fenceLength: number;
    /** The kind of an HTML block, 1 to 7, as the specification numbers them. */
    _htmlBlockType?: number;
    /** An open block's lines so far. A fence's first is its info string. */
    _string_content: string | null;
  }

  /** What one kind of block does with a line below its first: 0 where the line is the block's, 1 where the block ended above it, 2 where the line closed it. */
  export interface BlockRule {
    continue: (parser: Parser, block: Node) => 0 | 1 | 2;
    /** What it does with a block that ended, before its lines are taken from it. */
    finalize: (parser: Parser, block: Node) => void;
  }

  export class Parser {
    parse(text: string): Node;
    blocks: Record<string, BlockRule>;
    inlineParser: { parse: (block: Node) => void; parseReference: (text: string, references: unknown) => number };
    lineNumber: number;
    /** The block the last line stands in. */
    tip: Node;
    /** What opens a block at a line, each 0 where it opens none. */
    blockStarts: ((parser: Parser, container: Node) => 0 | 1 | 2)[];
  }
}
