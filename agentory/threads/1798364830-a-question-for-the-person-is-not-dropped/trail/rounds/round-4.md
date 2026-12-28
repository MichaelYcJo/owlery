# Review round 4: 1798364830-a-question-for-the-person-is-not-dropped

```aicd
target: 8aa9be61a6fa7c1f090cdf22e2347d602e7cbb38, fixes 57190a9c194d2b412a176e4e235860a83bce6dc4..8aa9be61a6fa7c1f090cdf22e2347d602e7cbb38
```

## Findings

### 1. An example in a longer fence is still taken as a real question, step or close, where the example above it shows a block with no closing fence

```aicd
severity: must
kind: handover mismatch
location: `apps/desktop/src/daemon/chain/answer-blocks.ts:160`, `apps/desktop/src/daemon/chain/answer-blocks.ts:186`
evidence: executed `node scripts/test-in-electron.mjs test/unread-blocks.test.ts` with the row below over the target's source: 1 of 50 fails
reopens: round-3#1
```

Why it matters: `parserOf#shownOf`. H1 of the frame and the second *Done when* item of #2059 say that a block in a closed fence longer than its own leaves nothing. An agent that reports a block written with no closing fence shows it in a bare fence of four backticks, and below it shows the mended one in another:

`````markdown
````
```aicd
closes: 1
verdict: rejected
answer: x
````

It should read:

````
```aicd
closes: 1
verdict: rejected
answer: x
```
````
`````

The Markdown is well formed. A line of four backticks can close a block of three, so `shownOf` takes the first fence's own closing line for the shown block's, and the opener of the second fence for a line left over. The second example is then read: it closes finding 1 as rejected, or becomes a step or a question. With the pass's own `closes: 1` beside it, the stage fails because finding 1 is closed twice. The code before the work read neither example, and neither did round 2's target or round 3's change. `57190a9c1` read the second. Few answers are written so. It needs two such fences, the second without a language word, and a shown block with no closer.

What the function should decide by: not whether one more kind of line looks like a closer, but whether the outer fence quotes the block, the question H1 settles and `collect` already asks through `quotes`. A fence that quotes a block ends at its own line whatever the block lacks, so nothing below it is left over. Only a fence that does not quote what it shows can have been ended by a block's closer. The change asks that at the one place that did not. It keeps the pass's rule for every fence the pass changed it for.

```diff
diff --git a/apps/desktop/src/daemon/chain/answer-blocks.ts b/apps/desktop/src/daemon/chain/answer-blocks.ts
--- a/apps/desktop/src/daemon/chain/answer-blocks.ts
+++ b/apps/desktop/src/daemon/chain/answer-blocks.ts
@@ -156,11 +156,15 @@ function parserOf(lines: readonly string[]): Parser {
     const opener = openerOf(node);
     return opener !== null && node._string_content?.split("\n").some((line) => fenceCloses(bare(line), opener)) ? null : opener;
   };
-  /** Whether the line is the closer of the last block the node's lines show, which none of them closes. */
+  /** Whether the line is the closer of the last block the node shows and does not quote, which none of its lines closes. */
   const shownOf = (node: Node, line: string): boolean => {
     const content = (node._string_content ?? "").split("\n");
-    const at = content.findLastIndex((each) => opens(each) !== null);
-    const shown = opens(content[at] ?? "");
+    const fences = content.map((each) => {
+      const its = opens(each);
+      return its !== null && !quotes(fenceOf(node), its) ? its : null;
+    });
+    const at = fences.findLastIndex((its) => its !== null);
+    const shown = fences[at] ?? null;
     return shown !== null && fenceCloses(bare(line), shown) && !content.slice(at + 1).some((each) => fenceCloses(bare(each), shown));
   };
   // The line that closes the last fence whose lines ended above it, which opens no fence of its own.
@@ -182,7 +186,7 @@ function parserOf(lines: readonly string[]): Parser {
       finalize: (parser, block) => {
         const opener = unclosedOf(block);
         if (opener !== null) leftover = closerOf(parser.lineNumber - 1, opener);
-        // The closer of a block this one shows closed it.
+        // The closer of a block this one shows and does not quote closed it.
         else if (shownOf(block, lines[parser.lineNumber - 1] ?? "")) leftover = closerOf(parser.lineNumber, fenceOf(block));
         code.finalize(parser, block);
       },
diff --git a/apps/desktop/test/unread-blocks.test.ts b/apps/desktop/test/unread-blocks.test.ts
--- a/apps/desktop/test/unread-blocks.test.ts
+++ b/apps/desktop/test/unread-blocks.test.ts
@@ -78,6 +78,7 @@ describe("a line of an answer that opens a block and was not read (#2059 S5)", (
 
   it.each<[where: string, first: string, steps: number]>([
     ["another example", "", 0],
+    ["one of a block with no closing fence", `${F}\`\n${open(ASK)}${F}\`\n`, 0],
     ["a block told apart from its lines", `1. ${ASK}`, 1],
     ["a block whose closing fence stands at the left edge", `- ${open(ASK).trimEnd().replaceAll("\n", "\n  ")}\n${F}\n`, 0],
     ["a block indented as code", `The store:\n\n${indented(ASK)}`, 1],
```

Made-up answers, each block with the result it should have:

| Answers | At the target | With the change |
|---|---|---|
| 52,049 that also show blocks with no closing fence, all else closed | 418 examples read as real, 4 blocks told in place of read, 8 lost with no word | none |
| 49,558 whose blocks all close, and 51,477 that also show a block behind a quote mark, indented by four, or nested in a longer fence | none | none |
| 52,675 of all the above with unclosed and split fences of every kind | 959 read as real, 163 lost | 805 read as real, 160 lost |

If a later round finds one more state in this function, the part to drop is the search for the left-over line itself: below the first fence that Markdown ended with no closer of its own, or that shows a block it does not quote, every block is told and none is read. A trial of that rule over the last row left 92 read as real and 40 lost, but told 14,842 good blocks in place of 1,980, so it is not worth its price for the state above.

```aicd
verdict: fixed d52c87618
answer: The record's change: `shownOf` looks at the blocks the fence shows and does not quote, by the `quotes` that H1 and `collect` go by, so a fence that quotes a block ends at its own line whatever the block lacks. H1 and the module's head hold as they stand. Held against the code before it, over made-up answers that each give a block the result it should have: the three mixes of round 3's pass come out the same, and in a fourth, which also shows blocks with no closing fence in a fence that quotes them, 136 of 213,544 blocks were wrong and none is now, beside a block indented right after a list, which Markdown reads as the list's. Over 300,000 more answers with unclosed fences of every kind, 48 differ, and in each kind of difference the one opened shows that the new result is the right one. The class of `parserOf` is round 3's, with one path split: a fence of the text's own that shows a block ends at its own line where it quotes the block (row "one of a block with no closing fence", from the record), where a line inside closed the block ("hides no block below a fence that shows one"), and where its closing line is too short for the block's fence ("is read below a fence that the closing fence of the last block it shows closed", whose second half now holds this); it ends at the closer of the last block it shows and does not quote in the first half of that case. Each of the five breaks of the function is red; one survived at first, the closer's own test, and the changed half of that case turns it red. Cases that drive another program: none in `apps/desktop/test/unread-blocks.test.ts`, texts and values
location: `apps/desktop/src/daemon/chain/answer-blocks.ts`, `apps/desktop/test/unread-blocks.test.ts`
```

## Confirmations

What matched: the close's ground against round 3's change is right, and that change was wrong. In 51,477 made-up answers that show a block of the same run behind a quote mark or indented by four, it read 1,249 examples as real, told 308 blocks in place of reading them and lost 65. The target has none of these.

What matched: the two examples of round 3, in a bare `~~~` and in a bare four-backtick fence, as a question, a step and a close, leave nothing. So does an example below a numbered block, below one closed at the left edge and below one indented as code. Finding 1 is the one shape of `round-3#1` that is left.

What matched: the three rows of the close, with LF and with CRLF: the block below is read, in backticks and in tildes, and the example in a fence of four is none.

What matched: the four parts of the new rule each fail a case of `unread-blocks.test.ts` when taken out: the look below a fence that shows a block, the closer inside it, the closer's own test, and the block indented as code that closes itself.

What matched: a limit in `gaps.md` *Not done*, a fence no longer than the two blocks it shows. An agent does write this: a report quoted whole in a fence of three backticks with `markdown` behind it is the likeliest slip of all. The first block is told with its line, so the person learns that the answer was misread. The second was read before the work too, and Markdown shows it as the agent's own. It stands as a limit.

What matched: the other limit there, a bare fence below a block that never closes. It needs a forgotten closing fence and then a fence without a language word. The likely forms, an empty line or prose below the block's fields, fail the stage with the line. It stands as a limit.

What matched: the merge `8aa9be61a` resolves nothing by hand, and #2138 changes no reader of an answer.

What matched: the changed sentences of H1 and of the head of `answer-blocks.ts` hold once finding 1 is mended. Both already give the rule its change follows.

The lines of `case-candidates.mjs --new`, each of `apps/desktop/test/answer-blocks.test.ts`, are those of round 3, and stand: the `paired` tables hold other places, and the `unasserted` ones assert through `at`.

Cases that drive another program: none in `apps/desktop/test/answer-blocks.test.ts`, `apps/desktop/test/unread-blocks.test.ts`: texts and values

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` the subcommands of the chain that run a stage, of which `fix-pass` prints one value more.

One subject: `apps/desktop/src/daemon/record-blocks.ts` the kinds of block and their reader, which now also lists its kinds.

One subject: `apps/desktop/test/chain-prompts.test.ts` the prompts' texts.

One subject: `apps/desktop/test/chain.test.ts` what the chain owes next, by its stored stages.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` what the bundle's texts tell each party.

## Nits

| What differs | Location |
|---|---|
| The close of round 3 says that what stays wrong is in *Not done*, and one state is not: a fence of the text's own that its list ended, as `1.` and a `sh` fence on one line with its lines at the left edge. Its closing line opens a fence, so a block below is told, one in tildes can be hidden, and an example in a longer fence is read as real. Markdown shows the answer the same way. In the first limit's third sentence, "Where the unclosed block stands in a list or a quote, or in a paragraph" can be followed by one more: "The closing line of a fence of the text's own whose list or quote ended at its opener does the same, and an example in a longer fence below it is read as real." | `gaps.md` *Not done*, the row opening "A question or an action inside a block that never closes" |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite whole and the lint hold at the target | `gaps.md` rows 1 to 3 | the orchestrator's broad run |

## Probes

`<scratch>` is the round's scratch directory. Each command ran in a clone of the target, in `apps/desktop` where it names no other folder.

| Command | Result |
|---|---|
| `node <scratch>/gen.cjs`: made-up answers of two to six parts, each block with the result it should have, over the code before the work, the targets of rounds 2 to 4, round 3's change, finding 1's change and the rule that tells all below | the counts finding 1 and the first confirmation give |
| `node <scratch>/pair.cjs`: the answer of finding 1 as a close, a step and a question | read at `57190a9c1` and at the target; none before the work, at round 2's target, with round 3's change or with finding 1's |
| `node <scratch>/limits.cjs`: the two limits and the three rows of the close, with LF and CRLF | as the confirmations give, the same for both line ends |
| `node <scratch>/hand.cjs`, `node <scratch>/two3.cjs` and `node <scratch>/time.cjs` | the ten answers of round 3 and its two examples come out as they should; 0.44 s at most |
| `node <scratch>/corp2.cjs` and `node <scratch>/corp3.cjs`: the repository's 363 Markdown files | no difference between round 3's target, the target and finding 1's change |
| `python3 <scratch>/brk.py`: four parts of the rule taken out, one at a time, over `unread-blocks.test.ts` | each red |
| `node scripts/test-in-electron.mjs` with finding 1's change, over `unread-blocks`, `answer-blocks`, `met-findings`, `prerequisites-record` and `role-bundle-samples` | all pass, and `tsc --noEmit` prints nothing |
| `node scripts/test-in-electron.mjs test/chain-command-left.test.ts` at the target, which round 3 left open | 14 pass |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` and `node scripts/documents-check.mjs`, at the clone's root | the lines answered above; the documents pass |
