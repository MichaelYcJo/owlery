// What `answer-blocks.ts` uses of the package `commonmark`, which ships no
// types. The members under an underscore, `blocks`, `blockStarts` and
// `inlineParser` are the package's own and not its documented interface, so
// `package.json` pins its version whole, and the cases of
// `test/answer-blocks.test.ts` hold what the module takes from them.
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
  }

  /** Whether a line opens a block: 0 where it does not, 1 for a block that holds blocks, 2 for one that holds lines. */
  export type BlockStart = (parser: Parser, container: Node) => 0 | 1 | 2;

  export class Parser {
    parse(text: string): Node;
    blocks: Record<string, BlockRule>;
    blockStarts: BlockStart[];
    inlineParser: { parse: (block: Node) => void; parseReference: (text: string, references: unknown) => number };
    currentLine: string;
    lineNumber: number;
    offset: number;
    nextNonspace: number;
    indented: boolean;
    closeUnmatchedBlocks(): void;
    addChild(type: string, offset: number): Node;
    advanceOffset(count: number, columns?: boolean): void;
  }
}
