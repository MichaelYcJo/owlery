# Review round 3: 1798364830-a-question-for-the-person-is-not-dropped

```aicd
target: 57190a9c194d2b412a176e4e235860a83bce6dc4, fixes aec12be6abf95bf5b02cfd9bc63962f544f0d47d..57190a9c194d2b412a176e4e235860a83bce6dc4
```

## Findings

### 1. An example an agent shows in a longer fence is taken as a real act, question or close, or told to the person as one

```aicd
severity: must
kind: handover mismatch
location: `apps/desktop/src/daemon/chain/answer-blocks.ts:185`, `apps/desktop/src/daemon/chain/answer-blocks.ts:161`
evidence: executed `node scripts/test-in-electron.mjs test/unread-blocks.test.ts` with the four cases below over the target's source: all four fail
regression: round-2#1
recurs: round-2#1
```

Why it matters: `parserOf`, where a closing fence that opens none is looked for. H1 of the frame says that a closed fence longer than the block inside it, or of the other character, is a quotation from which nothing is read, and the second *Done when* item of #2059 says that such a block still leaves nothing; the pass added two conditions that break this.

- **Line 185 takes a quoting fence for one that its block's closer ended.** Its comment says "where it shows one and is no longer", and the code asks only whether the fence shows a block. An answer with two examples, each in a bare `~~~` or a bare four-backtick fence, then loses the opener of the second: that example is read. A `leaves:` example becomes a step the person is asked to take, an `asks:` example a question, and a `closes:` example closes the finding. The code before the pass read none of them.
- **Line 161 gives up where the fences are even in number.** The opener of a quotation above the next block counts as one, so a block numbered at the left edge, or one whose closing fence stands at the left edge, and then an example in a longer fence give an even count. The stray fence opens after all, and the example is told as a block "inside another fenced block". The person has a step to mark and a delegated merge waits, for an example.

The count is more than the defect needs. It serves one shape alone: a block that nothing closes, with a bare pair of fences below it. Without it, and with the two conditions of the change below, the reader takes the first line that can close the fence above the next block's opener. Three sets of made-up answers, each block with the result it should have, gave these wrong results:

| Answers | At the target | With the change |
|---|---|---|
| 49,557 whose blocks all close | 99 examples read as real, 1,654 told; 39 blocks told in place of read, 41 lost with no word | none |
| 49,916, some with a numbered block at the left edge that nothing closes | 106 read, 1,530 told; 31 told, 31 lost | 10 read, 10 told; 55 told, 6 lost |
| 51,066, some with any block or fence of the text's own unclosed or closed apart | 84 read, 1,838 told; 2,619 told, 208 lost | 16 read, 593 told; 2,649 told, 193 lost |

So the simpler rule loses no more questions than the count does. What it gives up is that some more blocks below a block that never closes are told in place of read, and the person has those. Two expectations of `unread-blocks.test.ts` that pin the count go. The times stay in step with the length of the text, 0.28 s at most for 400,000 characters under load, and the 357 Markdown files at the target read as they do now.

````diff
diff --git a/apps/desktop/src/daemon/chain/answer-blocks.ts b/apps/desktop/src/daemon/chain/answer-blocks.ts
index 688f99aa..bf63bb50 100644
--- a/apps/desktop/src/daemon/chain/answer-blocks.ts
+++ b/apps/desktop/src/daemon/chain/answer-blocks.ts
@@ -143,25 +143,18 @@ function parserOf(lines: readonly string[]): Parser {
   }
   /** Whether a line at `number` or below it can close a fence that stands in no list and no quote. */
   const closes = (block: Node, number: number): boolean => (closers[block._fenceChar === "~" ? "~" : "`"][number - 1] ?? 0) >= block._fenceLength;
-  /**
-   * The number of the line at index `at` or below it that closes `fence`,
-   * where the parser is past what the fence held, or 0 where none does. The
-   * fences between there and the next block's opener stand in pairs, but for
-   * the line that closes this one: where their lines are even in number, each
-   * is of a fence of its own.
-   */
+  /** The number of the line at index `at` or below it that closes `fence`, above the opener of the next block, or 0 where none does. */
   const closerOf = (at: number, fence: Fence): number => {
-    let closer = 0;
-    let count = 0;
-    for (; at < lines.length && opens(lines[at] ?? "") === null; at += 1) {
-      const its = bare(lines[at] ?? "");
-      if (fenceOpener(its) !== null) count += 1;
-      if (closer === 0 && fenceCloses(its, fence)) closer = at + 1;
-    }
-    return count % 2 === 1 ? closer : 0;
+    while (at < lines.length && opens(lines[at] ?? "") === null && !fenceCloses(bare(lines[at] ?? ""), fence)) at += 1;
+    return at < lines.length && opens(lines[at] ?? "") === null ? at + 1 : 0;
   };
   /** The fence a block's opener opens at the first line of a parser's node, or null. */
   const openerOf = (node: Node): Fence | null => (node.type === "code_block" ? opens(lines[node.sourcepos[0][0] - 1] ?? "") : null);
+  /** That fence where the lines the node holds do not close it, as lines indented as code can. */
+  const unclosedOf = (node: Node): Fence | null => {
+    const opener = openerOf(node);
+    return opener !== null && !node._isFenced && node._string_content?.split("\n").some((line) => fenceCloses(bare(line), opener)) ? null : opener;
+  };
   // The line that closes the last fence whose lines ended above it, which opens no fence of its own.
   let leftover = 0;
   const reader = new Parser();
@@ -170,7 +163,7 @@ function parserOf(lines: readonly string[]): Parser {
   reader.inlineParser = { parse: () => undefined, parseReference: () => 0 };
   /** Whether the line closes a block whose lines Markdown ended right above it. */
   const ends = ({ tip, lineNumber }: Parser): boolean => {
-    const opener = openerOf(tip);
+    const opener = unclosedOf(tip);
     return opener !== null && closerOf(lineNumber - 1, opener) === lineNumber;
   };
   reader.blockStarts = reader.blockStarts.map((start) => (parser, container) => (parser.lineNumber === leftover || ends(parser) ? 0 : start(parser, container)));
@@ -179,10 +172,10 @@ function parserOf(lines: readonly string[]): Parser {
     code_block: {
       ...code,
       finalize: (parser, block) => {
-        const opener = openerOf(block);
+        const opener = unclosedOf(block);
         if (opener !== null) leftover = closerOf(parser.lineNumber - 1, opener);
         // The closer of a block this one holds closed it, where it shows one and is no longer.
-        else if (block._string_content?.split("\n").some((line) => opens(line) !== null)) leftover = closerOf(parser.lineNumber, fenceOf(block));
+        else if (block._string_content?.split("\n").map(opens).some((shown) => shown !== null && !quotes(fenceOf(block), shown))) leftover = closerOf(parser.lineNumber, fenceOf(block));
         code.finalize(parser, block);
       },
       continue: (parser, block) => {
diff --git a/apps/desktop/test/unread-blocks.test.ts b/apps/desktop/test/unread-blocks.test.ts
index 6e082bed..93f65d1e 100644
--- a/apps/desktop/test/unread-blocks.test.ts
+++ b/apps/desktop/test/unread-blocks.test.ts
@@ -68,7 +68,6 @@ describe("a line of an answer that opens a block and was not read (#2059 S5)", (
     ["a block in a list, at the left edge above a fence of the text's own", `- ${open(ASK).trimEnd().replaceAll("\n", "\n  ")}\n${F}\n${F}\n<!-- the list\n${F}\n`, 1],
     ["a block indented as code, at the left edge", `The store:\n\n${indented(open(ASK))}${F}\n`, 0],
     ["a fence that shows a block and is no longer than it", `${F}markdown\n${ASK}${F}\n`, 0],
-    ["a fence of the text's own, below a block in a list that never closes", `- ${open(ASK).trimEnd().replaceAll("\n", "\n  ")}\n\n${F}\nnode list.mjs\n${F}\n`, 1],
   ])("hides no block below the line that closes %s", (_where, first, asks) => {
     const tildes = LEAVES.replaceAll(F, "~~~");
     for (const below of [`${LEAVES}\nIt runs a --> b.\n`, `${LEAVES}${F}\n`, `${tildes}\n${F}text\nnode list.mjs\n${F}\n`]) {
@@ -77,6 +76,19 @@ describe("a line of an answer that opens a block and was not read (#2059 S5)", (
     }
   });
 
+  it.each<[where: string, first: string, steps: number]>([
+    ["another example", "", 0],
+    ["a block told apart from its lines", `1. ${ASK}`, 1],
+    ["a block whose closing fence stands at the left edge", `- ${open(ASK).trimEnd().replaceAll("\n", "\n  ")}\n${F}\n`, 0],
+    ["a block indented as code", `The store:\n\n${indented(ASK)}`, 1],
+  ])("is none in an example shown below %s", (_where, first, steps) => {
+    for (const outer of ["~~~", `${F}\``]) {
+      const shown = `${outer}\n${LEAVES}${outer}\n`;
+      const answer = `${first === "" ? shown : first}\n${shown}`;
+      expect([leftStepsOf(answer).steps, unreadSteps(answer, "crafter").length], answer).toEqual([[], steps]);
+    }
+  });
+
   it("is none inside a comment that a block's closing fence stands in", () => {
     const answer = `- ${open(ASK).trimEnd().replaceAll("\n", "\n  ")}\n<!-- the list\n${F}\n${LEAVES}-->\n`;
     expect([asksOf(answer).length, leftStepsOf(answer).steps, unreadSteps(answer, "crafter")]).toEqual([1, [], []]);
@@ -94,8 +106,6 @@ describe("a line of an answer that opens a block and was not read (#2059 S5)", (
     expect(unreadSteps(`1. ${open(ASK).replace("\n", "\n\n")}\nThe build is done.\n`, "crafter")).toEqual([told(1, ASK_LINES, APART)]);
     // One that nothing closes hides no block below it either.
     for (const first of [`1. ${open(ASK)}`, `> ${open(ASK)}\n`, `Two:\n2. ${open(ASK)}`]) expect([leftStepsOf(`${first}${LEAVES}`).steps.length, unreadSteps(`${first}${LEAVES}`, "crafter").map(({ how }) => how)], first).toEqual([1, [ASK_LINES]]);
-    // Nor does it where fences of the text's own stand in pairs below it, one of which could close it.
-    for (const first of [`1. ${open(ASK)}`, `Two:\n2. ${open(ASK)}`]) expect(leftStepsOf(`${first}\n${F}\nnode list.mjs\n${F}\n\n${LEAVES}`).steps.length, first).toBe(1);
     // Below a block of a list that never closes, each of the two that follow has its own line.
     expect(unreadSteps(`- \`\`\`\`aicd\n  decision: 3 chosen\n\n  1. ${ASK.trimEnd().replaceAll("\n", "\n  ")}\n\n  <pre>\n  ${LEAVES.trimEnd().replaceAll("\n", "\n  ")}\n  </pre>\n`, "crafter")).toEqual([told(4, ASK_LINES, APART), told(10, LEAVES_LINES, HTML)]);
     // An empty line above the closer ends nothing.
````

```aicd
verdict: fixed 60fa42024
answer: The count is gone, and the line that opens no fence is the first that can close the fence above the next block's opener, as the record has it (`9db58d3fc`, `60fa42024`). It leaves the record's rule in one place, the look below a fence that shows a block (`shownOf`): the record asked whether that fence is longer than the block or of the other character, and the code asks whether the line that closed the fence is the closer of the last block it shows, which no line inside had closed. The record's condition is wrong where a fence shows a block of the same run behind a quote mark or indented by four or more: that block's closer cannot end the fence, so the fence's own line did, nothing is left over, and the next bare fence line lost its fence. A block below it was told or, in tildes, lost with no word, where the target read it, and an example in a fence of four was read as real. The new condition stands in place of the old one and covers a longer fence and one of the other character. The state's three rows are cases, beside the record's. Made-up answers, each block with the result it should have: none wrong in 200,005 blocks that all close, where the target has 5,706; in a mix that also holds fences too short for the two blocks they show, 391 of 130,944, where the record's rule has 431 and the target 2,696. What stays wrong is in `gaps.md` *Not done*. The class of `parserOf`, each path with its case: a block's fence ends at its closer, at the answer's end or above the next opener (`answer-blocks.test.ts` "is read below a block of another kind that never closes", "that never closes hands over the lines"); with its list, its quote or its indentation, the closer at the left edge (`unread-blocks.test.ts` "hides no block below the line that closes"); indented and closed inside ("is none in an example shown below", rows of a block indented as code); apart from its lines or in a paragraph ("is told with the lines up to the first empty one"), with a quoted block in between ("is read below a block that nothing closes"). A fence of the text's own ends at its own line ("is none in an example shown below another example", "hides no block below a fence that shows one"), at the closer of the last block it shows ("is read below a fence that the closing fence of the last block it shows closed"), or at its opener where nothing closes it (`answer-blocks.test.ts` "a longer fence that never closes"). HTML ends at its first line, at its comment's end or as written ("a closed `<details>`", "a comment that closes", "inside `<pre>`"), and a closing fence in a comment ends nothing ("is none inside a comment"). 14 breaks of the final rule are each red. Before them six survived: two conditions were needless and are removed, and the other four are red with the rows and cases `60fa42024` adds. Cases that drive another program: none in `apps/desktop/test/answer-blocks.test.ts`, `apps/desktop/test/unread-blocks.test.ts`, texts and values
location: `apps/desktop/src/daemon/chain/answer-blocks.ts`, `apps/desktop/test/unread-blocks.test.ts`, `agentory/threads/1798364830-a-question-for-the-person-is-not-dropped/frame/design.md`, `agentory/threads/1798364830-a-question-for-the-person-is-not-dropped/gaps.md`
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: a block below the closing fence of a told one is read, for a list's mark, a number, a quote mark, a line in a paragraph and lines indented as code, with fences of one kind and of two, and with CRLF. The close goes past round 2's version for a good reason: that version could take the next block's own opener for the stray line, so it told a block that was read before. The three places the pass adds are each needed: with the look right below a block's end, the look at a paragraph, or the look below a fence that shows a block taken out, 1,190, 1,201 and 1,480 of 33,809 made-up answers told a well-formed block in place of reading it, against 23. Only the count and the missing condition of finding 1 are wrong.

```aicd
confirms: round-2#2
```
What holds: `met-findings.test.ts` and `chain-command-left.test.ts` hold the two cases of round 2 as given, and round 2 ran each red with its place put back.

What matched: the stages that now fail. Of 60,000 made-up answers, 239 fail at the target that did not before the pass. Each names a line under a block that was written with no closing fence, the first line past its fields: an empty line in 182, prose, a list or a fence in the rest. The same block fails with the same line where nothing stands above it, so the line is right and no stage fails for nothing. Before the pass the stray fence above such a block hid it, and it was told.

What matched: a value, or an option's label, of control characters alone is refused with its line, by the words an empty one gets, so no write of `decisions.md` meets it. One that says something beside them is read. A label is judged apart from what the option implies.

What matched: answers written by hand, with LF and with CRLF: a block in a list item, a quoted form, an example in a fence of four, a block with no closing fence and prose after it, two blocks back to back and three numbered ones. Each is read, quoted, told or refused as H1 has it, but for the examples of finding 1.

What matched: the merge `57190a9c1` resolves nothing by hand, and #2135 changes no reader of an answer and no file of this work.

What matched: the changed sentences of H1, `gaps.md`, the head of `answer-blocks.ts` and `commonmark.d.ts` hold once finding 1 is mended. `changelog.md`, `user-flow.md` and both editions did not change and hold.

The lines of `case-candidates.mjs --new`, each of `apps/desktop/test/answer-blocks.test.ts`, are those of round 2, and stand: the `paired` tables hold other places, and the `unasserted` ones assert through `at`.

Cases that drive another program: none in `apps/desktop/test/answer-blocks.test.ts`, `apps/desktop/test/unread-blocks.test.ts`, `apps/desktop/test/met-findings.test.ts`: texts and values; `apps/desktop/test/chain-command-left.test.ts`: the chain command, called in the case's own process and awaited

One subject: `apps/desktop/src/daemon/chain-command-stages.ts` the subcommands of the chain that run a stage, of which `fix-pass` prints one value more.

One subject: `apps/desktop/src/daemon/record-blocks.ts` the kinds of block and their reader, which now also lists its kinds.

One subject: `apps/desktop/test/chain-prompts.test.ts` the prompts' texts.

One subject: `apps/desktop/test/chain.test.ts` what the chain owes next, by its stored stages.

One subject: `apps/desktop/test/role-bundle-texts.test.ts` what the bundle's texts tell each party.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether the suite whole, the lint and the typecheck hold at the target | `gaps.md` rows 1 to 3 | the orchestrator's broad run |
| Whether `chain-command-left.test.ts` passes at the target and with finding 1's change: its run waited more than 15 minutes for the machine's turn and was ended before it started | `apps/desktop/test/chain-command-left.test.ts` | the fix pass, then the broad run |

## Probes

`<scratch>` is the round's scratch directory. Each command ran in a clone of the target, in `apps/desktop` where it names no other folder.

| Command | Result |
|---|---|
| `node <scratch>/gen.cjs`: made-up answers of two to six parts, each block with the result it should have, over the code before the pass, the target, seven parts of the rule taken out and finding 1's change | the counts finding 1 and the first confirmation give |
| `node <scratch>/two.cjs` and `node <scratch>/x.cjs`: two examples in one answer, as a question, an act and a close | read at the target, none read before the pass or with the change |
| `node <scratch>/hand.cjs`: ten answers written by hand, each with LF and CRLF | the results the confirmations give |
| `node <scratch>/ref.cjs`: each answer that fails now and did not before, by the line it names | 239, each under a block with no closing fence |
| `node <scratch>/ctl.cjs`: control characters in a value, a label and alone | refused with the line, or read where the value says something |
| `node <scratch>/time.cjs` and `node <scratch>/corp2.cjs` | 0.28 s at most; 357 files with no difference |
| `node scripts/test-in-electron.mjs` with finding 1's change, over `unread-blocks`, `answer-blocks`, `prerequisites-record`, `role-bundle-samples` and `met-findings` | all pass, and `tsc --noEmit` prints nothing |
| `node scripts/test-in-electron.mjs test/answer-blocks.test.ts`, its cases' times | 2.8 s to 3.3 s of cases under load, of which the table of long texts takes 2.7 s; 1.6 s where that table reads one kind of block |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` and `node scripts/documents-check.mjs`, at the clone's root | the lines answered above; the documents pass |
