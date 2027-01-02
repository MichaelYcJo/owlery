# Review round 21: 1798715304-what-owlery-reads-is-read-as-it-is-written

```aicd
target: 030a51f3b3dee1d5cab9a0dbf84e055e2a7b80ba against a4c6f201b
```

Phase 7, #2237, read whole. The four places of the issue are closed, and the two readers agree on every text of the round. One `must` is new with the cut at a run's heading: an inspection a person takes back by commenting it out now clears the work item, where the base refused it.

## Findings

### 1. A cleared run that a person comments out still clears the work item, in the window, the pull request's body and the check

```aicd
severity: must
kind: frame gap
location: `apps/desktop/src/daemon/inspection-runs.ts:71`, `pr-check/lib/inspection_runs.py:81`, `docs/aicd.md`, `docs/aicd.ko.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md`
evidence: executed `readInspection`, `lastVerdict`, `inspectionAt` and `bodyRecords` of the daemon and `inspection` of `chain_check.py` on the text below, at a4c6f201b and at the target
```

Why it matters: a person finds that a cleared inspection does not hold, and takes it back in `inspection.md` as one takes back any part of a Markdown file.

````text
## Run 1

(a block whose verdict is `withheld`)

<!-- taken back: the case is absent

## Run 2

(a block whose verdict is `cleared`)
-->
````

| Read by | At a4c6f201b | At the target |
|---|---|---|
| the daemon, its newest verdict | none, since it refuses the line: "the block may be commented out" | `cleared` |
| the body of the pull request | carries run 1's `withheld` | composed, and carries run 2's `cleared` |
| the inspection arm of the check | refused with the line | no refusal |

So a pull request can merge on an inspection that was withdrawn, with no word, which is the harm place 3 of the issue names. The same holds where run 1 is the only run, and where a newer section that withholds quotes the older cleared one in a comment below its own verdict. Markdown shows none of these blocks.

The frame has the cut stand "wherever the line stands, so in a quotation too", and `docs/aicd.md` and `gaps.md` say that a run commented out as a whole still counts. No one asked the frame what that does to a verdict taken back: it was made so that a comment one run leaves open does not hide the next. That ground does not reach this case. The issue does not ask for it, and the base answered it rightly.

The two states can be told apart. A comment around a run ends at the end of a line, with no other comment opened since. A comment that a section left open meets a later section's own comment, which opens first, or an arrow inside a sentence. The fix refuses the run's heading in the first state and leaves the second as it is.

With it each text above is refused at the heading of the run. No text of the history reads otherwise. 120,000 generated texts read alike in both languages. Of 336,896 pairs of sections the 434 that stop at the base are still written, so place 4 stays closed. What it gives up: a later section that ends a line with `-->`, below a comment left open, and opens no comment before it, is refused. That is a slip in each of two sections.

```diff
--- a/apps/desktop/src/daemon/inspection-runs.ts
+++ b/apps/desktop/src/daemon/inspection-runs.ts
@@ -51,2 +51,21 @@
 
+export const commentedOutSays = (heading: string, opens: number, ends: number): string =>
+  `\`${heading}\` may be commented out, since an HTML comment opens at line ${String(opens)} and ends at line ${String(ends)}: delete the comment with the section it holds, or, where the section counts, end the comment above this line`;
+
+/** The refusal of the first run's heading that a comment holds, one a part leaves open and a later part ends at a line's end with no other opened between, or null. A comment's end inside a line is the later section's own words. */
+function commentedOut(parts: readonly Part[]): { line: number; why: string } | null {
+  let open: { line: number; heading: number } | null = null;
+  for (const { above, lines } of parts) {
+    const mark = lines.findIndex((line) => line.includes("<!--") || line.includes("-->"));
+    if (open !== null && mark !== -1) {
+      if (/^(?!.*<!--).*-->[ \t]*$/u.test(lines[mark] ?? "")) return { line: open.heading, why: commentedOutSays(`## Run ${/[0-9]+$/u.exec(parts.find((part) => part.above + 1 === open?.heading)?.lines[0] ?? "")?.[0] ?? ""}`, open.line, above + mark + 1) };
+      open = null;
+    }
+    const { shown } = recordLines(lines);
+    const left = shown.findIndex((line, index) => line.trimStart().startsWith("<!--") && !lines.slice(index).some((below) => below.includes("-->")));
+    if (left !== -1) open = { line: above + left + 1, heading: above + lines.length + 1 };
+  }
+  return null;
+}
+
 /** The 1-based line of the first heading of the second level, or line that opens with `Verdict:`, below the line `end`, and that line, or null where none stands. */
@@ -75,2 +94,4 @@
   const refusals = reads.flatMap((part) => part.refusals);
+  const out = commentedOut(parts);
+  if (out !== null) refusals.push({ ...out, block: out.line, unplaced: true });
   const newest = blocks.at(-1);
--- a/pr-check/lib/inspection_runs.py
+++ b/pr-check/lib/inspection_runs.py
@@ -65,2 +65,39 @@
 
+COMMENTED_OUT = (
+    "`{heading}` may be commented out, since an HTML comment opens at line "
+    "{opens} and ends at line {ends}: delete the comment with the section it "
+    "holds, or, where the section counts, end the comment above this line"
+)
+COMMENT_ENDS = re.compile(r"(?!.*<!--).*-->[ \t]*", re.S)
+
+
+def _commented_out(parts):
+    """`(line, why)` of the first run's heading that a comment holds, one a
+    part leaves open and a later part ends at a line's end with no other opened
+    between, or None. A comment's end inside a line is the later section's own
+    words."""
+    opened = None
+    for above, lines in parts:
+        mark = next((n for n, line in enumerate(lines) if "<!--" in line or "-->" in line), None)
+        if opened is not None and mark is not None:
+            if COMMENT_ENDS.fullmatch(lines[mark]):
+                at, below, heading = opened
+                return below, COMMENTED_OUT.format(heading=heading, opens=at, ends=above + mark + 1)
+            opened = None
+        shown = record_lines.record_lines(lines).shown
+        left = next(
+            (
+                n
+                for n, line in enumerate(shown)
+                if line.lstrip().startswith("<!--") and not any("-->" in low for low in lines[n:])
+            ),
+            None,
+        )
+        below = above + len(lines) + 1
+        heading = next((part[0] for start, part in parts if start + 1 == below), "")
+        if left is not None:
+            opened = (above + left + 1, below, heading)
+    return None
+
+
 def _below_newest(parts, end):
@@ -93,2 +130,6 @@
     unplaced = {line for part in reads for line in part.unplaced}
+    out = _commented_out(parts)
+    if out is not None:
+        refusals.append(out)
+        unplaced.add(out[0])
     if found and not any(line > found[-1].end for line, _why in refusals):
```

The crafter's own table was run against the fix: one row turns, "what stands above the first section, by itself" of `apps/desktop/test/inspection-runs.test.ts`, which holds run 1 inside a comment and pins that it is read. It becomes a refusal at line 5. The two rows of a comment left open above an arrow in a sentence stay as they are. The fix owes rows for the three texts, and one through the check's arm.

`docs/aicd.md` *The record blocks*, in place of "and a run commented out as a whole still counts": "A run that stands whole inside a comment is refused at its heading, since it may have been taken back." Its Korean edition, H10 and S39 of `frame/design.md` and the entry of `gaps.md` that opens "a run that a person comments out" follow.

```aicd
verdict: fixed 6e6034c0106a0938364a0b582076287e8ec9a04d
answer: The patch was read and not applied. It takes a run back only where the comment's end stands at a line's end with no other comment opened above it, so a run taken back with words behind the end, by a comment that never ends, or around a section with a comment of its own still read as `cleared`. The text cannot say whether a comment that is open at a run was meant to hold it, so both readers refuse there: the first line `## Run <N>` or verdict's block that a comment opened at a line's start may hold, up to the end that pairs with it, or the file's end, and no verdict it holds is given. Place 4 stays closed by the writer and not by a guess of the reader: `inspection-runs.ts#commentsEnded` ends each comment a section leaves open on the line that opens it, as `sectionOf` takes the section and before `inspectionText` writes below one a person left, and `answeredTarget` reads a pane's answer so too. No release wrote an inspection with a comment left open, since the reader of v0.23.0 refuses every line that opens one. Cases: the rows of S46 in both readers, one through the chain's standing and one through the check's exit, each red at 030a51f3b; the cases of S39 with a comment above, below and around another, through the writer. Of 69,120 generated texts that take a cleared run back by a comment at a line's start, 21,432 read as cleared at the base, 49,992 at 030a51f3b and 1,836 now, and in each of those the comment ends above the verdict, or its opener stands in a fence, so Markdown shows the verdict. Of 34,560 that open it behind words, in a list or behind `>`, 34,437 do as at the base, and Markdown shows the run there; `gaps.md` names both. 420,640 pairs of sections: none stops. Mutants: each of the new lines that survived a run of `agentic mutate` got a row, or went with a condition no text needs, but for two that are equal, one in each language: the bound by which a run or a block may stand on the comment's last line, or in Python on its first, which hold a mark of the comment and so neither. `docs/aicd.md` and its Korean edition, H10, S39, S46 and *Scope* 17 of `frame/design.md`, `gaps.md`, `changelog.md`, the comments of both readers, the inspector's definition and its form say the rule. `trail/phases/phase-7.md` says of its own commit that two inspections, one with a comment open, read by the cut alone; at HEAD the writer's end of the comment does it. Cases that drive another program: none in `apps/desktop/test/inspection-runs.test.ts`, `apps/desktop/test/left-steps.test.ts`, `apps/desktop/test/pr-check-body-section.test.ts`: the Python readers and the check, each run to its end before the case reads; `apps/desktop/test/chain-standing.test.ts`: the daemon's reader of a head, over files the case commits itself, with git run to its end; `apps/desktop/test/chain-command-inspection-reads.test.ts`: the chain command, which the case runs to its end before it reads
location: `docs/aicd.md`, `docs/aicd.ko.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/frame/design.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/changelog.md`, `apps/desktop/role-bundle/agents/inspector.md`, `apps/desktop/role-bundle/docs/forms/the-inspection.md`, `apps/desktop/src/daemon/inspection-runs.ts`, `apps/desktop/src/daemon/inspection-records.ts`, `apps/desktop/src/daemon/record-lines.ts`, `apps/desktop/src/daemon/stage-records.ts`, `pr-check/lib/inspection_runs.py`, `pr-check/lib/record_lines.py`, `apps/desktop/test/inspection-runs.test.ts`, `apps/desktop/test/left-steps.test.ts`, `apps/desktop/test/pr-check-body-section.test.ts`, `apps/desktop/test/chain-standing.test.ts`, `apps/desktop/test/chain-command-inspection-reads.test.ts`
```

### 2. A section that quotes an earlier run in a fence of four is refused with a sentence that is false and that leads nowhere

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/inspection-runs.ts:71`, `pr-check/lib/inspection_runs.py:81`
evidence: executed `readInspection` on a run 3 that withholds and quotes run 2, heading and cleared block, in a closed fence of four backticks, at a4c6f201b and at the target
```

Why it matters: the person quotes as Owlery tells them to. The base read `withheld`. The target refuses, which is safe, and says that "the fence at line 31 never closes", though it closes at line 45. It asks for "a fence of four backticks that opens at the line's start and closes with four", which is what stands there. The way that is left is its last one, to delete the fence. Then run 2's `cleared` is the newest verdict and clears.

Only a file that a person or a pane keeps by hand comes to it, since a section handed over with a second heading is refused with a good sentence. So it can wait. I would take it with finding 1, since it is the same function. Where a quotation of the whole text holds a run's heading, the refusals of the parts give way to one at that heading:

```diff
--- a/apps/desktop/src/daemon/inspection-runs.ts
+++ b/apps/desktop/src/daemon/inspection-runs.ts
@@ -54,2 +54,15 @@
 
+export const quotedRunSays = (heading: string): string =>
+  `\`${heading}\` stands in a quotation, and Owlery begins another run's section at each such line: write \`>\` before it on its line`;
+
+/** The refusal of the first run's heading that a quotation of the whole text holds, with the quotation's lines, or null. */
+function quotedRun(lines: readonly string[]): { line: number; why: string; from: number; to: number } | null {
+  const { quotations } = recordLines(lines);
+  for (const index of runHeadings(lines)) {
+    const held = quotations.find(({ first, last }) => index > first && index < last);
+    if (held !== undefined) return { line: index + 1, why: quotedRunSays(lines[index] ?? ""), from: held.first + 1, to: held.last + 1 };
+  }
+  return null;
+}
+
 /** The refusal of the first run's heading that a comment holds, one a part leaves open and a later part ends at a line's end with no other opened between, or null. A comment's end inside a line is the later section's own words. */
@@ -90,6 +103,9 @@
 export function readRuns(text: string, kinds: readonly Kind[] = [VERDICT_BLOCK]): BlocksRead {
-  const parts = partsOf(gfmLines(text));
+  const all = gfmLines(text);
+  const parts = partsOf(all);
   const reads = parts.map(({ above, lines }) => readLines(lines, kinds, above));
   const blocks = reads.flatMap((part) => part.blocks);
-  const refusals = reads.flatMap((part) => part.refusals);
+  const quoted = quotedRun(all);
+  // The refusals of the parts the heading cut the quotation into name fences that do close.
+  const refusals: BlocksRead["refusals"] = quoted === null ? reads.flatMap((part) => part.refusals) : [{ line: quoted.line, why: quoted.why, block: quoted.line, unplaced: true }];
   const out = commentedOut(parts);
```

The Python twin owes the same. Over 120,000 generated texts it refuses the same ones as before, so it changes the sentence alone.

```aicd
verdict: fixed 3dda43036483480c0a7f74e07d4408eb78828ac4
answer: Taken in both readers, in words of its own: what the cut parts of a closed fence are refused for gives way to one refusal at the first run's heading in it, which names the line that opens the fence and the one that closes it. It says to write `>` before the heading, and, since the fence may also be two that sections left open, to close the fence above it where the section counts. The patch replaced every refusal of the text; this one replaces those in the fence alone, and covers a fence that quotes the heading with no block. No text is refused for it alone: 0 of 20,000 generated inspections. Cases: the rows of S47, among them the quotation written as the sentence says, which reads. Cases that drive another program: none in `apps/desktop/test/inspection-runs.test.ts`, `apps/desktop/test/left-steps.test.ts`, `apps/desktop/test/pr-check-body-section.test.ts`: the Python readers and the check, each run to its end before the case reads; `apps/desktop/test/chain-standing.test.ts`: the daemon's reader of a head, over files the case commits itself, with git run to its end; `apps/desktop/test/chain-command-inspection-reads.test.ts`: the chain command, which the case runs to its end before it reads
location: `apps/desktop/src/daemon/inspection-runs.ts`, `pr-check/lib/inspection_runs.py`, `apps/desktop/src/daemon/record-lines.ts`, `pr-check/lib/record_lines.py`, `apps/desktop/test/inspection-runs.test.ts`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/frame/design.md`, `docs/aicd.md`, `docs/aicd.ko.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/changelog.md`
```

## Confirmations

```aicd
confirms: round-5#1
```

What holds: a first section with a fence open in a list or with a comment open stops no later one, 0 of 336,896 pairs, where the base stops 434.

What matched: no other path found a verdict that lies. 36 texts written by hand below or around a cleared verdict went through the reader. A misspelt opener, a verdict in bold, in a list or in a plain fence, and a section under a heading of the second level are each refused with the line of the newer section. What still reads as `cleared` stands in `gaps.md`: a verdict in prose, behind `>` or in inline code, and a section under an underlined heading. A cleared run in a `<details>` is read as at the base, as the issue wants it. `owed`, the window, the rulings, the way back and the sheet take no verdict where the reader refuses a line. `earlierUndecided` and `confirmations` do not ask, and each stands behind one that has.

What matched: no sound text is refused with no way out, finding 2 apart. A heading of the second level or a line `verdict:` below the block is refused also where it is a note or a sample, and the sentence says to move or delete it, which mends it. The inspector's definition and the form say so beforehand.

What matched: the two readers do not part. The round's own generator made 240,000 texts of run headings, verdicts, openers misspelt, HTML, comments and fences, with white space and letters of other scripts and three kinds of line end. Blocks, refusals with their sentences, notices and unplaced lines were the same.

What matched: the seven choices of `trail/phases/phase-7.md`. The first holds: the record is refused either way, and the other sentence is nearer. The second is right, and its sentence is good. The third is right: the base composed a body with the older `cleared`. The fourth stops a move rather than lose a verdict. The fifth is right, though a sentence that ends a line with an opener and goes on with `build-after:` stops a plan. The sixth is true of the target in both languages. The seventh, the offset in place of padding, holds: a file of fifty long runs takes 26 to 36 ms, and 24 to 33 at the base.

What matched: no real plan stops. 848 versions of a plan stand in every ref of the clone, and 17 hold the word `build-after:`. Each reads as at the base, and none is refused. A plan whose quotation is sound stops only where another fence of it is left open or closed with another length, as the document says.

What matched: the history reads as at the base, 10,561 texts through the daemon's readers.

What matched: the change did not make `apps/desktop/test/chain-command-inspection-reads.test.ts` slower. The file is unchanged and the change starts no process. By turns, each under a load of about 18 to 24 on this machine: 62.5 s and 71.9 s at a4c6f201b, and 65.3 s at the target, with 42.3, 40.1 and 43.2 s of processor time. So the base is past the budget of 60 s too. The new reading takes under 1 ms for the longest inspection of the history, as the old one does, and the check took 0.41 to 0.48 s of processor time with either version.

The mutated line that no case watches, the reader in `chain_check.py#inspection_original`, needs none. The two readers differ there only on an inspection that a comment or a list's fence of an earlier run spoils when it is read whole. The old one would then ask for no `original:` line, so nothing sound is refused, and the arm beside it is held by its own cases.

`node scripts/file-sizes-notice.mjs --grew a4c6f201b` named `apps/desktop/src/daemon/github.ts`, 965 to 967 lines, and `apps/desktop/src/daemon/record-blocks.ts`, 856 to 861. Both were past the guide, and what they gain belongs to units that stand there.

`node apps/desktop/scripts/case-candidates.mjs --new a4c6f201b` printed thirteen lines, and each case stands:

- `paired` by bodies, `left-steps.test.ts:180`, `:294`, `:404` and `included-paths.test.ts:75`, and `paired` by titles, `left-steps.test.ts:180` with `chain-start-refusal.test.ts:132`, `cut-files-merge.test.ts:210`, `git-programs.test.ts:799`, `left-steps.test.ts:294` and `stay.test.ts:20`: tables whose title is a row's name. The change adds one row, for the reader of `left-steps.ts` below an open comment.
- `paired` by bodies, `record-lines.test.ts:246` and `:250`: one helper, and two tables, of HTML that hides nothing and of HTML that does.
- `paired` by titles, `chain-standing.test.ts:204` and `pr-check-writer.test.ts:136`: the daemon's reading of a head and the check's, each with its own sentence.
- `unasserted`, `inspection-runs.test.ts:71`, `:89` and `:111`, and `record-lines.test.ts:246` and `:250`: the assertions stand in `bothRead`.

Cases that drive another program: none in `apps/desktop/test/inspection-runs.test.ts`, `apps/desktop/test/record-lines.test.ts`, `apps/desktop/test/left-steps.test.ts`, `apps/desktop/test/pr-check-body-section.test.ts`, `apps/desktop/test/pr-check-folder.test.ts`, `apps/desktop/test/pr-check-writer.test.ts`: the Python readers and the check, each run to its end before the case reads; `apps/desktop/test/chain-standing.test.ts`, `apps/desktop/test/pull-request.test.ts`, `apps/desktop/test/records-migration.test.ts`: the daemon's functions over files the case commits itself, with git run to its end; `apps/desktop/test/prerequisites-record.test.ts`, `apps/desktop/test/role-bundle-frame.test.ts`: functions called with values

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the files of the built app, the lint and the typecheck, over the round's fixes as well | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md` *Not verified* | the orchestrator's broad gate |
| Phase 8 and #2236, which the frame's commit holds and this branch does not build | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/frame/plan.md` *Phases* | the round of that branch |

## Probes

| Command | Result |
|---|---|
| The daemon's functions, bundled at a4c6f201b and at the target, and `inspection` of `chain_check.py`, on a repository whose inspection holds one cleared run inside a comment | the table of finding 1 |
| 36 texts of an inspection, by hand, through `readInspection` and `lastVerdict` at both | findings 1 and 2, *Confirmations* |
| 240,000 generated texts through `readRuns` and `inspection_runs.read`, and 120,000 with the fix of finding 1 | 0 differ |
| 336,896 pairs of sections through `sectionOf` and `inspectionText`, at both and with the fix | 434 stop at a4c6f201b, 0 at the target and 0 with the fix |
| 848 versions of a plan through `readPrerequisites` at both | 0 differ, 0 refused |
| `chain-command-inspection-reads.test.ts` by turns, two whole runs at a4c6f201b and one at the target. A second at the target was stopped as it waited for the machine | *Confirmations* |
| The table of `inspection-runs.test.ts` and the cases of `inspection-records.test.ts` with the fix of finding 1, through a small runner in the clone and not through the suite, since a whole suite held the machine | 1 of 7 cases turns, by the row finding 1 names. In the second file nothing turns: the same 2 of 50 fail with and without the fix, for a matcher the runner lacks |
