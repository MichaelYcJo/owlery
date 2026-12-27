# Review round 2: 1798364830-a-question-for-the-person-is-not-dropped

```aicd
target: aec12be6abf95bf5b02cfd9bc63962f544f0d47d, fixes 649142b535e00ce5265788046f537c6975ef7552..aec12be6abf95bf5b02cfd9bc63962f544f0d47d
```

## Findings

### 1. The fence that closes a told block opens one of its own, and a well-formed question below it is told in place of read, or lost with no word

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/answer-blocks.ts:144`, `agentory/threads/1798364830-a-question-for-the-person-is-not-dropped/gaps.md:40`
evidence: executed the target's readers, bundled with esbuild, over the texts below; executed a run of 50,529 distinct made-up answers through them
recurs: round-1#2
```

Why it matters: where a list or a quote ends at a block's first line, the parser sees the block's closing fence as the opener of a new one. That fence then runs to the next line that closes it, over whatever stands between.

- `1. ` in front of a block with its lines at the left edge, then a well-formed `asks:` block, both behind three backticks: the first is told, and the second is told too, as one that "stands inside another fenced block". No question is lost. The well-formed one goes to the person and not to the orchestrator or to the pane's `asks`, and a delegated merge waits. The same comes to a `closes:` or a `rules:` block there, whose stage then lacks it.
- The same with the first block behind tildes or four backticks, and a further fence of that run below, a `~~~text` one for example: the well-formed question is held as a quotation. It is not asked and not told. `gaps.md` says of this place "Nothing is lost", and the first *Done when* item of #2059 says that nothing is dropped with no word.

The first shape is near ordinary use: an agent that numbers its questions and does not indent them writes it. The second needs two unlike fences and is rare. In the made-up answers 1,827 lost a question with no word, each with unlike fences, and none with fences of one kind. The base loses the questions of both shapes.

An opener that Markdown shows in a paragraph, as `2. ` under a line of text, does the same. With the change below 8 of the answers still lose one, each inside a block that never closes and that a later fence closes, which the frame's H1 takes as a quotation. No question that the target reads is lost by it. In 205 answers a block that never closes, and that the stray fence hid before, now fails its stage with its line, as it does anywhere else. The times stay as they are, 0.15 s at most for 400,000 characters. The two expectations that change in `unread-blocks.test.ts` pin the stray fence.

````diff
diff --git a/apps/desktop/src/daemon/chain/answer-blocks.ts b/apps/desktop/src/daemon/chain/answer-blocks.ts
index d653b1cb..cedfdf17 100644
--- a/apps/desktop/src/daemon/chain/answer-blocks.ts
+++ b/apps/desktop/src/daemon/chain/answer-blocks.ts
@@ -22,12 +22,13 @@
 // line. So a block that meets the opener of another below its own first line was
 // never closed and ends above it, unless the two make a quotation. One whose
 // opener ends the list or the quote it stands in, its lines at the left edge,
-// holds none of them, and is given as an opening too.
+// holds none of them, and is given as an opening too. The fence that closes
+// it opens none of its own, so it hides no block below it.
 //
 // A form that Owlery's own texts show, repeated as it stands, is a block that
 // hands nothing over (`answer-forms.ts#isForm`).
 //
-// The parser is changed in five ways for this reading, all in `parserOf`:
+// The parser is changed in six ways for this reading, all in `parserOf`:
 //
 // - An HTML block that would end at a blank line, as below `<details>`, holds
 //   its first line alone, and so does a comment that never closes. What stands
@@ -37,6 +38,8 @@
 //   list item or quote, whose lines are read again as a text of their own.
 // - A fence that opens a block ends above the opener of another it does not
 //   quote.
+// - The line that closes an opening apart from its lines, or one in a
+//   paragraph, opens nothing.
 // - No line's inline marks are read.
 // - A line's leading marks are cut at `MARKS` characters, and a fence's run at
 //   `RUN`, and of blank lines one after another the first alone is read.
@@ -137,14 +140,27 @@ function parserOf(lines: readonly string[]): Parser {
   }
   /** Whether a line at `number` or below it can close a fence that stands in no list and no quote. */
   const closes = (block: Node, number: number): boolean => (closers[block._fenceChar === "~" ? "~" : "`"][number - 1] ?? 0) >= block._fenceLength;
+  // The line of the fence that closes the last opener told apart from its lines or in a paragraph, which opens no fence of its own.
+  let leftover = 0;
+  /** Finds that line at `at` or below it, above the next block's opener. */
+  const leaves = (at: number, opener: Fence): void => {
+    while (at < lines.length && opens(lines[at] ?? "") === null && !fenceCloses(bare(lines[at] ?? ""), opener)) at += 1;
+    leftover = at + 1;
+  };
   const reader = new Parser();
-  const { code_block: code, html_block: html } = reader.blocks;
-  if (code === undefined || html === undefined) throw new Error("the Markdown parser has no rule for a fence or for HTML");
+  const { code_block: code, html_block: html, paragraph } = reader.blocks;
+  if (code === undefined || html === undefined || paragraph === undefined) throw new Error("the Markdown parser has no rule for a fence, for HTML or for a paragraph");
   reader.inlineParser = { parse: () => undefined, parseReference: () => 0 };
+  reader.blockStarts = reader.blockStarts.map((start) => (parser, container) => (parser.lineNumber === leftover ? 0 : start(parser, container)));
   reader.blocks = {
     ...reader.blocks,
     code_block: {
       ...code,
+      finalize: (parser, block) => {
+        const opener = block._isFenced ? opens(lines[block.sourcepos[0][0] - 1] ?? "") : null;
+        if (opener !== null && block.parent?.type !== "document" && !/\n.*\S/u.test(block._string_content ?? "")) leaves(parser.lineNumber - 1, opener);
+        code.finalize(parser, block);
+      },
       continue: (parser, block) => {
         const line = lines[parser.lineNumber - 1] ?? "";
         const inner = block._isFenced && opens(lines[block.sourcepos[0][0] - 1] ?? "") !== null ? opens(line) : null;
@@ -157,6 +173,14 @@ function parserOf(lines: readonly string[]): Parser {
         return code.continue(parser, block);
       },
     },
+    paragraph: {
+      ...paragraph,
+      continue: (parser, block) => {
+        const opener = opens(lines[parser.lineNumber - 2] ?? "");
+        if (opener !== null) leaves(parser.lineNumber - 1, opener);
+        return paragraph.continue(parser, block);
+      },
+    },
     html_block: {
       ...html,
       continue: (parser, block) => {
diff --git a/apps/desktop/src/daemon/chain/commonmark.d.ts b/apps/desktop/src/daemon/chain/commonmark.d.ts
index 92ff2d86..ce114ed4 100644
--- a/apps/desktop/src/daemon/chain/commonmark.d.ts
+++ b/apps/desktop/src/daemon/chain/commonmark.d.ts
@@ -1,6 +1,6 @@
 // What `answer-blocks.ts` uses of the package `commonmark`, which ships no
-// types. The members under an underscore, `blocks`, `lineNumber` and
-// `inlineParser` are the package's own and not its documented interface, so
+// types. The members under an underscore, `blocks`, `blockStarts`, `lineNumber`
+// and `inlineParser` are the package's own and not its documented interface, so
 // `package.json` pins its version whole, and the cases of
 // `test/answer-blocks.test.ts` hold what the module takes from them.
 declare module "commonmark" {
@@ -26,6 +26,8 @@ declare module "commonmark" {
   /** What one kind of block does with a line below its first: 0 where the line is the block's, 1 where the block ended above it, 2 where the line closed it. */
   export interface BlockRule {
     continue: (parser: Parser, block: Node) => 0 | 1 | 2;
+    /** What it does with a block that ended, before its lines are taken from it. */
+    finalize: (parser: Parser, block: Node) => void;
   }
 
   export class Parser {
@@ -33,5 +35,7 @@ declare module "commonmark" {
     blocks: Record<string, BlockRule>;
     inlineParser: { parse: (block: Node) => void; parseReference: (text: string, references: unknown) => number };
     lineNumber: number;
+    /** What opens a block at a line, each 0 where it opens none. */
+    blockStarts: ((parser: Parser, container: Node) => 0 | 1 | 2)[];
   }
 }
diff --git a/apps/desktop/test/unread-blocks.test.ts b/apps/desktop/test/unread-blocks.test.ts
index 02308e2d..e0c6981f 100644
--- a/apps/desktop/test/unread-blocks.test.ts
+++ b/apps/desktop/test/unread-blocks.test.ts
@@ -65,11 +65,15 @@ describe("a line of an answer that opens a block and was not read (#2059 S5)", (
   it("is told with the lines up to the first empty one, or up to the next such line, where no fence closes it", () => {
     expect(unreadSteps(`<pre>\n${open(ASK)}\nThe build is done.\n</pre>\n`, "crafter")).toEqual([told(2, ASK_LINES, HTML)]);
     expect(unreadSteps(`<pre>\n${open(ASK)}${open(LEAVES)}\n</pre>\n`, "crafter")).toEqual([told(2, ASK_LINES, HTML), told(5, LEAVES_LINES, HTML)]);
-    // The closer of the first opens a fence of its own, in which Markdown shows the second.
-    expect(unreadSteps(`1. ${ASK}\n2. ${LEAVES}`, "crafter")).toEqual([told(1, ASK_LINES, APART), told(6, LEAVES_LINES, FENCE)]);
+    // The fence that closes the first opens none of its own, so the second is no text of it, and one that Markdown shows as a block is read.
+    expect(unreadSteps(`1. ${ASK}\n2. ${LEAVES}`, "crafter")).toEqual([told(1, ASK_LINES, APART), told(6, LEAVES_LINES, APART)]);
+    for (const [first, why] of [[`> ${ASK}`, APART], [`Two:\n2. ${ASK}`, PARAGRAPH]] as const) {
+      const tildes = first.replaceAll(F, "~~~");
+      for (const answer of [`${first}\n${LEAVES}`, `${tildes}\n${LEAVES}\n~~~text\nnode list.mjs\n~~~\n`]) expect([leftStepsOf(answer).steps.length, unreadSteps(answer, "crafter")], answer).toEqual([1, [told(first.split("\n").findIndex((line) => line.includes(F)) + 1, ASK_LINES, why)]]);
+    }
     expect(unreadSteps(`1. ${open(ASK).replace("\n", "\n\n")}\nThe build is done.\n`, "crafter")).toEqual([told(1, ASK_LINES, APART)]);
     // Below a block of a list that never closes, each of the two that follow has its own line.
-    expect(unreadSteps(`- \`\`\`\`aicd\n  decision: 3 chosen\n\n  1. ${ASK.trimEnd().replaceAll("\n", "\n  ")}\n\n  <pre>\n  ${LEAVES.trimEnd().replaceAll("\n", "\n  ")}\n  </pre>\n`, "crafter")).toEqual([told(4, ASK_LINES, APART), told(10, LEAVES_LINES, FENCE)]);
+    expect(unreadSteps(`- \`\`\`\`aicd\n  decision: 3 chosen\n\n  1. ${ASK.trimEnd().replaceAll("\n", "\n  ")}\n\n  <pre>\n  ${LEAVES.trimEnd().replaceAll("\n", "\n  ")}\n  </pre>\n`, "crafter")).toEqual([told(4, ASK_LINES, APART), told(10, LEAVES_LINES, HTML)]);
     // An empty line above the closer ends nothing.
     expect(unreadSteps(`<pre>\n${ASK.replace("\ngrounds", "\n\ngrounds")}</pre>\n`, "crafter")).toEqual([told(2, ASK_LINES, HTML)]);
   });
````

```text
gaps.md, in place of the row "A block whose own lines stand at the left edge under a list's mark or a quote mark is told and not read":
- **A block whose own lines stand at the left edge under a list's mark or a quote mark is told and not read**, since Markdown ends the list or the quote at its first line. The person acts on it.

frame/design.md H1, after "An opener whose list or quote ends at it, with its lines at the left edge, is such an opening too.":
The fence that closes it, or one in a paragraph, opens none of its own.
```

```aicd
verdict: fixed cf525744d
answer: `b10448ff9` takes the record's change, and `db555d33d`, `06f2c1252` and `cf525744d` widen it into one rule, in `frame/design.md` H1 and the head of `answer-blocks.ts`: a closing fence whose own fence Markdown ended above it opens none. The line is the first below that can close it and stands above the next block's opener (`closerOf`), and is none where the fences there are even in number, since each then is of a pair of its own. The record's own version took the next block's opener, or a pair of the text's fences, for that line, so a block read before was told and not read (8,680 of 60,000 made-up answers); that no longer happens there. The class of `parserOf`: a fence that opens a block ends at its closer, at the answer's end, or above the next opener it does not quote (`answer-blocks.test.ts` "is read below a block of another kind that never closes", "that never closes hands over the lines"); with its list or its quote, and the closer then stands at the left edge, right below or further down (`unread-blocks.test.ts` "hides no block below the line that closes", new); apart from its lines, closed, unclosed or above a pair of the text's own ("is told with the lines up to the first empty one", widened); as code indented ("a block indented as code, at the left edge", new); in a paragraph (the `Two:` rows of the widened case). A fence of the text's own closes at its closer, or at that of a block it shows (row "a fence that shows a block", new); one that never closes holds its opener alone (`answer-blocks.test.ts` "a longer fence that never closes" and "two fences of the other character"). HTML ends at its first line, at its comment's end, or where it holds its text as written ("a closed `<details>`", "a comment that closes", "a comment that never closes", "inside `<pre>`"), and a closing fence inside a comment ends nothing ("is none inside a comment", new). Each new case was red with its part of the rule taken out: 13 breaks of the final code, each red. In the runs before it, those that survived were closed with a case, or the condition was needless and is removed. Over 10,951 versions of the history's documents nothing is read, told or lost otherwise than at the target. Left: a question inside a block that never closes, which a later fence of the text's own closes, is a quotation by H1 and nothing tells of it. Cases that drive another program: none in `apps/desktop/test/answer-blocks.test.ts`, `apps/desktop/test/unread-blocks.test.ts`, texts and values
location: `apps/desktop/src/daemon/chain/answer-blocks.ts`, `apps/desktop/src/daemon/chain/commonmark.d.ts`, `agentory/threads/1798364830-a-question-for-the-person-is-not-dropped/frame/design.md`, `agentory/threads/1798364830-a-question-for-the-person-is-not-dropped/gaps.md`
```

### 2. Two parts of the last pass can be taken back with every case passing

```aicd
severity: should
kind: promise not shown
location: `apps/desktop/src/daemon/chain-command-left.ts:43`, `apps/desktop/src/daemon/chain/met-findings.ts:102`
evidence: executed `node scripts/test-in-electron.mjs test/chain-command-left.test.ts` and four more files with each place put back to what it was before `7cfd26ef5`: all passed
```

Why it matters: `frame/design.md` H2 has a step for the same lines at another line stand once, and a pane's session hear of it under `left`. With line 43 back on the exact words, a pass that is owed again and hands the same block back at another line prints an empty `left`, so the session does not tell the person of it. With line 102 back, a `met:` block that does not read puts its lines into `decisions.md` whole, whatever their length. Each case below passes at the target and fails with its place put back.

```diff
diff --git a/apps/desktop/test/chain-command-left.test.ts b/apps/desktop/test/chain-command-left.test.ts
index bc749ba3..842f3a3d 100644
--- a/apps/desktop/test/chain-command-left.test.ts
+++ b/apps/desktop/test/chain-command-left.test.ts
@@ -111,6 +111,16 @@ describe("the steps a role's answer leaves in a pane (#2022)", () => {
     expect(readDecisionRecord(read(join(on.repo, DECISIONS))).steps.map(({ does, state }) => [does, state])).toEqual([[PUBLISH, "taken"], [FILES, "left"], [PUBLISH, "left"]]);
   });
 
+  it("hold one step for a block Owlery did not read that the pass owed again hands back at another line, and `left` names it both times (#2059 H2)", async () => {
+    const on = await commandOn(cleanups, { world: greetWork });
+    await toPass(on, [1, 2]);
+    const unread = `<pre>\n${askBlock({ asks: "Which store?", grounds: "None." })}</pre>\n`;
+    const pass = async (finding: number, above: string): Promise<unknown> => (await on.said<{ left: string[] }>(["fix-pass", on.answer(`pass-${String(finding)}.md`, `${above}${unread}\n${closesBlock(finding, `fixed ${commitFix(on.repo)}`)}`), "--by", "the session"])).left;
+    const first = await pass(1, "");
+    expect(first).toEqual([expect.stringMatching(/^Read the block that line 2 of the crafter's answer opens/u)]);
+    expect([await pass(2, "The build ran.\n\n"), stepsAt(on).length]).toEqual([first, 1]);
+  });
+
   it("stand in the commit of the pass of a batch of line comments, and `comments` names them under `left`", async () => {
     const on = await commandOn(cleanups, { world: greetWork });
     await on.said(["start"]);
diff --git a/apps/desktop/test/met-findings.test.ts b/apps/desktop/test/met-findings.test.ts
index 226f104b..ca88513d 100644
--- a/apps/desktop/test/met-findings.test.ts
+++ b/apps/desktop/test/met-findings.test.ts
@@ -105,6 +105,10 @@ describe("what a stage met outside its work item", () => {
     for (const lines of [INSIDE.with(0, "met:"), INSIDE.slice(1)]) expect(only(`\`\`\`aicd\n${lines.join("\n")}\n\`\`\`\n`).does).toBe(`${FILES}one Owlery could not read.`);
   });
 
+  it("holds 2,000 characters of the lines of a block it could not read, with the count of them all", () => {
+    expect(only(`\`\`\`aicd\nmet: ${"a".repeat(3000)}\n\`\`\`\n`).how).toBe(`Owlery could not read the block that hands it over. Its lines: met: ${"a".repeat(1995)} (cut here, of 3005 characters)`);
+  });
+
   it.each<[string, string]>([
     ["under a line of HTML, where a record's reader places no fence", `<details>\n\n${LOSES}`],
     ["in a list item", `- One more:\n\n  ${LOSES.trimEnd().replaceAll("\n", "\n  ")}\n`],
```

```aicd
verdict: fixed b4567f9fc
answer: The record's two cases, each red with its line put back: `met-findings.ts:102` to the uncut lines, and `chain-command-left.ts:43` to the exact words, where the second pass named nothing under `left`. Cases that drive another program: none in `apps/desktop/test/chain-command-left.test.ts`, `apps/desktop/test/met-findings.test.ts`, whose calls run in the case's own process and are each awaited to their end
location: `apps/desktop/test/chain-command-left.test.ts`, `apps/desktop/test/met-findings.test.ts`
```

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `answer-forms.ts#isForm` takes a block as a form only where its first line is a form's and no line is foreign to that form. The five blocks of the finding were run again: the act, the two questions and the `met:` block are read or told with their marks, and `closes: <1>` is refused with line 2. A form in Korean, with no marks, with dots for values, with one line filled in, or with a blank at a line's end becomes a step the person sees, and one with a space too many or an indented line is refused with its line, as at the base. No true answer was found that is written line for line as a form. `role-bundle-samples.test.ts` ties the list to the texts both ways. Both editions, `changelog.md` and `user-flow.md` say this.

```aicd
confirms: round-1#2
```
What holds: `answer-blocks.ts:152` and `:209` end a block that never closes above the next opener. The question below each of `decision:`, `unverified:`, `severity:`, an answered `question:` and `closes:` is read, behind three backticks, four and tildes, and below a list. With the first half of the condition at line 152 taken out, six cases of `answer-blocks.test.ts` fail. Finding 1 stands in the same function on another way into a stray fence.

```aicd
confirms: round-1#3
```
What holds: behind `- `, `1. ` and `> ` the step holds the block's lines and says that they do not stand in the list or the quote (`unread-blocks.ts:49`). An opener with nothing below it says so.

What matched: the change does what the issues ask, but for finding 1. The limits of round 1 are met too: a block at another line leaves no second step, a copy of a question beside its own ruling is not told and one beside another's is, and the case fails with that condition out.

What matched: the cut and the control characters lose nothing a reader needs. A cut step gives the count of all characters and the line of the answer, so the rest is found there. `oneLine` is the one way of each value into `decisions.md`, and the values it is compared with go through it as well, so a coloured block is still found as the same step.

What matched: what worked before still works. Of the 338 Markdown files at the target none holds a line that is told, and none reads otherwise with finding 1's change.

What matched: the merge `df0429032`. `failedPass` gives the framer the sentence without the command in both prompts of a framer, by `taken-back.ts#failureForAgent`, and the stored sentence the person reads keeps it. With `withoutPassOver` taken out there, a case of `chain.test.ts` and the new one of `chain-frame.test.ts` fail. `reframeStage` awaits `outsideFrame` and passes `stopped` on. The base brings no other reader of an answer.

What matched: the sentences of `changelog.md`, `user-flow.md`, both editions of the changed rule in `docs/architecture.md` and the comments of the changed files hold at the target. The one false sentence is `gaps.md`'s "Nothing is lost", in finding 1.

The lines of `case-candidates.mjs --new`, each of `apps/desktop/test/answer-blocks.test.ts`:

- `paired`, the four tables at lines 72, 86, 99 and 118: each holds other places, a text above, a long text, a quotation and an unclosed block. They stand.
- `unasserted`, the tables at lines 47, 72, 86, 99 and 118: each asserts through `at`, which compares the questions, the acts and what is told. They stand.

Cases that drive another program:

- `apps/desktop/test/chain-frame.test.ts` "tells the next framer why a frame was refused over a new file in a submodule": the read of the sentence and the removal of the file stand on the chain having stopped, shown reached by the wait for `stopped`; the read of the second prompt stands on the second framer having started, shown reached by the wait for two entries of `started`
- none in `apps/desktop/test/answer-blocks.test.ts`, `apps/desktop/test/unread-blocks.test.ts`, `apps/desktop/test/met-findings.test.ts`, `apps/desktop/test/prerequisites-record.test.ts`, `apps/desktop/test/decision-record-text.test.ts`, `apps/desktop/test/chain.test.ts`: texts and values; `apps/desktop/test/role-bundle-samples.test.ts`: the bundle's own files, read in the case's process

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

## Probes

`<scratch>` is the round's scratch directory. Each command ran in a clone of the target, in `apps/desktop` where it names no other folder.

| Command | Result |
|---|---|
| `node <scratch>/r1.cjs`: the texts of round 1's three findings and its limits, through the target's bundled readers | each read, told or refused as the confirmations give |
| `node <scratch>/probe1.cjs`: ten texts with a told block above others, eleven ways to write a form | `at the base:` nothing read and nothing told of the ten; `at the target:` the results finding 1 and the first confirmation give |
| `node <scratch>/fuzz.cjs`: 60,000 made-up answers, 50,529 of them distinct, of two to five pieces, target beside finding 1's change | a question lost with no word in 1,827 at the target and in 8 with the change |
| `node <scratch>/time.cjs`: eight texts of 400,000 characters, target beside the change | 0.12 s and 0.15 s at most |
| `node <scratch>/corp.cjs`: the 338 Markdown files of the target, target beside the change | no difference |
| `node <scratch>/ctl.cjs`: control characters in a value, a label, a refused line and alone | none in `decisions.md`; a refusal's sentence quotes its line with them |
| `node scripts/test-in-electron.mjs` with finding 1's change, over `unread-blocks`, `answer-blocks`, `chain-command-left`, `met-findings`, `prerequisites-record`, `role-bundle-samples`, `chain-answers` and `answer-steps` | all pass, and `tsc --noEmit` prints nothing |
| `node scripts/test-in-electron.mjs test/unread-blocks.test.ts`, finding 1's cases over the target's source | the changed case fails |
| breaks: `withoutPassOver` out of `failureForAgent`; the ruled question's condition out; the end above the next opener out | `chain` and `chain-frame`; `unread-blocks`; `answer-blocks` fail |
| breaks: the exact words back in `chain-command-left.ts` and `stage-outcome.ts:134`, the uncut lines back in `met-findings.ts` | `chain-command-left`, `chain-failed-steps`, `unread-blocks`, `answer-steps` and `met-findings` pass, which finding 2 answers for the two a person would meet |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next`, at the clone's root | five files, each answered above |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`, at the clone's root | the lines answered above |
| `node scripts/documents-check.mjs` and `node scripts/file-sizes.mjs`, at the clone's root | both pass |
