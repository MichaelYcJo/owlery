# Review round 22: 1798715304-what-owlery-reads-is-read-as-it-is-written

```aicd
target: 7a373eef2caea03fca8464ec931f8a505aee3f79, fixes 030a51f3b..7a373eef2
```

The three texts of round 21's first finding are refused, and the writer's end of a comment harms nothing a person wrote. Two findings are left. A run taken back by a comment that opens in a list, behind `>` or after another comment on its line still clears, where v0.23.0 and 5e2897eab refused it. And the text of round 21's second finding still gets its false sentence first.

## Findings

### 1. A cleared run still clears where the comment that takes it back opens in a list, behind `>` or behind another tag or comment on its line

```aicd
severity: must
kind: frame gap
location: `apps/desktop/src/daemon/record-lines.ts`, `apps/desktop/src/daemon/inspection-runs.ts`, `pr-check/lib/record_lines.py`, `pr-check/lib/inspection_runs.py`, `apps/desktop/test/inspection-runs.test.ts`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/frame/design.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md`
evidence: executed `readInspection` of v0.23.0, 5e2897eab, a4c6f201b and the target, and `inspection` of each one's `chain_check.py`, on a cleared run 2 below `- <!-- taken back`
recurs: round-21#1
```

Why it matters: the person's page hides the run, and Owlery counts it.

````text
## Run 1

(a block whose verdict is `withheld`)

- <!-- taken back: the case is absent

## Run 2

(a block whose verdict is `cleared`)

-->
````

| Opens with | v0.23.0 and 5e2897eab | a4c6f201b and the target | The rendered page |
|---|---|---|---|
| `- <!--`, `1. <!--`, `> <!--` | refused | `cleared` | run 2 is hidden |
| `<!-- taken back --> <!--` | refused | `cleared` | run 2 is hidden |
| `<div><!--`, `<details><summary>s</summary> <!--` | refused | `cleared` | run 2 is hidden |
| words, a table's cell or inline code before it | `cleared` | `cleared` | run 2 is shown |

The arm of the check gives no refusal either, so a pull request can merge on it. #2104 brought the reading in, and no release holds it. A person seldom opens a comment so, but the cost is a merge on a withdrawn inspection.

S46 and `gaps.md` say that Markdown shows such a run. Its blocks do stand outside the list. But Markdown hands the `<!--` on as it is written, and the browser ends a comment only at a `-->` of the HTML. The `-->` below the run is a paragraph by then, written `--&gt;`, so the page shows nothing from the list on. Words before the opener are another matter, since Markdown escapes the `<!--` there.

The close's other class holds. Where the comment opens at the line's start and ends above the verdict, or opens in a fence, the page shows the verdict. Of the 580,608 texts made for this round, none that opens with `<!--` alone, once, is both hidden and read as cleared. 134,134 with the other openers are, nearly all of them the table's, and the two older readers refuse every one.

The fix counts such a line as the opener of a comment, in both languages. The writer then ends it too, since it asks the same list.

```diff
--- a/apps/desktop/src/daemon/record-lines.ts
+++ b/apps/desktop/src/daemon/record-lines.ts
@@ -63,2 +63,17 @@
   last: number;
+}
+
+/** HTML that opens a line behind nothing but the marks of lists and quotes, which Markdown hands on as it is written. */
+const MARKED_HTML = /^(?:(?:[-*+]|[0-9]{1,9}[.)])[ \t]+|>[ \t]*)*</u;
+
+/** Whether a comment is open at the line's end as a browser reads it, which ends one at the first end and opens none within it. */
+export function leavesCommentOpen(line: string): boolean {
+  let at = 0;
+  for (;;) {
+    const opens = line.indexOf(COMMENT_OPENER, at);
+    if (opens === -1) return false;
+    const ends = line.indexOf(COMMENT_CLOSER, opens + 2);
+    if (ends === -1) return true;
+    at = ends + COMMENT_CLOSER.length;
+  }
 }
@@ -249,3 +264,8 @@
     if (opensHtml(index)) return nextRawEnd[index];
-    if (!leftStripped(lines[index] ?? "").startsWith(COMMENT_OPENER)) return undefined;
+    const line = leftStripped(lines[index] ?? "");
+    if (!line.startsWith(COMMENT_OPENER)) {
+      // Markdown ends such HTML with its list or its tag, and a browser does not end the comment there.
+      if (MARKED_HTML.test(line) && leavesCommentOpen(line)) comments.push({ first: index, last: nextEnd[index + 1] ?? count });
+      return undefined;
+    }
     const last = nextEnd[index] ?? count;
--- a/apps/desktop/src/daemon/inspection-runs.ts
+++ b/apps/desktop/src/daemon/inspection-runs.ts
@@ -37,3 +37,3 @@
 import { type BlocksRead, type Kind, VERDICT_BLOCK, readLines } from "./record-blocks";
-import { recordLines } from "./record-lines";
+import { leavesCommentOpen, recordLines } from "./record-lines";
 import { headingLevel } from "./round-record";
@@ -75,5 +75,6 @@
     for (const [mark] of (lines[index] ?? "").matchAll(COMMENT_MARKS)) {
-      depth += mark === COMMENT_OPENER ? 1 : mark === COMMENT_CLOSER ? -1 : 0;
-      if (depth === 0) return index;
+      depth = Math.max(0, depth + (mark === COMMENT_OPENER ? 1 : mark === COMMENT_CLOSER ? -1 : 0));
+      if (depth === 0 && index > first) return index;
     }
+    if (depth === 0) return index;
   }
@@ -84,3 +85,3 @@
 function endOf(lines: readonly string[], first: number): number {
-  const ends = pairOf(lines, first) ?? lines.findIndex((line, index) => index >= first && line.includes(COMMENT_CLOSER));
+  const ends = pairOf(lines, first) ?? lines.findIndex((line, index) => index >= first + (leavesCommentOpen(lines[first] ?? "") ? 1 : 0) && line.includes(COMMENT_CLOSER));
   return ends === -1 ? lines.length : ends;
--- a/pr-check/lib/record_lines.py
+++ b/pr-check/lib/record_lines.py
@@ -161,2 +161,19 @@
 )
+
+
+# HTML that opens a line behind nothing but the marks of lists and quotes, which
+# Markdown hands on as it is written.
+MARKED_HTML = re.compile(r"(?:(?:[-*+]|[0-9]{1,9}[.)])[ \t]+|>[ \t]*)*<")
+
+
+def leaves_comment_open(line):
+    """Whether a comment is open at LINE's end as a browser reads it, which ends
+    one at the first end and opens none within it."""
+    at = 0
+    while (opens := line.find(blocks.OPENER, at)) != -1:
+        ends = line.find(blocks.CLOSER, opens + 2)
+        if ends == -1:
+            return True
+        at = ends + len(blocks.CLOSER)
+    return False
 
@@ -355,3 +372,8 @@
             return next_raw_end[index]
-        if not lines[index].lstrip().startswith(blocks.OPENER):
+        line = lines[index].lstrip()
+        if not line.startswith(blocks.OPENER):
+            # Markdown ends such HTML with its list or its tag, and a browser does
+            # not end the comment there.
+            if MARKED_HTML.match(line) and leaves_comment_open(line):
+                comments.append((index, next_end[index + 1]))
             return None
--- a/pr-check/lib/inspection_runs.py
+++ b/pr-check/lib/inspection_runs.py
@@ -101,9 +101,12 @@
     depth, last = 0, len(lines)
+    goes_on = record_lines.leaves_comment_open(lines[first])
     for index in range(first, len(lines)):
         for mark in COMMENT_MARKS.findall(lines[index]):
-            depth += {blocks.OPENER: 1, blocks.CLOSER: -1}.get(mark, 0)
-            if mark != blocks.OPENER:
+            depth = max(0, depth + {blocks.OPENER: 1, blocks.CLOSER: -1}.get(mark, 0))
+            if mark != blocks.OPENER and index >= first + goes_on:
                 last = min(last, index)
-            if depth == 0:
+            if depth == 0 and index > first:
                 return index
+        if depth == 0:
+            return index
     return last
```

With it 125,244 of the 134,134 are refused, and nothing the target refuses reads. What it leaves: a comment that an arrow in prose between the opener and the run seems to end, and one behind `</pre>` on its line. 120,000 generated texts read alike in both languages, and none of the 474 versions of an inspection in the history reads otherwise. At the hand-over 576 more of the 314,432 sections of *Confirmations* are refused, each with its verdict between such an opener and a `-->`, as one below a plain `<!--` is already, and every pair of the others is written. One row of the table turns, "in a sentence, in a list and in a fence", whose list is the case here. The fix owes rows for the openers above.

For S46, in place of the sentence that opens "Where Markdown shows the run": "Where the page shows the run, since the comment opens behind words, or ends above it, the run counts." For `gaps.md`, in place of "where the comment opens behind words, in a list or behind `>`": "where the comment opens behind words".

```aicd
verdict: fixed d53d64c593c6e79ace63be239a8a89b5cd64302b
answer: The patch's list of openers is taken, and for each of them no line below its own ends the comment, as the orchestrator asked. So a run's heading or a verdict's block anywhere below it in the file is refused, whatever arrow stands between, and the sentence says to end the comment on its own line. The cause is wider than the openers: Markdown hands such HTML on as it is written and closes it above the end, so the page never ends the comment. The places where that happens were listed against the page as `commonmark` renders it, and the same rule holds for a comment in a tag's HTML that is open at the blank line, in an item of a list with a line indented less above its end, behind the end of a comment that opens above, and behind or inside `<pre>`. `apps/desktop/src/daemon/record-lines.ts` and its Python twin mark such a comment `lone`, and the writer ends each on its line. Of the round's 580,608 texts, the 134,134 that the page hides and 7a373eef2 clears are all refused, and none with an opener of the finding's table reads as cleared, whether the page shows it or not. Of 200,000 texts with more openers, more HTML above them and more arrows, none that the page hides reads as cleared. 120,000 texts read alike in both languages, and the history as before. Two kinds of HTML are left, which `gaps.md` names, and both were read so at 7a373eef2. Cases: a row for each opener of the table and each place above, most with an arrow in prose between the opener and the run, and rows of comments that do end and hide nothing. Mutants: each that survived its first run got a row or went with a condition no text needs, but for the one equal in each language, the guard that reads a tag's HTML once. Cases that drive another program: none in `apps/desktop/test/inspection-runs.test.ts`: the check's reader, run to its end before the case reads
location: `apps/desktop/src/daemon/inspection-runs.ts`, `pr-check/lib/inspection_runs.py`, `apps/desktop/src/daemon/record-lines.ts`, `pr-check/lib/record_lines.py`, `apps/desktop/test/inspection-runs.test.ts`, `docs/aicd.md`, `docs/aicd.ko.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/frame/design.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/changelog.md`
```

### 2. A section that quotes an earlier run in a bare fence of four, or of tildes, is still told first that the fence never closes

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/inspection-runs.ts`, `pr-check/lib/inspection_runs.py`, `apps/desktop/test/inspection-runs.test.ts`
evidence: executed `readInspection` on round 21's own text, a run 3 that withholds and quotes run 2 between two lines of four backticks with no word, and the same with `~~~`
reopens: round-21#2
```

Why it matters: the new sentence is there, second. The chain and the hand-over show the first alone (`inspection-records.ts#refusedAt`), and that is the old one, at run 3's own verdict: "the fence at line 31 never closes [...] delete the fence at line 31 or close it". The fence closes at line 45. Who deletes the fence leaves run 2's quoted `cleared` as the newest verdict, and the record then reads as cleared with no refusal. Run again at the target, both texts do.

The cases quote with `md` after the backticks. A fence with no word that never closes is also taken for the end of one above it, so the verdict above it is refused, and `quotedRuns` drops only what stands inside the fence. The fix reads the part that opens the fence without the fence:

```diff
--- a/apps/desktop/src/daemon/inspection-runs.ts
+++ b/apps/desktop/src/daemon/inspection-runs.ts
@@ -112,2 +112,8 @@
 
+/** The lines of a part to read: those from a fence on that closes below the part, around a run's heading, are blank, since the part read alone would hold that fence left open. */
+function besideQuotes({ above, lines }: Part, closed: readonly { first: number; last: number }[]): string[] {
+  const from = closed.find(({ first, last }) => first >= above && first < above + lines.length && last >= above + lines.length)?.first ?? Infinity;
+  return lines.map((line, index) => (above + index < from ? line : ""));
+}
+
 /** What a text's parts gave, with one refusal at the first run's heading in each fence of the whole text that closes, in place of the refusals and the blocks that stand in the fence. The cut leaves that fence open in one part, which is refused by itself too, so no text is refused for this alone. */
@@ -163,3 +169,4 @@
   const parts = partsOf(all);
-  const reads = parts.map(({ above, lines }) => readLines(lines, kinds, above));
+  const { closed } = recordLines(all);
+  const reads = parts.map((part) => readLines(besideQuotes(part, closed), kinds, part.above));
   const { blocks, refusals, notices } = commentedOut(all, parts, quotedRuns(all, { blocks: reads.flatMap((part) => part.blocks), refusals: reads.flatMap((part) => part.refusals), notices: reads.flatMap((part) => part.notices) }));
--- a/pr-check/lib/inspection_runs.py
+++ b/pr-check/lib/inspection_runs.py
@@ -143,2 +143,11 @@
 
+def _beside_quotes(above, own, closed):
+    """OWN, a part's lines, blank from a fence on that closes below the part,
+    around a run's heading, since the part read alone would hold that fence left
+    open."""
+    end = above + len(own)
+    begins = next((first for first, last in closed if above <= first < end <= last), end)
+    return [line if above + n < begins else "" for n, line in enumerate(own)]
+
+
 def _quoted_runs(lines, got):
@@ -187,3 +196,6 @@
     parts = _parts(whole)
-    reads = [fields.read_lines(lines, kinds, above) for above, lines in parts]
+    closed = record_lines.record_lines(whole).closed
+    reads = [
+        fields.read_lines(_beside_quotes(above, own, closed), kinds, above) for above, own in parts
+    ]
     found = [block for part in reads for block in part.blocks]
```

Both texts then give the one sentence, and run 3's `withheld` reads. Over 120,000 generated texts it refuses the same ones and gives the same verdicts, in both languages. The fix owes the two rows with no word on the fence.

```aicd
verdict: fixed d53d64c593c6e79ace63be239a8a89b5cd64302b
answer: The patch is taken, in fewer conditions: a part is read without the lines of a fence that closes below it, so the one sentence given is the one at the quoted heading, and the verdict above the quotation reads. Rows for a fence of four backticks with no word, in a section that withholds, and for `~~~`. The first is red at 7a373eef2 with the false sentence first. Cases that drive another program: none in `apps/desktop/test/inspection-runs.test.ts`: the check's reader, run to its end before the case reads
location: `apps/desktop/src/daemon/inspection-runs.ts`, `pr-check/lib/inspection_runs.py`, `apps/desktop/test/inspection-runs.test.ts`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/frame/design.md`
```

## Confirmations

```aicd
confirms: round-21#1
```

What holds: each text that finding names is refused at the run's heading by the daemon's reader and the check's arm, as are the three the crafter added. Finding 1 above is another way in.

What matched: the writer's change to a section. 314,432 sections were handed over, with 34 kinds of text above a table, between it and the block, and below the block, in two kinds of line end. In each that was taken, only a line that opens a comment changed, by ` -->` at its end. The verdict, the `confirms:` line and the table stayed. A second pass changed nothing, and run 1 stood as it was once run 2 was written below it, in all 492,672 pairs. An inspection where a person took a run back is refused before the writer touches it, so no withdrawn run comes back to life.

What matched: the sentence of the refusal leads to a mend. In 1,464 refused texts, a `-->` put above the named line, once for each refusal, made the run count, and the comment deleted with its run left run 1's `withheld`, or the next refusal by its line. An inspection of an earlier release needs no mend, since v0.23.0 refuses each line that opens a comment.

What matched: the two readers agree, on 120,000 generated texts, many of whose lines hold marks of comments. The inspector's definition, its form and both editions of `docs/aicd.md` state one rule.

`node scripts/file-sizes-notice.mjs --grew 030a51f3b` named no file.

`node apps/desktop/scripts/case-candidates.mjs --new 030a51f3b` printed ten lines, and each case stands:

- `paired` by bodies, `left-steps.test.ts:180`, `:294`, `:404` and `included-paths.test.ts:75`, and `paired` by titles, `left-steps.test.ts:180` with `chain-start-refusal.test.ts:132`, `cut-files-merge.test.ts:210`, `git-programs.test.ts:799`, `left-steps.test.ts:294` and `stay.test.ts:20`: tables whose title is a row's name.
- `unasserted`, `inspection-runs.test.ts:71`, `:86`, `:107` and `:116`: the assertions stand in `bothRead`. In `:107` the row of a list holds what finding 1 asks to change.

Cases that drive another program: none in `apps/desktop/test/inspection-runs.test.ts`, `apps/desktop/test/left-steps.test.ts`, `apps/desktop/test/pr-check-body-section.test.ts`: the Python readers and the check, each run to its end before the case reads; `apps/desktop/test/chain-standing.test.ts`: the daemon's reader of a head, over files the case commits itself, with git run to its end; `apps/desktop/test/chain-command-inspection-reads.test.ts`: the chain command, which the case runs to its end before it reads

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the files of the built app, the lint and the typecheck, over this round's fixes as well | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md` *Not verified* | the orchestrator's broad gate |

## Probes

| Command | Result |
|---|---|
| 31 texts of a run taken back, by hand, and 580,608 generated ones, through `readInspection` of v0.23.0, 5e2897eab, a4c6f201b and the target. The page is the text rendered by the repository's `commonmark`, with its comments taken out as a browser does | finding 1 |
| `inspection` of `chain_check.py` of the same four, on a repository that holds the text of finding 1 | refused by the two older, `[]` from the other two |
| The cases of `inspection-runs.test.ts` through a small runner in the clone and not through the suite | 13 hold at the target. With both fixes one turns, by the row finding 1 names |
| 474 versions of `inspection.md` in the history through the readers of the five commits | 0 differ, and the writer would change none |
