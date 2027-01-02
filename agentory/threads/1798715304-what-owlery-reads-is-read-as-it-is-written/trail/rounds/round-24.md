# Review round 24: 1798715304-what-owlery-reads-is-read-as-it-is-written

```aicd
target: 78d8d69926d87d4555af8a5639be2bba8de66281, fixes 37ff72338..78d8d6992
```

The four mends hold. One `should` is left: the mend of the quoted run puts the false sentence first in a mirror case, where an earlier run left a fence open. The record is refused before and after, and no verdict reads otherwise. Nothing here withholds the pull request.

## Findings

### 1. Below a run that left a fence open, a sound section is now told first that its own closed fence is still open

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/inspection-runs.ts`, `pr-check/lib/inspection_runs.py`, `apps/desktop/test/inspection-runs.test.ts`
evidence: executed `readInspection` at 3884524d9 and at the target on a run 1 that leaves a bare fence open below its verdict, and a run 2 with a closed bare fence above its own
regression: round-23
```

Why it matters: the daemon shows the first refusal alone, and it names a line that is right.

````text
## Run 1

(a block whose verdict is `cleared`)

```
a

## Run 2

```
b
```

(a block whose verdict is `withheld`)
````

At 3884524d9 the one refusal was at `## Run 2`, and it says to close the fence above it, which mends the file. Now the first is at run 2's verdict: "the fence at line 15 is still open here". Line 15 is the end of run 2's own closed fence. The helpful sentence comes second, and the check prints both. Read as a whole, run 1's fence ends where run 2's opens. `besideQuotes` blanks that opening line in run 2, so the closing one is left alone.

Only a file kept by hand comes to it, since a section that leaves such a fence open is refused at the hand-over. It is refused either way: of 150,000 random texts none is refused otherwise and no verdict changes. In 2,265 of them the heading's sentence is no longer first, and in 1,006 it newly is. So it can be filed.

The fix puts the refusals in the file's order. The quoted heading stands above whatever follows from its fence:

```diff
--- a/apps/desktop/src/daemon/inspection-runs.ts
+++ b/apps/desktop/src/daemon/inspection-runs.ts
@@ -133,3 +133,4 @@
   }
-  return { ...got, blocks, refusals };
+  // By line, since a reader shows the first, and what is refused below such a fence may only follow from it.
+  return { ...got, blocks, refusals: refusals.sort((a, b) => a.line - b.line) };
 }
--- a/pr-check/lib/inspection_runs.py
+++ b/pr-check/lib/inspection_runs.py
@@ -178,3 +178,5 @@
         unplaced = (unplaced - held) | {heading + 1}
-    return found, refusals, unplaced
+    # By line, since the daemon shows the first, and what is refused below such a
+    # fence may only follow from it.
+    return found, sorted(refusals, key=lambda each: each[0]), unplaced
 
```

With it the heading's sentence is lost as the first in none of the 150,000, the 16 cases of `inspection-runs.test.ts` hold, and 40,000 texts read alike in both languages. It owes the row above, read for its first refusal.

```aicd
verdict: deferred #2250
answer: The record is refused before and after, and only a file kept by hand reaches it. #2250 holds it as its third point, and this record holds the tested fix. `gaps.md` names it.
```

## Confirmations

Round 23 closed no finding as fixed, so this round owes no confirmation.

What matched: a run quoted above its section's own verdict, in four backticks with a word or none and in tildes, with one quotation or two, and with one above and one below. Each gets the heading's sentence alone, and the section's verdict reads. Both languages blank the same lines, in 40,000 random texts as by reading.

What matched: the changelog against the reader of v0.23.0. 25 sections, one or more for each case its first, third to sixth and eighth point and its point on an example name, were handed to both readers. Each case it calls refused is refused, and each it calls taken is taken. "Still refused" is true of a block in `<pre>` or `<textarea>`, and "Before, it failed for that line" is true of an open comment and of quoted code left open in a list. The seventh point, an inspection taken back, says what rounds 22 and 23 ran.

What matched: the sentence of `fields.py` and the two comments of `rule_changes.py`. `parse` alone says that sentence, of a line in `## Rule changes`, and a comment above that section is read past.

What matched: `docs/architecture.md` and its Korean edition say one thing, that HTML such as `<pre>` that never ends keeps the directory. The memo's reader refuses it and a fence outside every list, and reads past a `<div>` and a fence in a list.

What matched: the new rows. The one of `record-lines.test.ts` reads the block below the closed `<textarea>` at its line. The one of `pr-check-rule-changes.test.ts` pins the new sentence.

`node apps/desktop/scripts/case-candidates.mjs --new 37ff72338` printed one line, `unasserted`, `inspection-runs.test.ts:165`. The case stands, since its assertions stand in `bothRead`.

Cases that drive another program: none in `apps/desktop/test/inspection-runs.test.ts`, `apps/desktop/test/record-lines.test.ts`, `apps/desktop/test/pr-check-rule-changes.test.ts`: the check's readers, each run to its end before the case reads

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the files of the built app, the lint and the typecheck | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md` *Not verified* | the orchestrator's broad gate |

## Probes

| Command | Result |
|---|---|
| `readInspection` at 3884524d9 and at the target on 10 texts by hand and 150,000 random ones | finding 1, *Confirmations* |
| `sectionOf` of v0.23.0 and of the target on 25 sections | as the changelog says |
| 40,000 random texts through `readRuns` and `inspection_runs.read` | 0 differ |
| The cases of `inspection-runs.test.ts` through a small runner in the clone and not through the suite | 16 hold |
