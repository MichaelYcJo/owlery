# Review round 2: 1798715304-what-owlery-reads-is-read-as-it-is-written

```aicd
target: 51f39d06ac2edb60d7c0d22a6bb911d398f94646, fixes f37bf2738..51f39d06a
```

Each finding shows in one text of the script below. It ran in a clone at the base 129da2945 and at the target, from the repository's root. The daemon's `round-record.ts#readRoundRecord` gave the same findings and sentences on the same shapes.

```python
import sys
sys.path[:0] = ["pr-check/lib", "pr-check/skills/code-review/scripts"]
import chain_check, lines
F = "`" * 3
block = [F + "aicd", "severity: must", "location: `a.ts`", F]
head = ["# Review round 1: x", F + "aicd", "target: 0123abc against main", F, "## Findings"]
texts = {
    "1": head + ["### 1. A", *block, "The run printed:", F, "ok", F + "`", "The slip would be:",
                 F + "`md", F, F + "aicd", "verdict: rejected", "answer: No.", F, F + "`"],
    "2": head + ["### 1. A", *block, "The record ends with:", F + "`md", "ok", F, F + "`",
                 "A finding's block reads:", F + "`md", *block, F + "`"],
    "3": head + ["### 1. A", *block, F + "md", "### 2. Quoted", F, "", F + "`md", *block, F + "`",
                 "### 3. C", *block],
    "4": head + ["### 4. A", *block, "Round 1 said:", F + "`md", "### 2. Old", *block, F + "`"],
    "5": head + ["### 1. A", *block, "Round 1 said:", F + "`md", "### 2. Old", *block, F + "`"],
}
for name, text in texts.items():
    got = chain_check.round_read(lines, "\n".join(text), "round-1.md")
    print(name, [(f.number, f.verdict[0]) for f in got.findings], [(n, why) for _, n, why in got.errors])
```

| Text | At the base | At the target | With the three fixes below |
|---|---|---|---|
| 1 | finding 1 `open`, nothing refused | finding 1 `rejected`, nothing refused | line 18 refused, finding 1 not read |
| 2 | finding 1 read, nothing refused | line 18 refused, finding 1 not read | as at the base |
| 3 | findings 1 and 3 read, nothing refused | line 12 refused | as at the base |
| 4 | finding 4 read, nothing refused | line 13 refused, and told to give the quoted finding another number | line 13 refused, and told to quote it behind a `>` mark |
| 5 | finding 1 read, nothing refused | as at the base | as at the base |

## Findings

### 1. An example in a closed fence of four backticks is still read as the record's own, and a quoted `verdict: rejected` closes an open `must` with no word

```aicd
severity: must
kind: decision changed
location: `apps/desktop/src/daemon/record-lines.ts:310`, `pr-check/lib/record_lines.py:417`
evidence: executed text 1 of the script above at 129da2945 and at the target
recurs: round-1#1
```

Why it matters: a review pastes a run's output in a fence of three backticks and closes it with four, which Markdown takes. Below it, it shows a slip as an example, in a fence of four that closes with four: a line of three backticks, then a close block. Markdown and the base read the block as text. The target reads it as the record's own, so finding 1 is `rejected`, nothing is refused, and the merge goes on over an open `must`. A quoted `confirms:` passes the same way. S10 says of such a block that it "is no block of the record". The example's writer made no slip in it. It takes two such fences in one record, and no version in the history holds them. It is a `must` for what it does with no word, as findings 1 and 2 of round 1 were.

The defect stands in `recordLines`, where finding 1 of round 1 stood. The rule pairs fences of three by itself first, and there the first fence ends at the lone line inside the example. The two longer lines between are then passed over, and the example's own last line opens nothing. The end that Markdown gives (`longEnds`) is asked only where the rule finds none. The build's rule did the same before the pass, so this is no regression of it.

The fix takes the end Markdown gives each fence of three wherever Markdown leaves no fence of the text open, and keeps the rule's own pairing for the other texts. The round wrote every text of up to six of eleven lines and blocks, 1,948,705 in all. In 170,593 every fence closes and a block stands. At the target 72 of those hold an example that is read as the record's own, at the base and with the fix none. The three sound texts of round 1 that the base read and the target refused are read too.

```diff
--- a/apps/desktop/src/daemon/record-lines.ts
+++ b/apps/desktop/src/daemon/record-lines.ts
@@ -118,17 +118,16 @@ const isShort = (run: Run | null | undefined): run is Run & { length: 3 } => run
 
 /**
  * The fences of three backticks as Markdown has them: `openAt` holds for each
- * line the opener of the one open there, or -1, and `longEnds` the end of each
- * that a longer run closes, by its opener's line, where Markdown leaves no
- * fence of the text open. A block that never closes is refused by itself, so
+ * line the opener of the one open there, or -1, and `markdownEnds` the end of
+ * each, by its opener's line, where Markdown leaves no fence of the text open. A block that never closes is refused by itself, so
  * it holds none below it here. A fence ends at the first bare run below it
  * that is as long, a block's closer among them, and one in a list also at the
  * first line indented less than its item, so a closing line at the line's
  * start opens a fence of its own there.
  */
-function markdownFences(lines: readonly string[], runs: readonly (Run | null)[], opensBlock: (index: number) => boolean): { openAt: number[]; longEnds: Map<number, number> } {
+function markdownFences(lines: readonly string[], runs: readonly (Run | null)[], opensBlock: (index: number) => boolean): { openAt: number[]; markdownEnds: Map<number, number> } {
   const openAt: number[] = [];
-  const longEnds = new Map<number, number>();
+  const markdownEnds = new Map<number, number>();
   // How far the text of each list item that is open is indented, and the fence that is open with its own item's indent.
   const items: number[] = [];
   let at = -1;
@@ -143,7 +142,7 @@ function markdownFences(lines: readonly string[], runs: readonly (Run | null)[],
     if (blank) continue;
     if (opener !== null) {
       if (run !== null && run.bare && !run.marked && run.character === opener.character && run.length >= opener.length && run.width <= base + 3) {
-        if (isShort(opener) && !isShort(run)) longEnds.set(at, index);
+        if (isShort(opener)) markdownEnds.set(at, index);
         at = -1;
       }
       continue;
@@ -153,7 +152,7 @@ function markdownFences(lines: readonly string[], runs: readonly (Run | null)[],
     if (!prefix.includes(">") && stripped(prefix) !== "") items.push(columnsOf(prefix));
     if (run !== null && run.width <= (items.at(-1) ?? 0) + 3) [at, base] = [index, items.at(-1) ?? 0];
   }
-  return { openAt, longEnds: at === -1 ? longEnds : new Map() };
+  return { openAt, markdownEnds: at === -1 ? markdownEnds : new Map() };
 }
 
 /** Where the blocks of a record stand among its lines, each without its line end, with `openers` as the lines that open one. */
@@ -162,7 +161,7 @@ export function recordLines(lines: readonly string[], openers: readonly string[]
   const words = openers.map((opener) => opener.slice(FENCE.length));
   const opensBlock = (index: number): boolean => openers.includes(lines[index] ?? "");
   const runs = lines.map(runOf);
-  const { openAt: inShort, longEnds } = markdownFences(lines, runs, opensBlock);
+  const { openAt: inShort, markdownEnds } = markdownFences(lines, runs, opensBlock);
   // For each line, the first line from it on that opens a block, the first that ends a comment, and the first that can close a longer fence.
   const nextOpener: number[] = new Array<number>(count + 1).fill(count);
   const nextEnd: number[] = new Array<number>(count + 1).fill(count);
@@ -306,8 +305,8 @@ export function recordLines(lines: readonly string[], openers: readonly string[]
     if (isShort(run)) {
       const stop = nextOpener[index] ?? count;
       if (stop !== ends.stop) ends = { stop, of: shortEnds(index, stop) };
-      const long = longEnds.get(index) ?? count;
-      const last = ends.of.get(index) ?? (long < stop ? long : undefined);
+      const own = markdownEnds.get(index) ?? count;
+      const last = own < stop ? own : ends.of.get(index);
       if (last !== undefined) {
         hide(index, last, true);
         index = last + 1;
--- a/apps/desktop/test/record-lines.test.ts
+++ b/apps/desktop/test/record-lines.test.ts
@@ -105,6 +105,7 @@ const REFUSED: Placed[] = [
   { name: "a block between two fences of four backticks closed with three", lines: [`${F}\`ts`, "a", F, ...FINDING, `${F}\``, "b", F, ...CLOSE], blocks: [], refusals: [[4, inUneven(1, 3)], [11, inShort(10)]] },
   { name: "a block below a fence in a list inside one of prose, which the list's closing line ends", lines: [`${F}sh`, `- ${F}`, "  a", `  ${F}`, F, ...FINDING, ...CLOSE], blocks: [10], refusals: [[6, inShort(5)]] },
   { name: "a block in a longer fence below one closed with three backticks", lines: [`${F}\`ts`, "a", F, `${F}\``, "b", `${F}\``, ...FINDING, `${F}\``], blocks: [], refusals: [[7, inUneven(6, 3)]] },
+  { name: "a block below a lone fence of three backticks in a longer fence, below a fence that a longer run closes", lines: [F, "a", `${F}\``, `${F}\`md`, F, ...CLOSE, `${F}\``], blocks: [], refusals: [[6, inUneven(4, 5)]] },
   { name: "a block between a longer fence left open and one closed with three backticks", lines: [`${F}\`ts`, "a", ...FINDING, `${F}\``, "b", F, ...CLOSE], blocks: [], refusals: [[3, inUneven(1, 9)], [10, inShort(9)]] },
   { name: "a block below a longer fence that closes one of three backticks, above another longer one", lines: [F, `${F}\``, "a", ...FINDING, `${F}\``, "b"], blocks: [], refusals: [[4, inUneven(2, 1)]] },
   { name: "a block in a longer fence below one longer still that is left open", lines: [`${F}\`\``, "a", `${F}\``, ...FINDING, `${F}\``], blocks: [], refusals: [[4, inOddFence(3, 1)]] },
--- a/pr-check/lib/record_lines.py
+++ b/pr-check/lib/record_lines.py
@@ -247,14 +247,14 @@ def _uneven_in(lines, runs, first, last):
 
 def _markdown_fences(lines, runs):
     """The fences of three backticks as Markdown has them,
-    `(open_at, long_ends)`: for each line the opener of the one open there, or
-    None, and `{opener: closer}` of each that a longer run closes, where
-    Markdown leaves no fence of the text open. A block that never closes is
+    `(open_at, markdown_ends)`: for each line the opener of the one open there,
+    or None, and `{opener: closer}` of each, where Markdown leaves no fence of
+    the text open. A block that never closes is
     refused by itself, so it holds none below it here. A fence ends at the
     first bare run below it that is as long, a block's closer among them, and
     one in a list also at the first line indented less than its item, so a
     closing line at the line's start opens a fence of its own there."""
-    open_at, long_ends = [], {}
+    open_at, markdown_ends = [], {}
     # How far the text of each list item that is open is indented, and the
     # fence that is open with its own item's indent.
     items, at, base = [0], None, 0
@@ -277,8 +277,8 @@ def _markdown_fences(lines, runs):
                 and run.length >= runs[at].length
                 and run.width <= base + 3
             ):
-                if _is_short(runs[at]) and not _is_short(run):
-                    long_ends[at] = index
+                if _is_short(runs[at]):
+                    markdown_ends[at] = index
                 at = None
             continue
         while indent < items[-1]:
@@ -288,14 +288,14 @@ def _markdown_fences(lines, runs):
             items.append(_columns(prefix))
         if run is not None and run.width <= items[-1] + 3:
             at, base = index, items[-1]
-    return open_at, long_ends if at is None else {}
+    return open_at, markdown_ends if at is None else {}
 
 
 def record_lines(lines):
     """`RecordLines` of LINES, a record's, each without its line end."""
     count = len(lines)
     runs = [_run_of(line) for line in lines]
-    in_short, long_ends = _markdown_fences(lines, runs)
+    in_short, markdown_ends = _markdown_fences(lines, runs)
     # For each line, the first line from it on that opens a block, the first
     # that ends a comment, and the first that can close a longer fence.
     next_opener, next_end = [count] * (count + 1), [count] * (count + 1)
@@ -414,9 +414,9 @@ def record_lines(lines):
             if next_opener[index] != ends_stop:
                 ends_stop = next_opener[index]
                 ends = _short_ends(runs, index, ends_stop)
-            last = ends.get(index)
-            if last is None and long_ends.get(index, count) < ends_stop:
-                last = long_ends[index]
+            last = markdown_ends.get(index, count)
+            if last >= ends_stop:
+                last = ends.get(index)
             if last is not None:
                 hide(index, last, True)
                 index = last + 1
```

```aicd
verdict: fixed c625eed40
answer: As the round gives it, in both readers, with its row. Of every text of up to six of eleven pieces, 227,147 close every fence and hold a block; 472 of them had an example read as the record's own with nothing refused at the round's target, and 400 do now. Each of the 400 holds a fence of three behind a list's mark that is never closed, which the round's pieces did not have; it is left on the orchestrator's word and stands in `gaps.md` *Not done*. The unit `recordLines`, each path of its text for a fence of three: Markdown's own end above the next block, held by the row "a block below a lone fence of three backticks in a longer fence, below a fence that a longer run closes" and by "a line of three backticks behind five spaces"; Markdown's end past it, and none, held by the rows of S11 for a block below a fence left open; the rule's own pairing where the text leaves a fence open, held by "a fence left open above one that closes". Mutants of the changed lines for the three findings, in the four modules: 31, of which 7 survived at first. Six are red against rows added in 42ece7a32. The seventh drops the question whether the opener that Markdown ends is one of three, and is equivalent, since `markdownEnds` is asked at a fence of three alone. Cases that drive another program: none in `apps/desktop/test/record-lines.test.ts`, `apps/desktop/test/round-record.test.ts`: the Python readers, each run to its end
location: `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/trail/phases/phase-2.md`, `apps/desktop/test/record-lines.test.ts`
```

### 2. A sound review that quotes a lone line of three backticks and, below it, an example of a block is refused, where the base read it

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/record-lines.ts:330`, `pr-check/lib/record_lines.py:469`
evidence: executed text 2 of the script above at 129da2945 and at the target
regression: round-1#1
recurs: round-1#1
```

Why it matters: a review shows in a fence of four backticks how a text ends, with one line of three in it. Below that it quotes a block in a second fence of four. Both fences close as they open, so Markdown and the base leave no doubt, and the target refuses the record. A person sees the stage fail over formatting, which is the harm the issue names. Of the four further signs this is the only one that refuses such a record. The round ran 64,000 records of 40 kinds of prose. The parser and the base read 10,731 of them clean, and the target refuses 454 of those, each for this sign. No version in the repository's history holds the shape, so it is `should`.

The unit is `recordLines`, which finding 1 of round 1 stood in too, and the pass's own lines on `uneven` make the defect. H3 of `frame/design.md` refuses a block in a quotation where another fence says that a longer one was closed with another length than its own. The fix takes each lone line of three above the quotation as saying so. The paste-ready fix of round 1 did that too, so the mistake began in my text and not in the frame.

A fence whose opener names a language ends no fence above it, so a mismatch above cannot have made it a false pair. The pass asks this of a longer fence left open above (`run.bare`) and not of a lone line of three. With the same question here and the fix of finding 1 the target refuses 190 of the 454, each with a bare opener, which can be the end of the fence above it. An example that holds the lone line itself stays refused as well, since two mismatched fences give the same lines. The cost is one text of 10,648 built records whose last finding is then lost, the shape `gaps.md` names first. The sentences of H3, the two documents and the changelog hold as they stand.

```diff
--- a/apps/desktop/src/daemon/record-lines.ts
+++ b/apps/desktop/src/daemon/record-lines.ts
@@ -327,7 +329,8 @@ export function recordLines(lines: readonly string[], openers: readonly string[]
     for (let at = first + 1; odd === undefined && at < last; at += 1) if (opensToo(runs[at])) odd = at;
     // A fence of three backticks that stands alone at this longer fence, or at one above it, says that a fence was closed with another length than its own, so each longer one below it may pair with the wrong end.
     // So does a bare one that stands alone below a longer fence of backticks, as the end of the fence that this one's last line opened.
-    const alone = uneven.find((each) => each.index < last && each.character === run.character)?.index ?? (run.character === "`" && lone > last ? lone : undefined);
+    // One above it says so only where this one's opener is bare, since a line that names a language ends no fence.
+    const alone = uneven.find((each) => each.index < last && each.character === run.character && (each.index > first || run.bare))?.index ?? (run.character === "`" && lone > last ? lone : undefined);
     const why = odd !== undefined ? inOddFenceSays(first + 1, odd + 1) : alone !== undefined ? inUnevenFenceSays(first + 1, alone + 1) : null;
     if (why === null) continue;
     for (let at = nextOpener[first] ?? count; at < last; at = nextOpener[at + 1] ?? count) {
--- a/pr-check/lib/record_lines.py
+++ b/pr-check/lib/record_lines.py
@@ -466,7 +467,16 @@ def record_lines(lines):
         says = IN_ODD_FENCE
         if odd is None:
             says = IN_UNEVEN_FENCE
-            odd = next((n for n, ch in uneven if n < last and ch == run.character), None)
+            # One above it says so only where this one's opener is bare, since a
+            # line that names a language ends no fence.
+            odd = next(
+                (
+                    n
+                    for n, ch in uneven
+                    if n < last and ch == run.character and (n > first or run.bare)
+                ),
+                None,
+            )
         # So does a bare one that stands alone below a longer fence of
         # backticks, as the end of the fence that this one's last line opened.
         if odd is None and run.character == "`" and lone > last:
--- a/apps/desktop/test/record-lines.test.ts
+++ b/apps/desktop/test/record-lines.test.ts
@@ -84,6 +84,7 @@ const QUOTATIONS: Placed[] = [
   { name: "a quotation that holds fences of three backticks that pair", lines: [`${F}\`md`, `${F}ts`, "a", F, ...FINDING, `${F}\``], blocks: [] },
   { name: "a quotation above a longer fence that holds a lone fence of three backticks", lines: [`${F}\``, ...FINDING, `${F}\``, `${F}\``, F, `${F}\``], blocks: [] },
   { name: "a quotation below a longer fence behind an indent that holds a lone fence", lines: [`      ${F}\``, `- ${F}sh`, `      ${F}\``, `${F}\``, ...FINDING, `${F}\``], blocks: [] },
+  { name: "a quotation whose fence names a language, below a longer fence that quotes a lone line of three backticks", lines: [`${F}\`md`, "The block ends with:", F, `${F}\``, `${F}\`md`, ...FINDING, `${F}\``], blocks: [] },
   { name: "a quotation above a bare fence in a list that is left open", lines: [`${F}\``, ...FINDING, `${F}\``, `- ${F}`], blocks: [] },
   { name: "a quotation below a fence of tildes that holds a lone fence of three backticks", lines: ["~~~", F, "~~~", `${F}\``, ...FINDING, `${F}\``], blocks: [] },
   { name: "a quotation above a comment and a fence left open of another character", lines: [`${F}\``, ...FINDING, `${F}\``, "<!-- a", "~~~", ...CLOSE], blocks: [9] },
```

```aicd
verdict: fixed c625eed40
answer: As the round gives it, in both readers, with its row. Of 17,576 records of three findings and 26 kinds of sound prose after each, the base read 6,156 clean; the round's target refused 1,404 of those and the fix refuses 1,052: those whose example holds a lone line of three itself, and those whose example opens with a bare fence of four below such a line, both of which the round names as left. No sound record loses a finding with no word. The last findings of the 5,832 records of round 1's close are lost with no word in 151, as before. The unit `recordLines`, each path of the sign: a lone line in the quotation itself, one above a bare opener, one above an opener with a word, and one below, each held by a row of the table; each break of the condition is red. Cases that drive another program: none in `apps/desktop/test/record-lines.test.ts`, `apps/desktop/test/round-record.test.ts`: the Python readers, each run to its end
location: `apps/desktop/test/record-lines.test.ts`
```

### 3. The refusal of a skipped number names a finding that two separate quotations make up, and tells a review that quotes an earlier finding to change its number

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/round-record.ts:174`, `apps/desktop/src/daemon/round-record.ts:104`, `pr-check/skills/code-review/scripts/chain_check.py:902`, `pr-check/skills/code-review/scripts/chain_check.py:505`
evidence: executed texts 3 and 4 of the script above at the target
regression: round-1#1
```

Why it matters: this is the case that was read in the code and not run. The new function follows the blanked lines and does not see where one quotation ends. A heading quoted alone, in a closed fence of three backticks or in a longer one, stays in mind over blank lines until the next quotation, and a block there is told as that finding's. In text 3 the sentence says that the heading "stands between two lines of tildes or of four or more backticks", and it stands between two of three. Nothing the sentence asks for ends the refusal, but for the number.

In text 4 a verifying round whose own findings go on from 4 quotes finding 2 of round 1 whole. The sentence tells its writer to give the example "a number the record holds", which would falsify the quotation. A quotation behind `>` passes, and the sentence does not say so.

Both need a record whose own numbers leave a gap. None of the 1,186 round records with findings in the history leaves one, so the refusal itself costs little against the silence it ends, and I would keep it. A verifying round that numbers from 1 may quote any finding of an earlier round, as text 5 and two more shapes show.

The unit is `skippedFindings`, which the pass made. H3 says that a record is refused at a finding "that a quotation holds with its heading and its block", one quotation, and the fix asks only that no shown line stands between the two. The fix below reads each quotation by itself.

```diff
--- a/apps/desktop/src/daemon/record-lines.ts
+++ b/apps/desktop/src/daemon/record-lines.ts
@@ -56,6 +56,8 @@ export interface PlacedBlock {
 
 /** What a record's lines hold. */
 export interface RecordLines {
+  /** Each quotation that holds a block's opener: the lines of its fence. */
+  quotations: PlacedBlock[];
   /** Each block that is the record's own, in the file's order. */
   blocks: PlacedBlock[];
   /** Each opener refused for where it stands, by its 0-based line, in no order. */
@@ -337,6 +340,7 @@ export function recordLines(lines: readonly string[], openers: readonly string[]
   }
   for (const { first, why } of placed) if (why !== null) refusals.push({ index: first, why });
   return {
+    quotations: quotations.map(({ first, last }) => ({ first, last })),
     blocks: placed.filter(({ why }) => why === null).map(({ first, last }) => ({ first, last })),
     refusals,
     notices,
--- a/apps/desktop/src/daemon/round-record.ts
+++ b/apps/desktop/src/daemon/round-record.ts
@@ -20,7 +20,7 @@
 // It reads no file, so a test and the daemon read alike.
 import { gfmLines, stripped } from "./markdown-walk";
 import { CLOSE_BLOCK, FINDING_BLOCK, ROUND_BLOCK, ROUND_RECORD, type Block, type FindingKind, type Kind, field, read } from "./record-blocks";
-import { OPENERS_READ, shownLines } from "./record-lines";
+import { OPENERS_READ, recordLines, shownLines } from "./record-lines";
 
 /** A reference to an earlier round's record, and to one of its findings where it names one, at its 1-based line. */
 export interface Reference {
@@ -102,7 +102,7 @@ const NO_NUMBER = "no number: a finding's heading reads `### <n>. <symptom>`, an
 const NO_FINDING_BLOCK = `no finding block: under its heading a finding holds one \`aicd\` block opening with \`severity:\`, as \`${ROUND_TEMPLATE}\` shows`;
 
 const skippedSays = (number: string): string =>
-  `no finding ${number} is read, since its heading stands between two lines of tildes or of four or more backticks that read as a quotation, and the record numbers a finding above ${number} outside one: end each fence above the heading with as many marks as it opens with, or, for an example, give it a number the record holds`;
+  `no finding ${number} is read, since its heading stands between two lines of tildes or of four or more backticks that read as a quotation, and the record numbers a finding above ${number} outside one: end each fence above the heading with as many marks as it opens with, or, for an example, quote it behind \`>\``;
 
 /** The level of the ATX heading a line is, 1 to 6, or null where it is none, as `pr-check/lib/lines.py#heading_level` reads it. */
 function headingLevel(line: string): number | null {
@@ -173,17 +173,18 @@ export function findingSections(text: string): Map<number, { first: number; stop
  */
 function skippedFindings(text: string, held: readonly number[]): { line: number; why: string }[] {
   const lines = gfmLines(text);
-  const shown = shownLines(text);
   const skipped: { line: number; why: string }[] = [];
-  let heading: { line: number; number: string } | null = null;
-  for (const [index, line] of lines.entries()) {
-    if (shown[index] !== "") heading = null;
-    else if (headingLevel(line) !== null) {
-      const number = findingNumber(stripped(line));
-      heading = number === null || held.includes(Number(number)) || !held.some((each) => each > Number(number)) ? null : { line: index + 1, number };
-    } else if (heading !== null && OPENERS_READ.includes(line)) {
-      skipped.push({ line: heading.line, why: `${stripped(lines[heading.line - 1] ?? "")} ${DASH} ${skippedSays(heading.number)}` });
-      heading = null;
+  for (const { first, last } of recordLines(lines).quotations) {
+    let heading: { line: number; number: string } | null = null;
+    for (let index = first + 1; index < last; index += 1) {
+      const line = lines[index] ?? "";
+      if (headingLevel(line) !== null) {
+        const number = findingNumber(stripped(line));
+        heading = number === null || held.includes(Number(number)) || !held.some((each) => each > Number(number)) ? null : { line: index + 1, number };
+      } else if (heading !== null && OPENERS_READ.includes(line)) {
+        skipped.push({ line: heading.line, why: `${stripped(lines[heading.line - 1] ?? "")} ${DASH} ${skippedSays(heading.number)}` });
+        heading = null;
+      }
     }
   }
   return skipped;
--- a/pr-check/lib/record_lines.py
+++ b/pr-check/lib/record_lines.py
@@ -130,10 +130,11 @@ Run = collections.namedtuple("Run", "character length info bare marked width shi
 # `(first, last)`, the opener and the closer of each block that is the
 # record's own, in order; `refusals` `(index, why)` of each opener refused for
 # where it stands; `notices` each fence whose word is an opener's and whose
-# line is no opener; and `shown` the lines with every quotation and every
+# line is no opener; `quotations` `(first, last)`, the fence of each quotation
+# that holds an opener; and `shown` the lines with every quotation and every
 # closed fence of prose blanked, where a reader looks for headings. A block's
 # own lines stay in `shown`: none of them that reads as a field is a heading.
-RecordLines = collections.namedtuple("RecordLines", "blocks refusals notices shown")
+RecordLines = collections.namedtuple("RecordLines", "blocks refusals notices quotations shown")
 
 
 def _columns(prefix):
@@ -482,6 +492,7 @@ def record_lines(lines):
         [(first, last) for first, last, why in placed if why is None],
         refusals,
         notices,
+        [(first, last) for first, last, _run in quotations],
         shown,
     )
 
--- a/pr-check/skills/code-review/scripts/chain_check.py
+++ b/pr-check/skills/code-review/scripts/chain_check.py
@@ -506,8 +506,8 @@ SKIPPED = (
     "no finding {number} is read, since its heading stands between two lines "
     "of tildes or of four or more backticks that read as a quotation, and the "
     "record numbers a finding above {number} outside one: end each fence above "
-    "the heading with as many marks as it opens with, or, for an example, give "
-    "it a number the record holds"
+    "the heading with as many marks as it opens with, or, for an example, quote "
+    "it behind `>`"
 )
 SECOND_BLOCK = "a second {kind} block: a finding holds one"
 INSIDE = "a {kind} block inside a finding: it stands outside every finding"
@@ -906,20 +906,20 @@ def skipped_findings(reader, text, held):
     record between them. One whose number none follows may be an example, and
     nothing says so."""
     lines = BLOCKS.gfm_lines(text or "")
-    skipped, heading = [], None
-    for index, shown in enumerate(RECORD_LINES.shown_lines(text)):
-        line = lines[index]
-        if shown:
-            heading = None
-        elif reader.heading_level(line) is not None:
-            number = finding_number(line.strip())
-            goes_on = number is not None and any(each > number for each in held)
-            heading = (index, number) if goes_on and number not in held else None
-        elif heading is not None and line in RECORD_LINES.OPENERS:
-            at, number = heading
-            said = SKIPPED.format(number=number)
-            skipped.append((at + 1, f"{lines[at].strip()} {DASH} {said}"))
-            heading = None
+    skipped = []
+    for first, last in RECORD_LINES.record_lines(lines).quotations:
+        heading = None
+        for index in range(first + 1, last):
+            line = lines[index]
+            if reader.heading_level(line) is not None:
+                number = finding_number(line.strip())
+                goes_on = number is not None and any(each > number for each in held)
+                heading = (index, number) if goes_on and number not in held else None
+            elif heading is not None and line in RECORD_LINES.OPENERS:
+                at, number = heading
+                said = SKIPPED.format(number=number)
+                skipped.append((at + 1, f"{lines[at].strip()} {DASH} {said}"))
+                heading = None
     return skipped
 
 
--- a/apps/desktop/test/round-record.test.ts
+++ b/apps/desktop/test/round-record.test.ts
@@ -397,6 +397,8 @@ describe("the reader of a round record", () => {
     // An example of a finding, of a number the record holds or of one that none follows, refuses nothing.
     const example = readRoundRecord(record(ROUND, "## Findings", "### 1. A symptom", FINDING, `${F}\`md`, "### 1. Quoted", FINDING, "### 9. Quoted", FINDING, `${F}\``, "### 2. Another", FINDING));
     expect([example.refusals, example.findings.map(({ number }) => number)]).toEqual([[], [1, 2]]);
+    const parted = readRoundRecord(record(ROUND, "## Findings", "### 1. A symptom", FINDING, F, "### 2. Quoted", F, "", "~~~", FINDING, "~~~", "### 3. Another", FINDING));
+    expect([parted.refusals, parted.findings.map(({ number }) => number)]).toEqual([[], [1, 3]]);
   });
 
   it("names the block of a second finding that may be an example at its opener, led by the finding's heading, once, and returns the findings around it with their closes (S11 of #2104)", () => {
```

```aicd
verdict: fixed c625eed40
answer: The round's diff, in both readers, with its case. The sentence ends in the build's words: "or, for an example or a finding of another round, quote it behind `>`", and a case holds that a finding of round 1 quoted so is read past in a record that numbers from 4. Cases that drive another program: none in `apps/desktop/test/record-lines.test.ts`, `apps/desktop/test/round-record.test.ts`: the Python readers, each run to its end
location: `apps/desktop/src/daemon/record-lines.ts`, `pr-check/lib/record_lines.py`, `apps/desktop/test/round-record.test.ts`
```

## Confirmations

```aicd
confirms: round-1#1
```

What holds: text 1 of round 1's script is refused at both hidden blocks, lines 16 and 21, and `roundRecordOf` stops on both shapes it accepted before. The round built its own set, three findings with one of 22 shapes of a fix after each, 10,648 records. 1,597 lose a finding with no word at the base, 1,150 at f37bf2738 and 187 at the target, and in each of the 187 what is lost stands at the record's end. None of the 343 the base read whole and clean is refused. The pairs that still lose one are those of `gaps.md` *Not done*, so its sentences hold: two longer fences left open around the finding, and two lines of tildes behind at most three spaces. The changelog promises no more than that: its third point lists what is refused, and its fourth names the skipped number alone. Of the close's claim on breaks, the round took seven of its own in the new lines of `record-lines.ts`, and each failed a case. Finding 2 above is what the wider sign costs.

```aicd
confirms: round-1#2
```

What holds: text 2 of round 1's script leaves finding 1 open and refuses line 13, and a verifying round that quotes `confirms: round-1#2` in a fence of three stops. The wider refusal is right where it goes past my text: a closing line at the line's start does not close a fence in a list for Markdown, which opens a new one there, and the base refused those records too. An example in a fence of four is another text, and finding 1 above holds it. A fence of three closed by a longer run now lets the block below it be read, as Markdown and the base do, which f37bf2738 did not where an example stood below. S9, H3 and the row of `frame/plan.md` agree with the code. A run whose notes leave a fence of three open is refused in `trail/gate.md`, as at the base, and Owlery names the line.

```aicd
confirms: round-1#3
```

What holds: text 3 of round 1's script reads findings 1 and 2 and refuses nothing, in both readers. A fence of tildes behind a list's mark keeps its refusal, held by a row.

```aicd
confirms: round-1#4
```

What holds: each sentence of `changelog.md` was read against the refusals of `record-lines.ts` and `round-record.ts`, and none says something false of the target.

What matched: the two readers agree. Three sets of 100,000 generated texts gave the same blocks, refusals, notices and shown lines, and 40,000 generated round records the same findings and refused lines.

What matched: the history reads as before. Of 10,506 versions of the Markdown texts below a folder `threads/`, no block differs from the base or from f37bf2738, no line is newly refused, and none of the 1,627 versions of a round record reads otherwise. 30 texts, of `frame/design.md` and of phase records, lose a refusal against the base.

What matched: against the `commonmark` parser, over the 29,791 combinations of round 1, the target reads 19,747 of the blocks the parser shows, where f37bf2738 read 19,607. The three it refuses and the base read clean are the three of round 1.

The two editions of `docs/aicd.md` say one thing, and the two roles, the form and the implement skill say that four close with four.

`node apps/desktop/scripts/case-candidates.mjs --new f37bf2738` printed no line. With 129da2945 it printed the seven of round 1, and each stands for the reason given there. `node scripts/file-sizes-notice.mjs --grew 129da2945` named no file.

Cases that drive another program:
- none in `apps/desktop/test/record-lines.test.ts`, `apps/desktop/test/round-record.test.ts`, `apps/desktop/test/left-steps.test.ts`: the Python readers, each run to its end; `apps/desktop/test/inspection-records.test.ts`, `apps/desktop/test/decision-record-text.test.ts`: functions called with values

## Nits

| What differs | Location |
|---|---|
| It says that a step or a decision below a fence left open in `decisions.md` "is read as any other block is". It is refused again, as the close of finding 2 of round 1 says | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/trail/phases/phase-2.md` *What this phase found* |
| It says that only a line of three backticks alone "counts as the lower fence that can end an example". The block's own last line counts too | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/trail/phases/phase-2.md` *What this phase found* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the files of the built app, the lint and the typecheck, which the round did not run | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md` *Not verified* | the orchestrator's broad gate |

## Probes

| Command | Result |
|---|---|
| The script above, `python3 -B` from the root of a clone at 129da2945, at the target, and at the target with the three fixes | the table under it |
| The script of round 1 at the target, and `roundRecordOf` bundled with `esbuild` at each commit | texts 1 and 2 refused with their lines, text 3 read whole; the two mismatched shapes and the quoted `confirms:` stop |
| 64,000 records of three kinds of prose between two blocks, against `commonmark`, the base, f37bf2738 and the target | 10,731 clean at the base with the last block shown by the parser. At the target 454 of them refused, with the fixes 190 |
| 1,948,705 texts of up to six of eleven lines and blocks, against `commonmark` | in the 170,593 whose fences all close, an example read as the record's own: none at the base, 72 at the target, none with the fixes |
| 10,648 records of three findings and 22 shapes of a fix | silent losses: 1,597 at the base, 1,150 at f37bf2738, 187 at the target, 188 with the fixes |
| 3 sets of 100,000 generated texts, and 40,000 round records, through both readers | 0 differ, and 0 with the fixes on 100,000 and 40,000 |
| 10,506 texts of the history through the base, f37bf2738 and the target | no block differs, none newly refused, and the same with the fixes |
| 1,627 versions of a round record, 1,186 with findings, for a gap in their numbers | none |
| Seven breaks of the new lines of `record-lines.ts`, each against `record-lines.test.ts` and `round-record.test.ts` | seven failed |
| `node scripts/test-in-electron.mjs` over `record-lines`, `round-record`, `record-closes`, `comment-batch`, `records-migration-texts`, `inspection-records`, `decision-record-text`, `record-blocks`, `closing-memo` and `prerequisites-record`, with the three fixes in the clone | 203 passed of 203 |
| `record-lines` and `round-record` with the added cases of findings 2 and 3 and without the fixes | 2 failed of 21, one for each finding |
| 40,000 lines of fences that close none of each other through `read` | 1.6 s |
