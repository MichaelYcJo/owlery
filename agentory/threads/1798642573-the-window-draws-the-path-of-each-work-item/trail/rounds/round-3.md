# Review round 3: 1798642573-the-window-draws-the-path-of-each-work-item

```aicd
target: 6c2f96389af5587d578045108fb0b78f3003195e against origin/release/next
```

The round answers round 2 and takes the first look at phase 2, the strip in the window. The strip was driven in the built app, in the background, by a probe that keeps the daemon's answers back and hands them over late: over a view opened to a heavy decision, a press that lasts while the answer comes, a second work item opened before the first one's path came, the preview of a list, a press on each of several runs of one kind, and a window of 720 px at twice the size. The path of the same 417 merged pull requests was composed once more at the target. All three closes of round 2 hold.

The round found two more defects of the kind phase 2 mended in `9131c7e60`. In one the strip covers what the person reads or presses, and in the other it moves it.

## Findings

### 1. The card with a step's whole sentence hides a heavy decision, which then counts as read, and lets a press through to the button under it

```aicd
severity: must
kind: unforeseen defect
location: `apps/desktop/src/renderer/index.html:217`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_late.test.ts` in the round's clone, whose case "card" puts the keyboard on "Review 1 12 problems" over an unread heavy decision, notes what the page sends in 2.4 s, and presses on the card
```

Why it matters: `docs/architecture.md` *Code runs the order, the orchestrator judges* says that a heavy decision is read where the work item's view showed it, and nowhere else. `apps/desktop/src/renderer/decisions-in-sight.ts` says at its head how that is told: a line stands in sight where a pointer over it would reach it, "so not under a dialog, a menu or a card". The card has `pointer-events: none`, so a pointer reaches what lies under it, and `inSight` counts the words the card covers as shown.

In the run the card stood from 456 to 617 px. The decision's words stood from 561 to 596 px, wholly under it, and the window sent `decisionsRead` for "The drafts go to a file." The Tab that brings the card is itself the act that `decisions-in-sight.ts` asks for. A heavy decision that counts as read no longer holds a merge the person delegated. So a person who goes through the steps with Tab can have a merge made over a decision they never saw.

The same line lets a press through. "Reverse" stood at 531 to 559 px, under the card, and a press on the card's words opened the dialog "Reverse the decision".

Each of the 5,558 steps of the 417 works has such a sentence. 221 are longer than 600 characters, and the longest is 1,376. In that view the decisions stood right under the approval line.

```diff
--- a/apps/desktop/src/renderer/index.html
-      .path-whole { …; color: var(--ink); overflow-wrap: anywhere; pointer-events: none; }
+      .path-whole { …; color: var(--ink); overflow-wrap: anywhere; }
```

```ts
// apps/desktop/test/path-strip.test.ts, in "reaches each step with Tab", after the first `expect(await value(boxes)).toBe(before)`
    // What the line lies over is under a card: no press reaches it, and none of its words count as shown to the person.
    expect(await value(`(() => { const box = document.querySelector("${STRIP} .path-whole").getBoundingClientRect(); return document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2).className; })()`)).toBe("path-whole");
```

With the change the same probe sent no `decisionsRead`, and the press opened no dialog. The case fails at the target, with "path-unread" in place of "path-whole", and passes with the change, as the file's other cases do.

```aicd
verdict: fixed cb24fb41c
answer: The card takes the pointer now. The declaration was there to let a pointer reach the steps under the card, and nothing else stood on it: the card shows while a step has the keyboard's ring and asks nothing of the pointer, so it neither flickers as the pointer enters it nor stays open. A press on the card takes the keyboard off the step, which puts the card away and presses nothing, so a step or a button under it takes a second press. The case is written in our own words and not the round's, since it holds what the finding names: a card that covers a heavy decision's words and its button sends no `decisionsRead` in three times `SHOWN_MS`, and a press where the button stands opens no dialog. It is red on each half with the declaration put back. No other element of `apps/desktop/src/renderer` lies over a decision and lets the pointer through: the other `pointer-events: none` stand on the icon and the hint of the search, on the colour of a terminal tab and on the outline of the Files editor. Both editions of `docs/design.md` say what the card does to what it covers, and commit 162631773 puts the Korean sentence in its right place. No mutant survived. Cases that drive another program: `apps/desktop/test/path-strip.test.ts` "shows no word that the whole line of a step lies over": the Tab stands on the two steps, shown reached by the `until` for them, and the wait without a read on the decision under the card, shown by the three `covered`; the press stands on the card, shown by the same, and the read after it is its own `until`; `apps/desktop/test/path-strip.test.ts` "comes in above a heavy decision": as round 3 states it, with two steps in place of one
location: `apps/desktop/test/path-strip.test.ts`, `docs/design.md`, `docs/design.ko.md`
```

### 2. A preview moves everything under the approval line each time the person comes back to a work item, since only a view keeps the path

```aicd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/renderer/path-strip.ts:117`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_late.test.ts` in the round's clone, whose case "preview" goes between two unchanged work items of the inbox with J and K, each answer kept back for 0.7 s
```

Why it matters: `keep()` returns at once where `view === null`, so a list's strip keeps no path. A person who goes up and down the inbox with J and K gets each preview without a strip first. When the answer comes, the commits, the decisions and the buttons under the approval line move down, by 64 px on one work item and by 92 px on the other, every time and on a work item where nothing changed. A reading takes about 170 ms on this repository's largest works, so the move comes as the person begins to read. It is what `trail/phases/phase-2.md` calls a defect for the view, "brought it in late above a heavy decision the person had read, and moved the decision by 36 px", and mends there alone.

It costs the daemon too. Four moves between two unchanged work items sent four reads, each of them seven or so gits.

```diff
--- a/apps/desktop/src/renderer/path-strip.ts
-// the pointer stay. A view's strip keeps the path it last drew of a work item,
-// and what the person opened in it, for when they come back: the strip then
-// stands with the view, and nothing below it moves as an answer comes.
+// the pointer stay. A strip keeps the path it last drew of a work item, and
+// what the person opened in it, for when they come back: the strip then
+// stands with the view or the preview, and nothing below it moves as an
+// answer comes.
-/** How many work items a view's strip keeps the path of: the last ones the person looked at. */
+/** How many work items a strip keeps the path of: the last ones the person looked at. */
-  /** What a view's strip keeps of the work items it drew, by their ids, the one looked at last behind the others. */
+  /** What the strip keeps of the work items it drew, by their ids, the one looked at last behind the others. */
-  /** Keeps what a view shows of the work item. A refusal is not kept, so the path is asked for again where the person comes back. */
+  /** Keeps what is shown of the work item. A refusal is not kept, so the path is asked for again where the person comes back. */
-    if (workItem === null || view === null) return;
+    if (workItem === null) return;
```

```ts
// apps/desktop/test/path-strip.test.ts, at the end of "stands in a list's preview"
    // A line the person comes back to shows its path with the preview, before any answer, so nothing below it moves.
    for (let each = 1; each < lines.length; each++) await app.key(":focus", K);
    await app.until(at(lines[0]!), "the first line again");
    await value(FRAMES_PAST);
    expect((await nodes(`${PREVIEW} > .path-nodes > .path-node`)).slice(0, 2)).toEqual(["finished Plan 4 phases", "stack Phases 1–4"]);
```

```text
docs/design.md, the row "The path of a work item", after "for the 20 work items they looked at last.":
A preview shows the path it last drew of a work item at once too, for as many.

docs/design.ko.md, the same row, after "마지막으로 본 작업 20개까지 그렇습니다.":
미리보기도 마지막으로 그린 길을 같은 수의 작업까지 바로 보입니다.
```

With the change the same probe moved nothing on a line the person came back to, and sent no read for it. The case fails at the target, with no node, and passes with the change, as the file's other cases do. What it holds is small: the largest of the 417 paths is 20 KB, so a list's strip holds 400 KB at the very most.

```aicd
verdict: fixed 1bb571a64
answer: A list's strip keeps the path it last drew of a work item as a view's does, by the round's condition, and both editions of `docs/design.md` say so. The count and the order of what is kept moved to `keepLast` in `apps/desktop/src/renderer/view/path.ts`, so `KEPT_PATHS` has a case: the last 20 work items looked at stay, one come back to among them. The case is red with 21 kept and red where coming back does not count as a look. The preview's case is red without the condition's change, with no node at the first line. No mutant survived. The sentence of `trail/phases/phase-2.md` that `KEPT_PATHS` has no case was true of its commit and is not true of HEAD. Cases that drive another program: `apps/desktop/test/path-strip.test.ts` "stands in a list's preview": each key stands on the line before it, shown reached by the `until` for the focused line, the count of the reads on the second kept answer, shown reached by `keptBack(1)`, and the path at the return on the first line, shown reached by its `until` with nothing waited for after it; none in `apps/desktop/test/view-path.test.ts`
location: `apps/desktop/src/renderer/view/path.ts`, `apps/desktop/test/path-strip.test.ts`, `apps/desktop/test/view-path.test.ts`, `docs/design.md`, `docs/design.ko.md`
```

## Confirmations

```aicd
confirms: round-2#1
```
What holds: `apps/desktop/src/daemon/gate-lines.ts:125` passes over what the chain itself writes above a run. A run below `rejectedNoteSays`, below what a run left running, and both with a second run read "passed" or "passed on a rerun", and none "with notes". None of the 417 paths changed but for the fields of findings 2 and 3.

```aicd
confirms: round-2#2
```
What holds: each step of the tests and of an inspection carries the `commit` its record names, and `stepLine` picks the line that read it. In the built app a press on the earlier "Tests passed", "Inspection withheld" and "Inspection cleared" each brought the sheet to the line of its own commit with the record open, and not to the newest.

```aicd
confirms: round-2#3
```
What holds: an inspection's reason is cut at 200 characters, at a word's end and with "…". Over the 301 inspections that withheld in the 417 works the whole sentence has a median of 237 characters and no more than 244.

What matched: what an answer that comes late does elsewhere. A press that lasts while the answer comes is not lost: the window holds its draws during a press, and the step it began on opened. The keyboard stays on its step or on the step's group, and the column stays where the person reads. An unread heavy decision that a view opened to stays whole in sight.

What matched: what a press opens after the head moved between the drawing and the press, which is the step the strip shows. An archived work item has a preview alone, where nothing is pressed. One whose branch is gone has a sentence and no step.

What matched: the limits the phase names show nothing false.

- The records of one round open together where two inspections or two runs of the tests stood in one round. In the probe a press on "Inspection withheld" opened `inspection.md` under both lines, 1,059 px apart, with the sheet at the pressed one. Each line says the commit it read, and both have the same file, which holds both runs.
- An earlier run with no entry in the ledger opens the newest line of its kind. That line says of itself which commit it read and what it cost, which is true of the run it names, and the record under it holds the pressed run. The person has to find it there, and nothing says so. It is a limit and no false statement.

What matched: a read that does not come back. The daemon answers every read, with a path or a refusal, and a git that hangs is ended after 10 minutes (`apps/desktop/src/daemon/bounded-git.ts`). So the state lasts as long as a git that stands still, on a disk that does not answer for example. Until then a strip that stood keeps standing, one that did not stand stays away, and no words say why. Every other work item opened in the same strip meanwhile has none either, which the probe saw with one answer kept back. If the daemon goes, the window reloads after a second and asks anew.

What matched: the words, both languages' documents and the marks. Each word of the strip is one `docs/design.md` gives. The window's own words are English alone, and Korean questions and titles wrap within the column. No state is carried by colour alone: a failure, a wait and a return differ by their mark's shape and by their note. The strip and its card stand within the column at 720 px and at text of 200 %.

What matched: what a screen reader is given. The strip is a list named "The steps of this work so far, in their order", each step an item with a button whose name is the whole sentence, and a group says whether it is open. The marks and joints are hidden. The sentence is given as the button's description too, as with the window's other titled buttons.

What matched: the twelve shots. Each shows 9 or 16 steps, with the marks of its theme and the words the view draws, and the record of round 3 in the sheet of `path-every`.

What matched: the daemon's cost, measured over #2204, #2202, #2152, #1018 and #1546, 25 readings each, on a machine under a load of 12. A reading takes 145 to 178 ms at the median and 302 ms at most. The gits run beside the daemon's thread. The thread itself works 22 to 40 ms at the median and 70 ms at most, in pieces: its longest hold was 4 to 8 ms at the median and 31 ms at most. A reading runs once for each move of the head, for the view on screen or the preview of the list in front, and for no hidden list. These works made between 2 and 8 commits an hour, so a working chain costs well under a second an hour for each work item on screen.

What matched: both editions of `docs/design.md`, `docs/product.md` and `docs/testing.md`, and `changelog.md`. The editions say one thing, and no sentence of them or of the release note is false of the strip.

The lines of `case-candidates.mjs --new ce19a4626`, each judged:

- `paired bodies` of `path-plan.test.ts:10` and `path-words.test.ts:90` with `merge-message.test.ts:18`, `page-truth.test.ts:10`, `quiet-text.test.ts:113`, `quiet-text.test.ts:156` and `routing-declaration.test.ts:111`: each stands. They share the form of a table of rows and one `expect`, and call different units with different facts.
- `paired titles equal`, `work-path.test.ts:383` with `chain-start-refusal.test.ts:132`: stands. The title is `%s`, and each row brings its own name.
- The same with `cut-files-merge.test.ts:210`: stands, for the same reason.
- The same with `git-programs.test.ts:799`: stands, for the same reason.
- The same with `left-steps.test.ts:180`: stands, for the same reason.
- The same with `left-steps.test.ts:285`: stands, for the same reason.
- The same with `stay.test.ts:20`: stands, for the same reason.
- `unreached export VIEWS` of `screenshots.ts:13`: stands. It is the list of the views, which the work adds two names to, and the export stood at the base too.

One subject: `apps/desktop/src/renderer/index.html`, 35 lines longer than at the base, holds the style sheet of the window and nothing else, and the strip's rules stand together in it. One subject: `apps/desktop/src/renderer/renderer.ts`, 5 lines longer, for the entries of the new message. One subject: `apps/desktop/test/fixtures/work-path/1798318086.json` holds the trimmed records of one work item. One subject: `apps/desktop/test/screenshots-views.ts`, 1 line longer.

Cases that drive another program:

- `apps/desktop/test/path-strip.test.ts` "draws each step of a short path": the read of the nodes stands on the daemon's answer, shown reached by the `until` for the three steps, line 192
- `apps/desktop/test/path-strip.test.ts` "stands in the short form for a long path": each press stands on the strip drawn before it, shown reached by `openLong`, `showEvery` and the `until` for the group, lines 201 to 215
- `apps/desktop/test/path-strip.test.ts` "comes in above a heavy decision": `hand("path")` stands on the kept answer, shown reached by `keptBack(1)`, line 229; the read after it on the strip, shown reached by the `until` for its nodes and two frames
- `apps/desktop/test/path-strip.test.ts` "leaves the column where the person reads": the read stands on the view drawn anew, shown reached by the `until` for the other title and two frames, lines 259 to 272
- `apps/desktop/test/path-strip.test.ts` "brings the sheet to the line a step stands at": the reads stand on the opened record, shown reached by the `until` for `.record-text` and the one for the line at the top, lines 274 to 281
- `apps/desktop/test/path-strip.test.ts` "brings an earlier run of the tests": each press stands on the line of the press before it, shown reached by the `until` that finds the line by its commit and the one for its place, lines 288 to 294
- `apps/desktop/test/path-strip.test.ts` "opens the record of a step that has no line": the reads stand on the record shown and then hidden, shown reached by the `until` for each, lines 310 and 314
- `apps/desktop/test/path-strip.test.ts` "reaches each step with Tab": the keys stand on the three steps, shown reached by the `until` for them, line 320; the read under the pointer on its hover, shown reached by the `until` for `:hover`
- `apps/desktop/test/path-strip.test.ts` "stands as it was until the path of a moved branch comes": the press stands on the kept answer, shown reached by `keptBack(1)`, and on the lists that name the new head, shown reached by the `until` for it, lines 338 to 374
- `apps/desktop/test/path-strip.test.ts` "says why no record is read": the sentence stands on the refusal, shown reached by the `until` for `.path-instead`, and the path after it on the next answer, shown reached by `nodesAre`, lines 376 to 390
- `apps/desktop/test/path-strip.test.ts` "draws the path of an archived work item": the absence of a strip stands on the answer handed over, shown reached by `keptBack(1)` and two frames, lines 392 to 412
- `apps/desktop/test/path-strip.test.ts` "stands away with no error": the absence stands on the refusal handed over, shown reached by `keptBack(1)` and two frames, lines 414 to 424
- `apps/desktop/test/path-strip.test.ts` "stands in a list's preview": each key stands on the line before it, shown reached by the `until` for the focused line, and the count of the reads on the second kept answer, shown reached by `keptBack(1)`, lines 426 to 451
- `apps/desktop/test/path-strip.test.ts` "holds within its column": each measure stands on the theme, the appearance and the width, shown reached by the `until` for the three and two frames, lines 454 to 490
- `apps/desktop/test/screenshots-path.ts` "path" and "path-every": each shot stands on the count of the nodes and on the lists that name the same head, shown reached by the `until` of each view; the reset of the branch on the short form, shown reached by the `until` before it
- none in `apps/desktop/test/late-answers.ts`: `quiet` is itself a wait, and `letGo` hands over what the page holds; `apps/desktop/test/acts.test.ts`, `apps/desktop/test/gate-lines.test.ts`, `apps/desktop/test/path-records.ts`, `apps/desktop/test/path-short.test.ts`, `apps/desktop/test/path-words.test.ts`, `apps/desktop/test/screenshot-command.test.ts`, `apps/desktop/test/themes.test.ts`, `apps/desktop/test/view-path.test.ts`, `apps/desktop/test/work-path.test.ts`: calls and texts of the case's own process; `apps/desktop/test/path-scene.ts`, `apps/desktop/test/work-path-reads.test.ts`: gits the case starts and waits for; `apps/desktop/test/screenshots.ts`, `apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/screenshots.test.ts`: names in the lists of the run

Limits the work leaves, none a finding:

- The first time a view opens, its path comes after the view, and what stands under the approval line moves down once, by 124 px in the probe. An unread heavy decision is held in sight, and nothing else is.
- One reading of a strip is under way at a time, so a slow one holds back the next work item's.
- Two runs of one kind at one commit give a press the newer line. One of the 417 works has such a pair.
- `KEPT_PATHS` has no case, as the phase's record says.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite at the target | `apps/desktop` | the broad run |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_late.test.ts`, the strip under late answers, at the target | findings 1 and 2; the press, the second work item, the shared record and the list of a screen reader as said above |
| the same with the changes of findings 1 and 2 | no `decisionsRead` and no dialog through the card; no move and no read on a line come back to |
| `node scripts/test-in-electron.mjs test/path-strip.test.ts`, with the cases of both findings, at the target | both cases fail, the other 12 pass |
| the same with both changes | 14 passed |
| `node <scratch>/drive.cjs`, `readWorkPath` over 659 merged pull requests at the target | 417 composed, no error. No path differs from round 2 but for the reasons of the inspections, and each of the 1,631 runs of the tests and inspections names its commit |
| `node <scratch>/words.cjs`, the lengths of the whole sentences | the counts of finding 1 and of the close of round 2's finding 3 |
| `node <scratch>/note.cjs`, runs beside the chain's own paragraphs | "passed" and "passed on a rerun" |
| `node <scratch>/cost.cjs`, 25 readings of each of five large works | the figures above |
| `node apps/desktop/scripts/case-candidates.mjs --new ce19a4626` | exit 0, eight lines, judged above |
| `node scripts/file-sizes-notice.mjs --grew ce19a4626` | exit 0, four files, judged above |
| `node scripts/file-sizes.mjs`, `node scripts/documents-check.mjs` | exit 0 |
