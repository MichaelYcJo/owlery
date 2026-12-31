# Review round 4: 1798715304-what-owlery-reads-is-read-as-it-is-written

```aicd
target: 14e1c5095fbfb1e1ffdba6ed66a6baa048a4807b against 129da2945
```

A fresh proofer read phase 2 whole, `129da2945..14e1c5095`, and compared it with `release/next` at b900a071a. The rule holds well: no version of a record in the history reads otherwise, the two readers agree on every text the round built, and of 190,080 built records with one slip and one kind of prose under each finding, none loses a finding or takes an example for the record's own without a word. Finding 1 is what the rule leaves behind it. A record is accepted, and what is appended to it later is refused, each time.

Findings 1 and 2 show in the texts below. `rec` is a first round of two findings, and `tail` is what stands under the block of the last one.

````js
// b is a bundle of the daemon's modules at one commit, made with esbuild.
const F = "`".repeat(3), id = "1-x", target = "0123abc against main";
const block = (...l) => [F + "aicd", ...l, F];
const rec = (tail) => ["# Review round 1: " + id, "", ...block("target: " + target), "", "## Findings",
  "", "### 1. A", "", ...block("severity: must", "location: `a.ts`", "evidence: read a.ts:1"), "",
  "Why it matters: x.", "", F + "ts", "a();", F,
  "", "### 2. B", "", ...block("severity: must", "location: `b.ts`", "evidence: read b.ts:1"), "",
  "Why: y.", "", ...tail, ""].join("\n");
const closes = [...block("closes: 1", "verdict: fixed 89abcde", "answer: Done."), ...block("closes: 2", "verdict: fixed 89abcde", "answer: Done.")].join("\n");
const accepted = (tail) => b.answers.roundRecordOf(rec(tail), { round: 1, workItem: id, target, earlier: [] });
const closed = (r) => b.answers.passedRecord({ committed: r, left: r, path: "x", answer: closes }, b.answers.ROUND_PASS);
````

## Findings

### 1. A review whose last fix leaves its fence open is accepted, and then every fix pass on it fails, with no way on from the window

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/daemon/record-lines.ts:296`, `pr-check/lib/record_lines.py:384`, `apps/desktop/src/daemon/chain/answers.ts:271`, `apps/desktop/src/daemon/record-closes.ts:45`, `apps/desktop/src/daemon/inspection-records.ts:303`, `apps/desktop/test/inspection-records.test.ts:360`
evidence: executed `accepted` and then `closed` of the script above with the tail "four backticks and `ts`, a line, three backticks", at b900a071a, at 156f02bf9, d53527406 and be9c2c656 and at the target; `sectionOf` and then `inspectionText` twice on a section with the same tail
regression: round-3#1
recurs: round-3#1
```

Why it matters: the slip is the one this work has met in each round, a fix that opens with four backticks and closes with three. Where it stands in the last finding, no block stands below it. The fence has a word, so no block above it is refused either. The daemon accepts and commits the record.

Then the fix pass runs, is paid for, and hands back its closes. Owlery writes the last close at the end of that finding's section, below the open fence, and its own reader refuses it. The chain stops. A pass may not edit the record, so the next pass is paid for and fails in the same way, and so on. The person has to edit the committed record by hand, and the sentence does not lead there. It names line 42 and "the fence at line 38" of a text that was never written: in the record on disk the fence stands at line 33.

| The last finding's fix | At `release/next` | At the target |
|---|---|---|
| four backticks closed with three, or three with a word never closed, or `~~~ts` closed with backticks | the round fails, and names line 33 | the round is accepted, and every fix pass fails at line 41 or 42 |
| the same in the prose under a `withheld` verdict | that inspection fails, and names its line | the inspection is written, and every later one is refused at its verdict, once it was paid for |

The base refused the record at the moment the proofer handed it over. The rule dropped that refusal and says nothing of a fence that never closes where no block suffers from it yet. A record of the daemon's is appended to: a close, a settlement's close, the next run's section. So such a fence always harms the next writer. Of the round's 190,080 records with one slip, 2,100 are such traps.

The unit is `recordLines`, which finding 1 of round 3 named. H3 refuses a block below a fence that is open, and the fix did as it says. Neither H3 nor the fix asked what becomes of a block that Owlery itself writes there later. Up to d53527406 a close below a longer fence left open was read, and be9c2c656 made it a refusal. For a fence of three the trap came with 156f02bf9. The case at `apps/desktop/test/inspection-records.test.ts:360` pins the state as sound: it holds that an inspection with such a fence has no refusal, and that the next section is refused.

The fix refuses such a record at the fence's own line, where nothing else of it is refused. A fence in a list is left alone, since a line at the line's start ends it. With it, in both readers, the record is refused as it is handed over, at line 33. None of the 2,100 traps is left. No text of the history changes, 60,000 generated texts read alike in both readers, and none of the 1,728 sound records is refused.

```diff
--- a/apps/desktop/src/daemon/record-lines.ts
+++ b/apps/desktop/src/daemon/record-lines.ts
@@ below `inCommentSays`
+export const UNCLOSED = "the fence opened here never closes, so a block below it would be hidden: close it with as many marks as it opens with, or delete it";
@@ the end of `recordLines`
+  // A block appended below it, as a close or the next run's verdict, would be refused for it.
+  if (never !== undefined && !never.listed && refusals.length === 0) refusals.push({ index: never.first, why: UNCLOSED });
   return { blocks, refusals, notices, quotations, opened, shown };
--- a/pr-check/lib/record_lines.py
+++ b/pr-check/lib/record_lines.py
@@ below `IN_COMMENT`
+UNCLOSED = (
+    "the fence opened here never closes, so a block below it would be hidden: "
+    "close it with as many marks as it opens with, or delete it"
+)
@@ the end of `record_lines`
+    # A block appended below it, as a close or the next run's verdict, would be
+    # refused for it.
+    if never is not None and not never.listed and not refusals:
+        refusals.append((never.first, UNCLOSED))
     return RecordLines(placed, refusals, notices, quotations, shown)
```

What follows it, found by reading and by the run of 15 test files with the fix in the clone, so the list is a sample:

- Three cases change. The two of `apps/desktop/test/inspection-records.test.ts` that leave a fence open in the notes and in an inspection are now refused earlier, at the fence. The row "a fence of backticks whose info string holds a backtick" of `apps/desktop/test/record-blocks.test.ts` is refused at line 4 again, as at the base.
- New cases: a row of `apps/desktop/test/record-lines.test.ts` for a fence with a word left open below every block, and one of the round record as `roundRecordOf` takes it.
- `docs/aicd.md:130` and `docs/aicd.ko.md:130`, before "Every other block of the record is read": "A record whose last fence never closes is refused at that fence's line even where no block suffers from it, since Owlery appends blocks below it." `apps/desktop/role-bundle/docs/forms/the-round-record.md:15` after "each block above it": "A record that leaves a fence open below all its blocks is refused at the fence's line."
- The third point of `changelog.md`, after its list: "A record that leaves quoted code open at its end is refused too, with the line, since what Owlery adds below it later would be lost."
- H3 and S11 of `frame/design.md`, the orchestrator's.

```aicd
verdict: fixed cc8c4e601
answer: Both readers refuse a fence in no list that never closes at its own line, where nothing else of the record is refused, as the round's patch has it; the sentence is worded anew. So a round, a section of an inspection and the notes of a gate are refused as they are handed over, and a fix pass's closes are never written below such a fence. The patch alone left a state of the same class: a record that reads, whose close does not, as below an HTML comment left open above one that ends, or a fence left open in a list above a later sample. `record-closes.ts#closeRefused` tries a close under each finding as `roundRecordOf` takes the record, and names the record's own line. A record that stands on a branch is refused at its line in its file, and `says.ts#refusedAtHead` adds that a person mends it and commits it. In a scratch repository the built chain command refused both hand-overs, stopped on a committed record with the sentence, asked for the commit where the worktree alone was mended, and owed the fix pass once it was committed; the pull request check names the same line. Of 31,338 generated tails that the base accepts none is refused now, so none was found that the release before took. The paths of `recordLines`, each by its rows of `record-lines.test.ts`, which `record_lines` shares: a block read below HTML, below closed fences and comments, the tables of S8 and S9; a block passed over, the table of S10; a block refused in a comment, below or in a fence, above a bare fence that never closes, in an odd longer fence, behind something and with no closer, the table of S11; a fence that never closes, by the rows that open `a fence with a word left open`, `a longer fence with a word closed` and `a fence of tildes with a word closed`, and one in a list, which is no refusal, by `a block above a fence in a list that nothing closes`. The refused hand-over is held by `is refused where a fix pass's close could not be read below a finding` of `chain-answers.test.ts`, the inspection by `takes no section that leaves a fence open below its verdict` of `inspection-records.test.ts`, which is the case that pinned the state as sound, and the record at the head by `is refused at the line of a fence it leaves open` of `chain-standing.test.ts`. 13 mutants of the change, all red. The history, 7,287 texts of every ref: none reads otherwise in its blocks and none is newly refused, and none of its 521 round records with no close is refused by the trial. The 25 lines the round names stay: `ends` and `oddOf` name the block that may be an example, which the fence's line alone would not say. What an inspection can still leave is in `gaps.md` *Not done*. Cases that drive another program: none in `apps/desktop/test/chain-answers.test.ts`, `apps/desktop/test/inspection-records.test.ts`, `apps/desktop/test/role-bundle-frame.test.ts`: functions and texts called with values; `apps/desktop/test/chain-standing.test.ts`: the reader of a head over files the case commits with git; `apps/desktop/test/record-blocks.test.ts`, `apps/desktop/test/record-lines.test.ts`: the Python readers, each run to its end
location: `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/changelog.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/frame/design.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/frame/plan.md`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md`, `apps/desktop/role-bundle/docs/forms/the-round-record.md`, `apps/desktop/role-bundle/skills/implement/SKILL.md`, `apps/desktop/src/daemon/chain/says.ts`, `apps/desktop/src/daemon/chain/standing.ts`, `apps/desktop/src/daemon/record-blocks.ts`, `apps/desktop/test/chain-answers.test.ts`, `apps/desktop/test/chain-standing.test.ts`, `apps/desktop/test/record-blocks.test.ts`, `apps/desktop/test/record-lines.test.ts`, `apps/desktop/test/role-bundle-frame.test.ts`, `docs/aicd.ko.md`, `docs/aicd.md`, `docs/architecture.ko.md`, `docs/architecture.md`, `pr-check/lib/fields.py`
```

### 2. An example of a block inside `<pre>` is read as the record's own, so a quoted close closes a `must` and a quoted confirmation confirms a failed fix

```aicd
severity: should
kind: decision changed
location: `apps/desktop/src/daemon/record-lines.ts:222`, `pr-check/lib/record_lines.py:314`, `apps/desktop/test/prerequisites-record.test.ts:58`, `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md`
evidence: executed `readRoundRecord` and `round_read` on a `verdict: rejected` block between `<pre>` and `</pre>` in a finding, and `roundRecordOf` on a verifying round that quotes `confirms: round-1#1` so under `## Confirmations`, at b900a071a and at the target; read `apps/desktop/src/daemon/chain/answer-blocks.ts:14`
recurs: round-3#1
```

Why it matters: `<pre>` is HTML's way to show text as it is written, and its writer makes no slip. A verifying round wrote "The fix does not hold. Its confirmation would have read:" and quoted the block in `<pre>`. The target accepts the record as confirming finding 1 of round 1. A quoted `verdict: rejected` closes the finding above it, in the daemon and in the check, and nothing is refused. The base refused both with their line. Markdown shows no block there, and the daemon's other reader says so too: `answer-blocks.ts` counts `<pre>` among the places that hold their text as written, and takes no block from it.

It breaks the `chosen` row that a block prose may be quoting is "refused, and neither read nor passed over", and `docs/aicd.md`, which says the same. H3 has "HTML of any kind" change nothing, and nobody asked it about HTML that quotes. The issue does not ask for it either: it asks that a line of HTML and a closed `details` hide no block. `gaps.md` *Not done* does not name it.

I grade it `should` because the roles are told to quote with four backticks and no record of the history holds the shape, so a person will seldom meet it. What it does then is the worst this reader can do, with no word. I would not ship it, and since finding 1 opens the same two functions, I would take it with that fix. The parts are few: such HTML is passed as a comment is.

With it both texts are refused at their line, no text of the history changes, and 60,000 generated texts with `<pre>`, `<script>` and `<PRE class="a">` among their lines read alike in both readers. HTML left open keeps hiding nothing, as S8 has it. The row "inside a tag" at `apps/desktop/test/prerequisites-record.test.ts:58` turns to a refusal at its line, which is what it was at the base.

```diff
--- a/apps/desktop/src/daemon/record-lines.ts
+++ b/apps/desktop/src/daemon/record-lines.ts
@@ below `RUN`
+/** The line that opens HTML whose text a renderer shows as written, and the one that ends it. */
+const RAW_OPENER = /^ {0,3}<(?:pre|script|style|textarea)(?:[ \t>]|$)/iu;
+const RAW_CLOSER = /<\/(?:pre|script|style|textarea)>/iu;
@@ below `inCommentSays`
+export const inHtmlSays = (html: number): string => `the block may be an example, since the HTML that opens at line ${String(html)} shows its text as written and ends below this line: quote the example in a fence of four backticks that opens at the line's start and closes with four, or, for the record's own block, end that HTML above it`;
@@ where `nextEnd` is made and filled
+  const nextRawEnd: number[] = new Array<number>(count + 1).fill(count);
+    nextRawEnd[index] = RAW_CLOSER.test(lines[index] ?? "") ? index : (nextRawEnd[index + 1] ?? count);
@@ the call of `fencesOf`
-  const { fences, comments } = fencesOf(lines, runs, opensBlock, (index) => (leftStripped(lines[index] ?? "").startsWith(COMMENT_OPENER) && (nextEnd[index] ?? count) < count ? nextEnd[index] : undefined));
+  const { fences, comments } = fencesOf(lines, runs, opensBlock, (index) => {
+    const line = lines[index] ?? "";
+    const next = leftStripped(line).startsWith(COMMENT_OPENER) ? nextEnd[index] : RAW_OPENER.test(line) ? nextRawEnd[index] : undefined;
+    return (next ?? count) < count ? next : undefined;
+  });
@@ the reason of a block's refusal
-        : inComment ? inCommentSays(comment.first + 1)
+        : inComment ? (RAW_OPENER.test(lines[comment.first] ?? "") ? inHtmlSays : inCommentSays)(comment.first + 1)
--- a/pr-check/lib/record_lines.py
+++ b/pr-check/lib/record_lines.py
@@ below `MARK`
+# The line that opens HTML whose text a renderer shows as written, and the one
+# that ends it.
+RAW_OPENER = re.compile(r" {0,3}<(?:pre|script|style|textarea)(?:[ \t>]|\Z)", re.I)
+RAW_CLOSER = re.compile(r"</(?:pre|script|style|textarea)>", re.I)
@@ below `IN_COMMENT`
+IN_HTML = (
+    "the block may be an example, since the HTML that opens at line {comment} "
+    "shows its text as written and ends below this line: quote the example in a "
+    "fence of four backticks that opens at the line's start and closes with "
+    "four, or, for the record's own block, end that HTML above it"
+)
@@ where `next_end` is made and filled
+    next_raw_end = [count] * (count + 1)
+        next_raw_end[index] = index if RAW_CLOSER.search(line) else next_raw_end[index + 1]
@@ comment_end
-        opens = lines[index].lstrip().startswith(blocks.OPENER)
-        return next_end[index] if opens and next_end[index] < count else None
+        if lines[index].lstrip().startswith(blocks.OPENER):
+            last = next_end[index]
+        elif RAW_OPENER.match(lines[index]):
+            last = next_raw_end[index]
+        else:
+            return None
+        return last if last < count else None
@@ the reason of a block's refusal
-                refusals.append((index, IN_COMMENT.format(comment=comment[0] + 1)))
+                says = IN_HTML if RAW_OPENER.match(lines[comment[0]]) else IN_COMMENT
+                refusals.append((index, says.format(comment=comment[0] + 1)))
```

With it, `docs/aicd.md` and `docs/aicd.ko.md` say "inside a comment, inside HTML that shows its text as written, as `<pre>` does," where they say "inside a comment,", and H3 follows. If it is put off instead, `gaps.md` *Not done* owes this sentence: "An example quoted in HTML is read as the record's own, `<pre>` and a `<details>` with no blank line among it, since HTML hides no block."

```aicd
verdict: deferred #2237
answer: Put off by the stop at a chain's third finding, which the stop row of `frame/plan.md` *Judgments of the run* names. #2237 holds the fix and is of this release. `gaps.md` *Not done* and the third point of `changelog.md` say what is left.
```

### 3. A plan's `build-after:` that the records' reader refuses is dropped by the plan's reader, and the build starts without the work it waits for

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/prerequisites-record.ts:53`
evidence: executed `readPrerequisites` at b900a071a and at the target on a plan with a first sample that opens with four backticks and closes with three, then the block `build-after: #12`, then a sound sample in four backticks with a word
```

Why it matters: one slip above the block, and the plan names no work. The shared reader sees it. It refuses the block at its line, since "the block may be the record's own". `readPrerequisites` throws away each refusal marked `unplaced` and asks the answers' reader in its place, and that one takes the block for quoted. So `[]` comes back, the frame is committed, and the build starts without #12. The module's own head says that such a block "is refused with its line, since the build would start without that work and nobody would hear of it".

The base gives the same, so nothing got worse, and a plan seldom holds two such samples. It can be put off. It is the one caller of the two readers where a refusal is heard and not passed on.

The fix below refuses the block where it stands in a closed longer fence that opens at the line's start and that the reader found odd. A quotation in a comment and one in a longer fence of a list stay quiet, as the case for S11 of #2059 pins them. `prerequisites-record.test.ts` passed with it, but for the row that finding 2 changes, and no version of a plan in the history reads otherwise. It owes a row of that file.

```diff
--- a/apps/desktop/src/daemon/prerequisites-record.ts
+++ b/apps/desktop/src/daemon/prerequisites-record.ts
@@ the imports
+import { recordLines } from "./record-lines";
@@ passedBy
-  for (const { line, lines } of [...blocks, ...openings].sort((a, b) => a.line - b.line)) {
+  // One the reader refused in a longer fence that closes may be the plan's own, though Markdown shows it as quoted.
+  const all = gfmLines(text);
+  const mayBeOwn = recordLines(all).quotations.flatMap(({ first, last }) => [...refused.keys()].filter((line) => line - 1 > first && line - 1 < last).map((line) => ({ line, lines: [all[line] ?? ""] })));
+  for (const { line, lines } of [...blocks, ...openings, ...mayBeOwn].sort((a, b) => a.line - b.line)) {
```

```aicd
verdict: deferred #2237
answer: Put off by the same stop. #2237 holds the fix and is of this release. The base drops the block in the same way.
```

## Confirmations

```aicd
confirms: round-3#1
```

What holds: the six texts of round 3's script read as its last column promises, in both readers. The block of texts 1 to 5 is refused at line 13 or 15, and text 6 is passed over. The state the fix leaves for a record with no block below the fence is finding 1.

What matched: the change does what the issue asks. A block is read below each kind of HTML line, a closed `details` with or without a blank line, a comment that closes, and a fence that closes, in a list, behind a quote mark or indented. 1,728 records of three findings, with twelve kinds of sound prose under them in every order, are all read whole at the target. The base refuses 1,336 of them.

What matched: a record that cannot be read fails with its line. One slip was made at each fence, blank line and indented line of those records: a fence line left out, doubled, one mark shorter or longer, of the other character, indented by one or four, or with words behind it. Of the 190,080 texts none loses a finding or takes a quoted close with no word. The base does in 5,084. The set holds no finding with an example and a fix below it, which is where the 126 texts of `gaps.md` *Not done* stand; the round built one of those and it is read as `gaps.md` says. The target refuses 966 that the base read, all of them a slip in the example's own fence, and each sentence names that fence.

Two slips at once can still go silent. An example in a list, `- ` and four backticks, whose block stands at the line's start and lacks its own closing line is ended by the closing line of its fence, and is read as the record's own. The base refused it. It is a narrow state that `gaps.md` leaves out, and no finding.

What matched: what worked before still works. Each version of each Markdown text below a folder `threads/` that a ref holds was read by the base's readers at b900a071a and by the target's: 10,561 texts. That is 1,643 round records, 588 inspections, 624 gate records, 1,184 memos, 1,281 plans and 569 routings through the daemon's own functions, and 4,039 of them through the check's. None reads otherwise.

What matched: the port holds the one rule. 60,000 generated texts, with four kinds of line end, gave the same blocks, refusals, notices, shown lines and findings in both.

What matched: the callers act rightly on a refusal, the plan's reader of finding 3 apart. The chain, the ledger's reading, the merged rounds, the memo, the gate, the settle and the check stop on it or read no further. The step's reader in both languages takes a refused step for another change, which asks for more and not for less. `bodyRecords`, `answeredTarget` and `confirmations` read blocks without asking for refusals, and each stands behind a reader that has refused the record.

What matched: the refusals can be followed. For each kind of slip the named line is the fence that is open or odd, or the last one, where the pairs have shifted. Doing what the sentence says gives a record that reads as it was meant. The exception is the line of finding 1, which belongs to a text nobody has.

What matched: the tests protect the change at its seams. The seam the build named no break for is what a finding from outside the work item says where its block is refused for its place (`chain/met-findings.ts`, `unplaced`). With the question taken out, "keeps each line of a block that holds a fence of its own" fails.

**What could go.** A fence that never closes now has the record refused in every case, finding 1's fix included. So three conditions decide only which of several sentences is given, and which blocks a reader that asks for no refusal gets: `ends` with `mayBeExampleSays`, and the `never?.first` at the end of `oddOf`. One refusal at the fence's line could stand for them, and it would name the slip and not its effect. That is about 25 lines in the two readers and a sentence in each document. I would not do it in this pass: the cases that pin those sentences would all change with it. No generated text of the round needed `ended`; one row of the table holds it. `closedBelow`, the longer fence within a longer one, the lone fence and `skippedFindings` each lose a finding or read an example where they are taken out, so they earn their lines.

The choices of `trail/phases/phase-2.md` hold as code, with the one that a block above a bare fence is refused among them.

The changed text of `docs/architecture.md`, `docs/aicd.md` and their Korean editions says one thing in both languages, and it is true of the target but for what findings 1 and 2 change.

`node scripts/file-sizes-notice.mjs --grew origin/release/next` named no file.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` printed seven lines, and each case stands:

- `paired` by bodies, `record-lines.test.ts:223`, `:227`, `:231` and `:235`: one helper asserts for four tables, and each table is another scenario, S8 to S11.
- `paired` by titles, `chain-command-stages.test.ts:510` and `chain-gate.test.ts:564`: one drives the chain command of a pane and one the daemon's chain, and each writes its refusal itself.
- `paired` by titles, `inspection-records.test.ts:50` and `:347`: the gate's record and the inspection have two writers.
- `unasserted`, `record-lines.test.ts:223`: its assertions stand in `bothRead`.
- `unasserted`, `record-lines.test.ts:227`: the same. With finding 1's first form in the clone it failed.
- `unasserted`, `record-lines.test.ts:231`: the same.
- `unasserted`, `record-lines.test.ts:235`: the same, and it failed there too.

Cases that drive another program:
- `apps/desktop/test/chain-gate.test.ts` "gives the command `OWLERY_GATE_NOTES`, a file": the reads at 574 to 577 and the second note at 579 stand on the stopped chain, shown reached by `c.chain(a.id, "stopped")` at 573; the reads at 581 to 589 stand on the chain at rest, shown reached by `again(c, a.id, "rested")` at 580
- `apps/desktop/test/chain-gate-leftovers.test.ts` "are named in the failure of a pass whose record the reader refused": the reads stand on the stopped chain, shown reached by `c.chain(a.id, "stopped")` at 131
- none in `apps/desktop/test/chain-command-gate-leftovers.test.ts`, `apps/desktop/test/chain-command-stages.test.ts`: the chain command, run to its end before each read; `apps/desktop/test/chain-standing.test.ts`: the reader of a head over files the case commits with git; `apps/desktop/test/pr-check-folder.test.ts`, `apps/desktop/test/pr-check-writer.test.ts`, `apps/desktop/test/record-blocks.test.ts`, `apps/desktop/test/record-lines.test.ts`, `apps/desktop/test/round-record.test.ts`: the Python readers, each run to its end; `apps/desktop/test/closing-memo.test.ts`, `apps/desktop/test/decision-record-text.test.ts`, `apps/desktop/test/gate-failure-record.test.ts`, `apps/desktop/test/inspection-records.test.ts`, `apps/desktop/test/issue-record.test.ts`, `apps/desktop/test/met-findings.test.ts`, `apps/desktop/test/prerequisites-record.test.ts`, `apps/desktop/test/record-blocks-text.test.ts`, `apps/desktop/test/record-closes.test.ts`, `apps/desktop/test/records-migration-texts.test.ts`, `apps/desktop/test/role-bundle-frame.test.ts`: functions called with values

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the files of the built app, the lint and the typecheck, which the round did not run, over its own fixes among them | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md` *Not verified* | the orchestrator's broad gate |
| The counts of `gaps.md` *Not done*, 126 and 203 of 38,601 texts, which the round did not take again. One text of the shape it names, an example whose opening line was left out above a fix in four backticks and `ts`, is read as the record's own at the base and at the target | `agentory/threads/1798715304-what-owlery-reads-is-read-as-it-is-written/gaps.md` *Not done* | the orchestrator |

## Probes

| Command | Result |
|---|---|
| The script at the top, bundled at five commits | the table of finding 1. At 156f02bf9 and d53527406 the pass fails for a fence of three alone, and from be9c2c656 on for each |
| `sectionOf` and `inspectionText`, run 1 with the tail and run 2 without | `at the base:` run 1 refused at line 10. `at the target:` run 1 written, run 2 refused at line 26 |
| `readRoundRecord` on a close quoted in twelve ways | `<pre>`, `<pre><code>`, `<script>` and `<textarea>` are read as the record's own at the target and refused at the base |
| `roundRecordOf` on a confirmation quoted in `<pre>` | refused at line 22 at the base, accepted at the target |
| 10,561 texts of the history, through the daemon's readers and the check's, at b900a071a, at the target and with the three fixes | 0 differ |
| 1,728 sound records and 190,080 with one slip | *Confirmations*, and 2,100 accepted with a fence left open at their end. With the fixes none is, and nothing else changes |
| 60,000 generated texts through both languages' readers, at the target and with the fixes | 0 differ |
| 913,952 texts of up to four of 26 lines around a block, against `commonmark` | each block read that Markdown does not show stands below a line of HTML, as S8 has it |
| 13,718 plans of up to three pieces around a block that names #12 | 133 are dropped with no word though the reader refused the block, at the base too. With finding 3's fix none is |
| Seven conditions of `recordLines` and `skippedFindings` taken out one at a time, over 2,744 records and their slips | *What could go* |
| 32,000 list items, comments, quotations or fences in one text | 0.1 s at most |
| `node scripts/test-in-electron.mjs` in the clone with the three fixes, over `record-lines`, `round-record`, `record-blocks`, `inspection-records`, `closing-memo`, `prerequisites-record`, `left-steps`, `decision-record-text`, `record-closes`, `comment-batch`, `issue-record`, `gate-failure-record`, `records-migration-texts`, `met-findings` and `pr-check-writer` | 4 failed of 330, each named in findings 1 and 2. With the refusal of finding 1 given beside every other one, 12 failed |
| `chain/met-findings.ts` without its question of `unplaced`, against `met-findings.test.ts` | "keeps each line of a block that holds a fence of its own, whose lines past that fence no reader would take" failed |
