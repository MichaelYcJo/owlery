# Review round 1: 1798715304-what-owlery-reads-is-read-as-it-is-written

```aicd
target: f37bf27384f6f4d9ec6039a517025980e1f757fd against 129da2945
```

The round reads the diff `129da2945..f37bf2738` alone, phase 2 of the work item. The commits below it hold the frame of all six phases, and phases 1 and 3 to 6 are not judged here.

Findings 1, 2 and 3 each show in one text of the script below. It ran in a clone at the base and at the target, from the repository's root. The daemon's `round-record.ts#readRoundRecord` gave the same on the same shapes.

```python
import sys
sys.path[:0] = ["pr-check/lib", "pr-check/skills/code-review/scripts"]
import chain_check, lines
F = "`" * 3
found = lambda path: [F + "aicd", "severity: must", f"location: `{path}`", F]
head = ["# Review round 1: x", F + "aicd", "target: 0123abc against main", F, "## Findings"]
texts = {
    "1": head + ["### 1. A", *found("a.ts"), "The fix:", F + "`ts", "a();", F,
                 "### 2. B", *found("b.ts"),
                 "### 3. C", *found("c.ts"), "The fix:", F + "`", "c();", F],
    "2": head + ["### 1. A", *found("a.ts"), "A fix pass would write:",
                 F + "md", F + "aicd", "verdict: rejected", "answer: No.", F],
    "3": head + ["### 1. A", *found("a.ts"), "12   const a: string = 1;", " " * 11 + "~~~~~~~",
                 "### 2. B", *found("b.ts"), "30   const b: string = 1;", " " * 11 + "~~~~~~~"],
}
for name, text in texts.items():
    got = chain_check.round_read(lines, "\n".join(text), "round-1.md")
    print(name, [(f.number, f.verdict[0]) for f in got.findings], [(n, why[:70]) for _, n, why in got.errors])
```

| Text | At the base | At the target | With the three fixes below |
|---|---|---|---|
| 1 | finding 1 read, line 28 refused as a fence that never closes | finding 1 read, nothing refused, findings 2 and 3 gone | both hidden blocks refused, lines 16 and 21 |
| 2 | finding 1 `open`, nothing refused | finding 1 `rejected`, nothing refused | the quoted close refused, line 13 |
| 3 | lines 12, 14, 17 and 19 refused | line 14 refused, finding 2 not read | findings 1 and 2 read |

## Findings

### 1. Two findings of a review vanish with no word where a paste-ready fix opens with four backticks and closes with three, twice

```aicd
severity: must
kind: decision changed
location: `apps/desktop/src/daemon/record-lines.ts:243`, `pr-check/lib/record_lines.py:318`, `apps/desktop/role-bundle/agents/proofer.md:88`, `apps/desktop/role-bundle/agents/inspector.md:295`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md:14`
evidence: executed text 1 of the script above at 129da2945 and at the target, and `chain/answers.ts#roundRecordOf` on the same shape, bundled at each
```

Why it matters: this is the case the orchestrator asked about, and the base did better in it. The first fix opens with four backticks and closes with three, so it stays open. The second does the same, and its opener closes the first. Everything between, headings included, reads as one quotation. At the base the leftover last line of three backticks was refused as a fence that never closes, so the round failed with a line. At the target that line "holds its own line alone", nothing is refused, and `roundRecordOf` accepts the answer with finding 1 alone. Findings 2 and 3 are lost, and the merge goes on without them.

The `chosen` row of `frame/plan.md` *Alternatives considered* says that a block prose may be quoting is "refused, and neither read nor passed over", because "a finding lost in silence is the worse end". The build filled this doubt for one sign alone, a third longer fence with none to pair with. An unpaired fence of three backticks inside the quotation is the same sign. The change also tells proofers and inspectors to use fences of four, and names no closing length, so the slip gets likelier.

`gaps.md` *Not done* says that such a finding is not read "as before this change". That holds for two longer fences with nothing else odd, which the base also passed over. It does not hold for this text. The sentence is corrected with the fix.

The fix keeps every quotation of a record whose longer fences hold only fences that pair, and refuses the others, the block of an ordinary example beside a mismatched one among them. With it, both readers agreed on 100,000 generated texts, no text of the 10,488 in the repository's history read otherwise, and `record-lines`, `round-record`, `inspection-records`, `closing-memo`, `prerequisites-record` and `record-closes` passed, 103 of 103. It owes a row for each reader's table, and the head comments of the two modules name the new refusal. It stops where the text gives no sign: two longer fences left open with nothing unpaired inside, two bare lines of tildes, and two mismatched fences with a fence of three left open between them, which pairs with the wrong closing line. Of the 125 texts of the round's combinations that lose a block the base refused, the fix leaves 21, most of them the lines of tildes.

```diff
--- a/apps/desktop/src/daemon/record-lines.ts
+++ b/apps/desktop/src/daemon/record-lines.ts
@@ below `inOddFenceSays`
+export const inUnevenFenceSays = (fence: number, odd: number): string => `the block may be the record's own, since it stands in the longer fence that opens at line ${String(fence)} and the fence of three backticks at line ${String(odd)}, inside a longer fence, has no other to pair with: close the longer fence above the block with as many backticks as it opens with, or, for an example, close or delete the one at line ${String(odd)}`;
@@ below `shortEnds`
+  /** The first fence of three backticks between two lines that pairs with no other there, or undefined. A longer fence opened with four backticks and closed with three leaves such a line inside the quotation it makes with the next one. */
+  const unevenIn = (first: number, last: number): number | undefined => {
+    const ends = shortEnds(first + 1, last);
+    const closers = new Set(ends.values());
+    for (let at = first + 1; at < last; at += 1) if (isShort(runs[at]) && !opensBlock(at) && !ends.has(at) && !closers.has(at)) return at;
+    return undefined;
+  };
+  let uneven: number | undefined;
@@ where a longer fence that closes is hidden
         hide(index, last, run.shifted);
+        if (!run.shifted) uneven ??= unevenIn(index, last);
@@ the loop over `quotations`
     for (let at = first + 1; odd === undefined && at < last; at += 1) if (opensToo(runs[at])) odd = at;
+    const says = odd === undefined ? inUnevenFenceSays : inOddFenceSays;
+    odd ??= uneven;
     if (odd === undefined) continue;
-      refusals.push({ index: at, why: inOddFenceSays(first + 1, odd + 1) });
+      refusals.push({ index: at, why: says(first + 1, odd + 1) });
--- a/pr-check/lib/record_lines.py
+++ b/pr-check/lib/record_lines.py
@@ below IN_ODD_FENCE
+IN_UNEVEN_FENCE = (
+    "the block may be the record's own, since it stands in the longer fence "
+    "that opens at line {fence} and the fence of three backticks at line "
+    "{odd}, inside a longer fence, has no other to pair with: close the longer "
+    "fence above the block with as many backticks as it opens with, or, for an "
+    "example, close or delete the one at line {odd}"
+)
@@ below _short_ends
+def _uneven_in(lines, runs, first, last):
+    """The first fence of three backticks between FIRST and LAST that pairs
+    with no other there, or None. A longer fence opened with four backticks
+    and closed with three leaves such a line inside the quotation it makes
+    with the next one."""
+    pairs = _short_ends(runs, first + 1, last)
+    paired = {*pairs, *pairs.values()}
+    return next(
+        (
+            n
+            for n in range(first + 1, last)
+            if _is_short(runs[n]) and lines[n] not in OPENERS and n not in paired
+        ),
+        None,
+    )
@@ record_lines
-    quotations, strays = [], []
+    quotations, strays, uneven = [], [], None
@@ where a longer fence that closes is hidden
                 hide(index, last, run.shifted)
+                if not run.shifted and uneven is None:
+                    uneven = _uneven_in(lines, runs, index, last)
@@ the loop over `quotations`, above its last `if odd is None: continue`
+        says = IN_ODD_FENCE
+        if odd is None:
+            odd = uneven
+            says = IN_UNEVEN_FENCE
         if odd is None:
             continue
-            refusals.append((at, IN_ODD_FENCE.format(fence=first + 1, odd=odd + 1)))
+            refusals.append((at, says.format(fence=first + 1, odd=odd + 1)))
--- a/apps/desktop/role-bundle/agents/proofer.md
+++ b/apps/desktop/role-bundle/agents/proofer.md
@@ the sentence on the example, and the same one in inspector.md
-An example of a block is quoted in a fence of four backticks that opens at the line's start, since the reader refuses a block that may be an example.
+An example of a block is quoted in a fence of four backticks that opens at the line's start and closes with four, since the reader refuses a block that may be an example, and a longer fence closed with three stays open over what stands below it.
```

```aicd
verdict: fixed 156f02bf9
answer: Done in the build's own words, wider than the paste-ready fix. A block in a closed longer fence is refused where a fence of three backticks stands alone in it or in a longer one above, where one is still open above its bare opener, where a bare one stands alone below it, and where a longer fence left open above can end at its opener. An earlier quotation than the odd one stays a quotation, unlike in the paste-ready fix. A round's record is also refused at a finding a quotation holds with its heading and block where the findings outside skip its number (`round-record.ts#skippedFindings`, `chain_check.py#skipped_findings`). The two roles, the form and the implement skill say that four close with four. Of 5,832 records made of three findings and 18 shapes of a fix after each, 1,079 lost a finding with no word at 129da2945 and 151 do now, each the last of its record; `gaps.md` *Not done* names what makes them. No record the base read clean among them is refused. Mutants: of 82 breaks of the changed lines in the four modules, 20 survived and one had no verdict at first. 19 of the 20 and the one are red against rows added in 15f298da5, and the last, a check of a quoted heading's level, decided nothing and is removed there; beside them 63 breaks of the older lines, of which the one that survived is red against a changed row. Cases that drive another program: none in `apps/desktop/test/record-lines.test.ts`, `apps/desktop/test/round-record.test.ts`, `apps/desktop/test/left-steps.test.ts`: the Python readers, each run to its end; `apps/desktop/test/inspection-records.test.ts`, `apps/desktop/test/decision-record-text.test.ts`: functions called with values
location: `apps/desktop/src/daemon/round-record.ts`, `pr-check/skills/code-review/scripts/chain_check.py`, `apps/desktop/role-bundle/docs/forms/the-round-record.md`, `apps/desktop/role-bundle/skills/implement/SKILL.md`, `docs/aicd.md`, `docs/aicd.ko.md`, `apps/desktop/test/record-lines.test.ts`, `apps/desktop/test/round-record.test.ts`
```

### 2. An example of a block in a fence of three backticks is read as the record's own, so a quoted close closes a finding and a quoted confirmation confirms one

```aicd
severity: must
kind: decision changed
location: `apps/desktop/src/daemon/record-lines.ts:187`, `pr-check/lib/record_lines.py:252`, `docs/aicd.md:130`, `docs/aicd.ko.md:130`, `apps/desktop/role-bundle/docs/forms/the-round-record.md:15`, `apps/desktop/test/record-lines.test.ts:53`
evidence: executed text 2 of the script above at 129da2945 and at the target, and `chain/answers.ts#roundRecordOf` on a verifying round that quotes a `confirms:` block, bundled at each
```

Why it matters: a fence of three backticks that holds a block and shares its closing line is complete in Markdown. A renderer shows the block as text, and the base read nothing from it. The target takes the fence for one left open and reads the block. In text 2 an open `must` reads `rejected`, in the daemon's reader and in the pull request check, and nothing is refused.

The daemon's own chain is exposed too. A verifying round quoted `confirms: round-1#2` in such a fence and wrote below it that the fix left the defect. `roundRecordOf` accepted the record as naming finding 2. At the base it stopped with "its record names no `confirms:`, `reopens:` or `regression:` line for finding 2 of round 1". A fresh round with a quoted close is stopped by the daemon, since a round writes no close; a record from a pane or by hand, which the check alone reads, is not.

The refusal exists only for the spelling with a second closing line. That contradicts the `chosen` row that finding 1 quotes, and the second #2104 row of `frame/design.md` *Cases left out*, which says that such a block "is refused at its opener's line". The form the diff rewrote tells the agent the same: "A block that may be a quotation, as one inside a fence of three backticks or inside a comment, is refused at its line."

The frame pulls the other way in one place. S9 and H3 have a block read below "a fence of prose left open". The two texts are line for line the same, so the reader cannot tell them apart. Reading is the end that loses something. A refusal loses nothing against the base, which did not read a real block there either: it refused the finding for the block it lacked. The orchestrator settles S9 and H3 with this.

The fix refuses a block only where the target's own pairing and Markdown's both have the fence open. Of the round's 29,791 combinations of prose around a block, the base read 2,660 clean. The target reads 2,657 of them, and so does the fix. No text of the history changes. These follow it: the clause "left open" of the rule in `docs/aicd.md` and `docs/aicd.ko.md`, the head comments of the two modules, H3 and S9, and the cases that hold a block read below a fence left open. The last are in `record-lines.test.ts`, `round-record.test.ts`, `inspection-records.test.ts`, `decision-record-text.test.ts` and `left-steps.test.ts`: 8 cases of 348 turned red with the three fixes, all of them for this one.

```diff
--- a/apps/desktop/src/daemon/record-lines.ts
+++ b/apps/desktop/src/daemon/record-lines.ts
+export const inShortFenceSays = (above: number): string => `the block may be an example, since the fence of three backticks at line ${String(above)} does not close above it and the block's own last line can be its end: close that fence above the block, or quote an example in a fence of four backticks that opens at the line's start`;
@@ above `const placed`
+  // For each line, the opener of the fence of three backticks that Markdown has open there, or -1: it ends at the first bare run below it, a block's closer among them.
+  const fencedBy: number[] = [];
+  let fence = -1;
+  for (const [at, run] of runs.entries()) {
+    fencedBy.push(fence !== -1 && isShort(runs[fence]) ? fence : -1);
+    if (run === null || run.shifted) continue;
+    const opener = runs[fence];
+    if (opener === undefined || opener === null) fence = at;
+    else if (run.bare && run.character === opener.character && run.length >= opener.length) fence = -1;
+  }
@@ where a block is placed
-      const why = index < comment.last ? inCommentSays(comment.first + 1) : index < listFence.last ? inListFenceSays(listFence.first + 1) : null;
+      const why = index < comment.last ? inCommentSays(comment.first + 1) : index < listFence.last ? inListFenceSays(listFence.first + 1) : open !== -1 && (fencedBy[index] ?? -1) !== -1 ? inShortFenceSays((fencedBy[index] ?? -1) + 1) : null;
--- a/pr-check/lib/record_lines.py
+++ b/pr-check/lib/record_lines.py
+IN_SHORT_FENCE = (
+    "the block may be an example, since the fence of three backticks at line "
+    "{above} does not close above it and the block's own last line can be its "
+    "end: close that fence above the block, or quote an example in a fence of "
+    "four backticks that opens at the line's start"
+)
@@ above `placed, refusals, notices, shown`
+    # For each line, the opener of the fence of three backticks that Markdown
+    # has open there, or None: it ends at the first bare run below it, a
+    # block's closer among them.
+    fenced_by, fence = [], None
+    for index, run in enumerate(runs):
+        fenced_by.append(fence if fence is not None and _is_short(runs[fence]) else None)
+        if run is None or run.shifted:
+            continue
+        if fence is None:
+            fence = index
+        elif (
+            run.bare
+            and run.character == runs[fence].character
+            and run.length >= runs[fence].length
+        ):
+            fence = None
@@ below the `elif index < list_fence[1]` of a block
+            elif above is not None and fenced_by[index] is not None:
+                why = IN_SHORT_FENCE.format(above=fenced_by[index] + 1)
```

```aicd
verdict: fixed 156f02bf9
answer: Refused at the block's line, as the orchestrator decided; S9 and H3 say so and `frame/plan.md` *Judgments of the run* holds the grounds. Done in the build's own words: the paste-ready fix refused only where the reader's own pairing had the fence open too, and this one refuses wherever Markdown has it open, a fence in a list whose closing line stands at the line's start among them, which opens a fence there. A fence of three that a longer run closes counts as closed where the text leaves none open. Every reader of the rule follows, `decisions.md` and its left steps among them. The 8 cases the round names say so. Two sentences of `trail/phases/phase-2.md` *Gaps of H3 filled* hold no longer: a step or a decision below a fence left open in `decisions.md` is refused again, and a line of three backticks alone is not the only lower end of an example, since the block's own last line is one too. Cases that drive another program: none in `apps/desktop/test/record-lines.test.ts`, `apps/desktop/test/round-record.test.ts`, `apps/desktop/test/left-steps.test.ts`: the Python readers, each run to its end; `apps/desktop/test/inspection-records.test.ts`, `apps/desktop/test/decision-record-text.test.ts`: functions called with values
location: `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/frame/design.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/frame/plan.md`, `apps/desktop/test/round-record.test.ts`, `apps/desktop/test/inspection-records.test.ts`, `apps/desktop/test/decision-record-text.test.ts`, `apps/desktop/test/left-steps.test.ts`
```

### 3. A sound review is still refused where its prose holds a compiler's underline above and below a block

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/record-lines.ts:84`, `pr-check/lib/record_lines.py:119`
evidence: executed text 3 of the script above at the target, and the parser of `commonmark` on the same text, which shows both blocks as fenced blocks of the document
```

Why it matters: the TypeScript compiler draws a line of tildes under the code it names, behind the width of the line's number. Pasted twice as plain text, or as code by indentation, the two lines read as the ends of a longer fence, and each block between them is refused as one that "may be an example". Markdown leaves no doubt there: an indented line of tildes is text or indented code and opens no fence. The issue asks that a well-formed block be read "whatever Markdown the prose above them holds", and its harm is this one, a session paid for and stopped over formatting. The base refused the same text.

A line of tildes behind a list mark, and backticks behind an indent, keep the refusal H3 gives them. H3's words "more than three spaces" then speak of backticks alone.

```diff
--- a/apps/desktop/src/daemon/record-lines.ts
+++ b/apps/desktop/src/daemon/record-lines.ts
@@ runOf
   const marked = /[^ \t]/u.test(prefix);
+  // A line of tildes behind more than three spaces is what a compiler draws under the code it names.
+  if (run.startsWith("~") && !marked && width > 3) return null;
--- a/pr-check/lib/record_lines.py
+++ b/pr-check/lib/record_lines.py
@@ _run_of
     marked = bool(prefix.strip(" \t"))
+    # A line of tildes behind more than three spaces is what a compiler draws
+    # under the code it names.
+    if run[0] == "~" and not marked and width > 3:
+        return None
```

```aicd
verdict: fixed 156f02bf9
answer: As the round gives it, in both readers, with a row of the table in S9 and one for tildes behind a nested list's mark, which stay refused. Cases that drive another program: none in `apps/desktop/test/record-lines.test.ts`, `apps/desktop/test/round-record.test.ts`, `apps/desktop/test/left-steps.test.ts`: the Python readers, each run to its end; `apps/desktop/test/inspection-records.test.ts`, `apps/desktop/test/decision-record-text.test.ts`: functions called with values
location: `apps/desktop/test/record-lines.test.ts`
```

### 4. The changelog's list of what is still refused leaves out the cases of the longer fence and of a block with no end

```aicd
severity: should
kind: acted-on record
location: `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/changelog.md:5`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/changelog.md:7`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/changelog.md:8`
evidence: read `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/changelog.md:5`, `apps/desktop/src/daemon/record-lines.ts:64`
```

Why it matters: the first point says that prose keeps no block from being read "but for the cases the third point names", and the third point closes its list with "or one in a list". The code also refuses a block in a longer fence where another is left open or odd (`inOddFenceSays`), and one with no closing line (`NO_CLOSER`). A person whose review is refused for one of these reads a release note that says it is not. The text below is true of the target with findings 1 to 3 fixed as above.

```md
- **A line of HTML, a comment or quoted code above a block no longer keeps Owlery from reading it**, but for the cases the third point names. That is so for reviews and inspections, and for the other records Owlery keeps of a work item in the same form, such as the decisions and the runs of the broad gate.

- **A block is still refused where it may be only an example, or where Owlery cannot tell.** That is a block inside a comment, one in a list, one below a fence of three backticks that was left open and can hold it, one in a longer fence while another fence of the record was left open, and one that has no closing line. The review or the inspection then still fails, and Owlery names the line and says what to change. A finding that went missing without a word would cost you more.

- **An example is quoted in a fence of four backticks that also closes with four**, and nothing is read from it, as before. The agents that review and inspect are now told so.
```

```aicd
verdict: fixed 156f02bf9
answer: The round's text with three changes: a block with something else before it on its first line and a longer fence closed with another length than its own are named too, and a point of its own names the finding whose number the others skip. Each sentence was read against each refusal of `record-lines.ts` and `round-record.ts`.
```

## Confirmations

What matched: the change does what the issue asks in these cases of its words. A block is read below an open and a closed tag, a closed `details`, a placeholder, a comment that closes, a fence that closes, a fence behind a quote mark, one in a list with a bullet or a number, and an indented one. The round ran 31 kinds of prose in every order of two above a block and one below it, 29,791 texts, against the `commonmark` parser and the base. Where the parser shows the block, the target reads it in 19,607 and refuses or loses it in 760. Those come of a compiler's underline (finding 3), a lone indented line of four backticks, a sample that holds a line of three backticks and a word, an example closed by its block's own line, or a fence left open or closed with the wrong length elsewhere in the text.

What matched: the check's port reads as the daemon does. Three sets of 100,000 texts from a generator of the round's own gave the same blocks, refusals, notices and shown lines in both, with white space of other scripts, dotless and dotted letters, mixed line ends and digits of other scripts among them. 40,000 round records of headings, blocks and fences in random order gave the same findings and refused lines in `readRoundRecord` and `round_read`.

What matched: a record that cannot be read fails with its line in each text of the table's S11. Findings 1 and 2 hold the texts where it does not.

What matched: what stood in the history reads as before. The round read each version of each Markdown text below a folder `threads/` that a ref of the repository holds, 10,488 in all, with the base's readers and the target's. No block differs, no line is newly refused, and none of the 1,623 versions of a round record reads otherwise. 30 other texts, of `frame/design.md` and of phase records, lose a refusal.

What matched: the tests protect the change at the seams the phase record names, read as claims with the case each names. The round broke one more, the question whether a stray record of the earlier form is moved (`records-migration.ts`, in `rewrite`), and no case failed. It concerns a record whose only opener of the earlier form is one the reader now refuses, in a form a past release already moved, so no finding is opened for it.

The choices of `trail/phases/phase-2.md`, judged as code: the longer fence left odd holds and stops short (finding 1). The bare fence as the only lower end holds for the end below a block and misses the block's own (finding 2). The opener behind words, the comment that ends inside a block, the headings by the same rule, the two bare fences around two blocks, `unplaced`, and the opener's word moved with a record hold as they stand. The step or the decision below a fence left open is read as S9 has it, and finding 2's fix refuses it again, as the base did.

The rule changes stand in both editions of `docs/aicd.md` and `docs/architecture.md` with one meaning. An agent that follows the two definitions and the form writes a record both readers take, where it closes its fence of four with four (finding 1).

`node apps/desktop/scripts/case-candidates.mjs --new 129da2945` printed seven lines, and each case stands:

- `paired` by bodies, the four cases of `record-lines.test.ts` that hand a table to both readers: one helper asserts for all, and the four tables hold four scenarios, S8 to S11.
- `paired` by titles, `chain-command-stages.test.ts:510` and `chain-gate.test.ts:564`: one drives the chain command in a pane, the other the daemon's chain, and each writes its own refusal.
- `paired` by titles, `inspection-records.test.ts:50` and `:347`: one holds the gate's record and the other the inspection, by two writers.
- `unasserted`, four lines, the same four cases of `record-lines.test.ts`: the assertions stand in `bothRead`, which each calls. With the fix of finding 2 in the clone, two of them failed.

`node scripts/file-sizes-notice.mjs --grew 129da2945` named no file.

Cases that drive another program:
- `apps/desktop/test/chain-gate.test.ts` "gives the command `OWLERY_GATE_NOTES`, a file": the reads of the refusal, the file and the head stand on the stopped chain, shown reached by `c.chain(a.id, "stopped")` at 573; the second note at 579 stands on the same stop; the reads below stand on the chain at rest, shown reached by `again(c, a.id, "rested")` at 580
- `apps/desktop/test/chain-gate-leftovers.test.ts` "are named in the failure of a pass whose record the reader refused": the reads stand on the stopped chain, shown reached by `c.chain(a.id, "stopped")` at 131
- none in `apps/desktop/test/chain-command-gate-leftovers.test.ts`, `apps/desktop/test/chain-command-stages.test.ts`: the chain command, run to its end before each read; `apps/desktop/test/chain-standing.test.ts`: the reader of a head over files the case commits with git; `apps/desktop/test/left-steps.test.ts`, `apps/desktop/test/pr-check-folder.test.ts`, `apps/desktop/test/pr-check-writer.test.ts`, `apps/desktop/test/record-blocks.test.ts`, `apps/desktop/test/record-lines.test.ts`, `apps/desktop/test/round-record.test.ts`: the Python readers, each run to its end; `apps/desktop/test/closing-memo.test.ts`, `apps/desktop/test/decision-record-text.test.ts`, `apps/desktop/test/gate-failure-record.test.ts`, `apps/desktop/test/inspection-records.test.ts`, `apps/desktop/test/issue-record.test.ts`, `apps/desktop/test/met-findings.test.ts`, `apps/desktop/test/prerequisites-record.test.ts`, `apps/desktop/test/record-blocks-text.test.ts`, `apps/desktop/test/record-closes.test.ts`, `apps/desktop/test/records-migration-texts.test.ts`, `apps/desktop/test/role-bundle-frame.test.ts`: functions called with values

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the files of the built app, the lint and the typecheck, which the round did not run | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md` *Not verified* | the orchestrator's broad gate |
| Whether S9 and H3 keep a block below a fence of three backticks left open as read, or give way to finding 2 | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/frame/design.md` *Data & interfaces* | the orchestrator |

## Probes

| Command | Result |
|---|---|
| The script above, `python3 -B` from the root of a clone at 129da2945, at the target, and at the target with the fixes | the table under it |
| `roundRecordOf` bundled with `esbuild` at both commits, on the shape of text 1 and on a verifying round that quotes `confirms: round-1#2` | `at the base:` `ChainStop` at the line of the open fence, and `ChainStop` for the finding no line names. `at the target:` both accepted |
| 3 sets of 100,000 generated texts through `record-blocks.ts#read` and `fields.py#read`, and their shown lines | 0 differ |
| 40,000 generated round records through `readRoundRecord` and `round_read` | 0 differ |
| 10,488 texts of the history through both readers of the base and of the target | no block differs, 30 texts lose a refusal, the two readers of the target agree on each |
| 29,791 combinations of prose against `commonmark`, the base and the target | the counts under `## Confirmations`; 125 texts lose a block with no word that the base refused, 850 read one that Markdown shows as text and the base passed over |
| Two bare lines of three tildes or more, or two longer fences left open, around a finding with its heading | `at the base:` the finding is passed over with no word. `at the target:` the same |
| `node scripts/test-in-electron.mjs` over `record-lines`, `round-record`, `inspection-records`, `closing-memo`, `prerequisites-record` and `record-closes`, with the fixes of findings 1 and 3 in the clone | 103 passed of 103 |
| The same over 14 files, with the fix of finding 2 as well | 8 failed of 348, each a case that has a block read below a fence of three backticks left open |
| `records-migration.ts`, the question of `rewrite` asked of placed blocks alone, against `records-migration-texts.test.ts` and `records-migration.test.ts` | 18 passed of 18, so no case holds it |
| 40,000 lines of fences that close none of each other through `read` | 2.4 s; a record of that shape is not to be expected |
