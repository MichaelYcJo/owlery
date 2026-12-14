# Review round 1: 1797232020-no-persons-run-of-the-editors-typed-run-has-finished

```iadd
target: 654345adb against origin/release/v0.8.0
```

This is the first round, so it carries no fact from an earlier round. Every verdict below was reached at the target. Stage 1 read issue #1230 with its corrected last section, the diff against the merge base `7914d165`, and the code the diff calls in `apps/desktop/test/memory.ts`, `apps/desktop/test/built-app.ts`, `apps/desktop/test/editor-candidates.ts`, `apps/desktop/src/renderer/tabs.ts`, `apps/desktop/src/renderer/work-item-view.ts` and `apps/desktop/src/renderer/index.html`. Stage 2 then read the frame as its three correction rows correct it, `frame/questions.md`, `gaps.md`, `changelog.md` and `trail/phases/phase-1.md`.

## Findings

### 1. The pane's line sends the person to the item's events for the keys that ended the pane, and the run throws away every event noted outside an item's typing, the click that gives each editor the keyboard among them

```iadd
severity: should
kind: frame gap
location: `apps/desktop/test/editor-typed.test.ts:41`, `apps/desktop/test/editor-typed.test.ts:65`, `apps/desktop/test/editor-korean.ts:398`, `apps/desktop/test/editor-korean.test.ts:217`, `agentory/threads/1797232020-no-persons-run-of-the-editors-typed-run-has-finished/changelog.md:6`, `agentory/threads/1797232020-no-persons-run-of-the-editors-typed-run-has-finished/frame/questions.md:13`
evidence: read `apps/desktop/test/editor-typed.test.ts:39-41`, `apps/desktop/test/editor-typed.test.ts:61-66`, `apps/desktop/test/editor-korean.ts:314-320`, `apps/desktop/test/editor-korean.ts:398`, `apps/desktop/src/renderer/tabs.ts:236`; executed `git grep -n -F -e "stand in their events in the record" -e "stays in the record" -e "show the keys pressed" -e "events show Command-W" -e "names the act that closed it" -- apps agentory/threads/1797232020-no-persons-run-of-the-editors-typed-run-has-finished`
```

Why it matters: issue #1230 asks the run to keep what a person did, and row Q2 of `frame/questions.md` is answered from this run's line and record. The line of `paneLine` ends with "The keys pressed during that item, and during the one before it, stand in their events in the record." (`apps/desktop/test/editor-korean.ts:398`). The record holds only the events noted during an item's typings. Two splices throw the rest away:

- `apps/desktop/test/editor-typed.test.ts:65` discards every event noted from the previous component's last read through the drawing of the next component.
- `apps/desktop/test/editor-typed.test.ts:41`, at the start of each typing, discards every event noted since the last read. For a component's first item that is the whole wait for the person's click that gives the editor the keyboard (`untilNoted` at `:66` reads the events and does not take them). Between two items it is the time of the pane's reading and of `FRESH`.

A press that ends the pane in one of these stretches is therefore in no result. The first reading that falls is the next item's, so the line names that item, for example Monaco's item 1, and sends the person to the events of Monaco's item 1 and of CodeMirror 6's Hanja item, which do not hold the press. For CodeMirror 6's item 1 the line also names "the one before it", and no item stands before it. The likeliest stretch is the click wait. The bar asks the person to click the editor, and the scene's tab, with its "×" (`apps/desktop/src/renderer/tabs.ts:236`, which closes the pane), stands just above the editor, as `frame/design.md` G7 states. Row Q2's option "a close by the window" expects "the item's events show Command-W or a press outside the editor". After such a press the person would find neither in the record.

The frame does not decide what happens to the events noted outside an item's typing, and it does not leave the choice to the build. G9 reads "The record already notes each key a person presses" and H3 has the line say "that the item's events in the record show the keys pressed". The third correction row covers an item typed again, and no row covers the stretches between typings. The build kept the existing splices, and the reader that breaks is the person and the orchestrator answering Q2.

The statements of the fact were listed with the `git grep` on the `evidence:` line. It printed `changelog.md:6` ("so a key that closed the pane stays in the record"), `frame/design.md:32` (G9), `frame/design.md:67` (H3), `frame/questions.md:13` (Q2's options), `apps/desktop/test/editor-korean.ts:398` and the case at `apps/desktop/test/editor-korean.test.ts:217`, besides the phase record's account of its runs. The search is a sample under contract rules 12 and 19, since a sentence that states the fact in other words escapes it. The class was listed from what produces it, every `window.owleryNoted.splice(0)` of the editors' typed run whose events it discards, with `grep -n "owleryNoted" apps/desktop/test/*.ts`. That printed `editor-typed.test.ts:41` and `:65`; `:52` keeps what it takes. `korean-file-edit.ts:254` belongs to the window editor's run, which reads no pane and prints no such line.

```text
The choice the frame leaves open: what the editors' typed run does with the
events noted outside an item's typings. These are the events from a
component's drawing through the click that gives its editor the keyboard,
and the events between one item's last read and the next item's first
splice (`editor-typed.test.ts:41`, `:65`). Both are discarded now.

One way keeps them. The events those splices take go into the next item's
result, for example as a field beside `noted` and `notedFirst`, so every
event from the scene's first item to the last item's read stands in the
record. The line of H3 then names where the keys stand without "the one
before it".

The other way keeps the splices. The line of H3, Q2's option "a close by the
window" and `changelog.md` then say that a press made between items, or
while the bar asks for the click, stands in no result.

Whichever way the orchestrator takes, the fix pass changes `paneLine` and
its case at `editor-korean.test.ts:217` with it, as contract rule 14 asks.
```

### 2. Row Q2 reads "the pane's process ran through every item" as "not seen again", and the run prints that line when the pane ended after the last item's reading and the run then failed at the count

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797232020-no-persons-run-of-the-editors-typed-run-has-finished/frame/questions.md:13`, `apps/desktop/test/editor-korean.ts:396`
evidence: read `apps/desktop/test/editor-typed.test.ts:74-75`, `apps/desktop/test/editor-typed.test.ts:115`, `apps/desktop/test/editor-typed.test.ts:126`, `apps/desktop/test/memory.ts:690-691`, `apps/desktop/test/editor-korean.ts:396`
```

Why it matters: the last reading of the pane is taken after Monaco's Hanja item (`apps/desktop/test/editor-typed.test.ts:74`). After it the run closes the component (`:75`) and shows the closing bar (`:115`). Then `launch` counts the printers once more (`apps/desktop/test/memory.ts:690-691`). A pane that ends in that stretch, or that is still ending from a close at the Hanja item's last act (G6 measured up to 1.6 s), passes every reading. The run then prints "The pane's process ran through every item: the scene's printers read 1 of 1 after each." (`apps/desktop/test/editor-korean.ts:396`, printed from the `finally` at `apps/desktop/test/editor-typed.test.ts:126`) and fails with `0 of the scenario's 1 panes still printed at the last sample`. Row Q2's option **not seen again** reads "the pane's process ran through every item of Q1's run, and no work follows". The owner answering Q2 from the printed lines, as Q1 asks, would take that option, although the pane ended. G3 states that the owner's own failure came after every item of both components had ended, so this stretch is the one the next run most needs to name. The line itself is true, and the row that maps it to an answer is not.

```text
Q2's option, in place of the bold "not seen again" option:
**not seen again**: the run passed, and the pane's process ran through every
item of Q1's run, so no work follows. Where every reading held and the run
then failed with the message of `frame/design.md` G1, the pane ended after
Monaco's Hanja item was read. That item's events, and the reading of G1's
count, are what the run shows of it, and the option among the three above
that those show is the answer.
```

Where the fix pass prefers the line to say it, `paneLine` can take whether the case failed at G1's count and say then that the pane ended after the last item's reading. Its case in `apps/desktop/test/editor-korean.test.ts` changes with it.

### 3. `gaps.md` hands the orchestrator the window editor's driven run "by the bar's acts alone", which the corrected Verified by cell no longer asks and which stops at item 1

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1797232020-no-persons-run-of-the-editors-typed-run-has-finished/gaps.md:8`
evidence: read `agentory/threads/1797232020-no-persons-run-of-the-editors-typed-run-has-finished/gaps.md:8`, `agentory/threads/1797232020-no-persons-run-of-the-editors-typed-run-has-finished/frame/plan.md:35`, `agentory/threads/1797232020-no-persons-run-of-the-editors-typed-run-has-finished/frame/plan.md:54`
```

Why it matters: the second correction row of *Judgments of the run* (`frame/plan.md:54`) replaces the window editor's driven run "by the bar's acts" with a run whose driver adds three stand-ins. That run was taken by the build as run 3g. The row of `## Not verified` still names, for the orchestrator, "The window editor's typed run driven as the *Verified by* cell asks, by the bar's acts alone." An orchestrator acting on the row takes a run that the same correction row's grounds show stopping at item 1 in four runs of five. The part of the row that stays owed is the run with no stand-in, a person's `pnpm run korean:typed`, which the correction row says `gaps.md` names.

```markdown
| The window editor's typed run with no stand-in, a person's `pnpm run korean:typed` at a release. The driven run that phase 1's *Verified by* cell asks, with its three stand-ins (the page's focus, keys sent with their text, and each item's text inserted where its ending adds none), is run 3g of `trail/phases/phase-1.md`. | a person, at the release's `korean:typed` run |
```

## Confirmations

What matched: whether the change does what the issue asks, for its first *What would close it* item. `apps/desktop/test/typed-record.ts:31-59` writes the record when it is made, after each item and as the case ends. `apps/desktop/test/editor-typed.test.ts:88-127` makes it before `launch` and prints the verdicts, the pane's line and the path from the `finally` whatever ended the case after its first item. The builder's run 2b log shows the lines printed before G1's failure. The second item, a person's finished run, is row Q1 and the first row of `gaps.md`, both the owner's. Read.

What matched: whether what worked before still works. `apps/desktop/test/memory.ts` changes only by exporting `printers`, so the count of G1 still fails the run. `typedVerdicts` prints the same lines as before for a run that typed every item (`apps/desktop/test/editor-korean.ts:378-390`). The window editor's run keeps its lines and its assertion (`apps/desktop/test/korean-file-edit.test.ts:101-110`). Its replay cases stand outside the diff. Read, and the narrow run of both `logic` files was executed (`## Probes`).

What matched: whether the tests protect the change. The units `typedRecord`, `keeping`, `typedVerdicts` and `paneLine` each have cases (`apps/desktop/test/typed-record.test.ts`, `apps/desktop/test/editor-korean.test.ts:186-224`). The build's mutation runs of 9 and 10 mutants were read as claims. A mutation score shows the cases are tested against those mutants, not that the code is safe. The wiring through `record.took` was broken in this round's probe, and no case failed. That seam lives inside the two typed cases, which run only under `OWLERY_EDITOR_TYPED` or `OWLERY_KOREAN_TYPED`. The editors' run also fetches both components' packages from the registry (`apps/desktop/test/editor-candidates.ts:228-229`, `:367-373`), so no suite case can hold the seam. Its command is the driven runs of phase 1's *Verified by* cell, and those runs were shown red and green (runs 2 and 2b). That is why the break is no finding here.

What matched: where the diff put each subject the frame placed. The record stands in a module of its own, `apps/desktop/test/typed-record.ts`, as *Scope* item 1 places it. The pane's reading stands in `apps/desktop/test/editor-typed.test.ts` and counts through `memory.ts#printers`, as the `chosen` row on counting places it. The pane's line stands beside `typedVerdicts` in `apps/desktop/test/editor-korean.ts`, as *Technical context* places it. Read.

What matched: whether the suite's label is honest. The phase record claims the narrow runs it names and no whole-suite pass. The broad gate is the orchestrator's. Read `trail/phases/phase-1.md`.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0` named no file. No file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines, so no file takes a line here.

`node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0` printed two lines:

- `paired`, `apps/desktop/test/editor-korean.test.ts:222` ("says the pane was not read where the run ended before its first item") with `apps/desktop/test/memory-measurement.test.ts:160` ("throws a run with no sample away"): the case stands. The two bodies have the same shape, one call on an empty list compared with a sentence, but they call different functions, `paneLine` and `thrownAway`, and hold different facts.
- `unreached`, `apps/desktop/test/typed-record.ts:16` (`TypedRecord`): the export stands. It is the type that the exported `typedRecord` returns and that `keeping` takes, so it is no dead unit. The tree keeps such return types exported, as `memory.ts#Launched` is.

The case candidates were read with the new cases' groups. Each new case of `editor-korean.test.ts` and `typed-record.test.ts` holds a branch no other case of its function holds. The empty component of `typedVerdicts`, each branch of `paneLine` and the non-error throw of `keeping` are among them.

## Nits

| What differs | Location |
|---|---|
| H3 names the item after which `printers` "first read below the count", and the build names the first reading that differs from the count (`apps/desktop/test/editor-korean.ts:395`, `!==`), as G1's own count in `launch` does. No key of the window opens a second pane in the scene, so no reader meets the difference. | `agentory/threads/1797232020-no-persons-run-of-the-editors-typed-run-has-finished/frame/design.md:67` |
| "The verdicts print for the items typed whatever ended the run." A Ctrl-C, which the bullet before names, ends the process from `launch`'s handler, and no verdict prints. The record and its path, printed before the first item, stand. | `agentory/threads/1797232020-no-persons-run-of-the-editors-typed-run-has-finished/changelog.md:6` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| A person's keys at a macOS Korean input source in either typed run, which no probe of this round can type (`frame/design.md` G8). | `apps/desktop/test/editor-typed.test.ts` | the owner, under row Q1 of `frame/questions.md` |

## Probes

`<root>` is the worktree of the branch under review.

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.8.0`, at `<root>` | Exit 0. It printed that no file under `apps/desktop/src` or `apps/desktop/test` grew past the guide of 800 lines. |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.8.0`, at `<root>` | Exit 0. It printed one `paired` line and one `unreached` line, both judged under `## Confirmations`. |
| `node scripts/test-in-electron.mjs test/editor-korean.test.ts test/typed-record.test.ts`, in `apps/desktop` at `654345adb` | Exit 0. 2 files and 21 cases passed. |
| The seam break: `record.took` replaced through the `Edit` tool, at `apps/desktop/test/editor-typed.test.ts:114` by a callback that does nothing and at `apps/desktop/test/korean-file-edit.test.ts:105` by the bare call, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/editor-typed.test.ts test/typed-record.test.ts test/editor-korean.test.ts` in `apps/desktop` | Exit 0. 21 cases passed, `editor-typed.test.ts`'s one case was skipped without its variable, and no case failed. Both edits were restored, and `git status --porcelain` printed nothing. The `korean-file-edit.test.ts` side was not run, since its typed case stands under `describe.runIf(TYPED)` and its replay cases do not reach the line. |
| `git grep -n -F -e "stand in their events in the record" -e "stays in the record" -e "show the keys pressed" -e "events show Command-W" -e "names the act that closed it" -- apps agentory/threads/1797232020-no-persons-run-of-the-editors-typed-run-has-finished`, at `654345adb` | It printed the statements finding 1 lists, and one unrelated case title in `apps/desktop/test/chain-judgments.test.ts:562`. |
