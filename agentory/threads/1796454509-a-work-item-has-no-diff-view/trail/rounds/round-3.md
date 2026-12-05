# Review round 3: 1796454509-a-work-item-has-no-diff-view

```iadd
target: f63ed008, fixes e9e3bcb2..f63ed008
```

This is the verifying round after round 2's fix pass. Its range `e9e3bcb2..f63ed008` holds round 2's record `2d48a52d`, the fix `1615856f`, the shots taken again `defa8abf`, and the close `f63ed008`. The range holds no merge of the base: `origin/release/v0.5.0` still stands at `0f038009`, the commit round 2's merge took. The round read the fix diff whole, `git show 1615856f` and `git show --stat defa8abf f63ed008`, and the code it touches at the target: `showView`, `enterView` and `initView` of `apps/desktop/src/renderer/work-item-view.ts`, `#tab-strip` of `apps/desktop/src/renderer/index.html`, the row "A pane's tab" of both editions of `docs/design.md`, and the two new cases.

Carried from rounds 1 and 2 as coordinates, not re-established: where each subject of the work lives (*Scope* items 2 to 10), the reading of H1 to H5 for the code the range does not touch, and the merge's resolutions round 2 read. Round 1's finding 7 stands deferred to the framer's fold, which `a9c78de0` made, and is not written up again. Re-derived here: round 2's close, the strip's behaviour at the target, the new cases' runs, and the notice of the files the work grew.

The fix replaced no mechanism and is not the fix of a race, so the close owes no list of what replaced code handled and no case that opens a window. Its `answer:` names a mutant of each guard and where each was seen red: these are read as the builder's claims, and the round ran none of them again.

## Findings

### 1. The new case of the inspection sheet's file fails without a defect, because it sets a person's scroll of the strip before the window's own scrolls of the strip have run

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/test/inspection-sheet-view.test.ts:376-377`, `apps/desktop/test/inspection-sheet-view.test.ts:387-390`, `apps/desktop/test/pane-tabs.test.ts:316-320`
evidence: executed `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/pane-tabs.test.ts test/inspection-sheet-view.test.ts` in `apps/desktop` of a `git clone --no-local` at `f63ed008`, which failed at `inspection-sheet-view.test.ts:390`; the same command on `test/inspection-sheet-view.test.ts` alone, twice, both passed; a probe run of that file, whose edits stood after line 387 alone, which failed at `inspection-sheet-view.test.ts:377`; read `apps/desktop/src/renderer/work-item-view.ts:204-210`, `apps/desktop/src/renderer/work-item-view.ts:315-317`, `docs/testing.md:71`, `docs/testing.md:122`
regression: round-2#1
```

Why it matters: the unit is the case the fix pass added at the end of `apps/desktop/test/inspection-sheet-view.test.ts`, "scrolls the sheet's tab of a view entered into the strip's view…". The frame gives the built-app cases on the real path to phase 3 and places the tabs at H4. The fix pass added this case to hold the strip's new form. The defect came from the case's own timing against the scrolls the same fix added to the window.

The case scrolls the strip as a person would, with one `evaluate`, and reads the result in the next one with `expect`. It does this twice: at line 376, on the cleared work item's view that the case before it has just opened, and at line 389, just after `Emulation.setDeviceMetricsOverride` narrowed the page. The window scrolls the same strip by itself in two places. `showView` scrolls the tab in front into view where the tab in front changed (`work-item-view.ts:204-210`). The `ResizeObserver` of `initView` does it at every change of the strip's size (`work-item-view.ts:315-317`). An observer's callback runs at the frame after the layout that changed the size, so it can land after the case's scroll and undo it.

In four runs of the file at the target, two failed, each at another line. The run of both new cases' files together, which is how `pnpm run test:app` and the broad gate run them, three files at a time, failed at line 390. There the case expected the tab "Changes" past the strip's left edge after its scroll to the end, and found it inside the strip. The two runs of the file alone passed. A probe run, whose added lines stood after line 387 alone, so lines 1 to 387 ran as committed, failed at line 377 within 10 ms of the case's start. The sheet's tab, which the case had just scrolled past the edge, stood inside the strip again. Which of the two window scrolls undid the case's scroll was not established. A second probe recorded every `scrollIntoView` call and the strip's size changes around line 376, and its run passed, so it caught neither. The cause above is read from the code, and the fix pass should confirm it.

`docs/testing.md:71` asks a case to wait on a state it can read. Here the state is that the window's own scrolls have run, and the case reads its result once instead. The cost is higher than one rerun: `docs/testing.md:122` lets the broad gate pass over a file that failed in the whole run and passed alone only where the work changed neither the file nor a test file it reads. This work changes `inspection-sheet-view.test.ts`, so a failure of this case in the gate fails the gate.

The class is every place in the fix's two new cases that sets the strip's scroll and then reads it. It was listed from the fix diff with `grep -n "scrollLeft = " apps/desktop/test/pane-tabs.test.ts apps/desktop/test/inspection-sheet-view.test.ts`, which prints the two lines of this file and `pane-tabs.test.ts:316`. At line 316, the case of `pane-tabs.test.ts` scrolls the strip to its start, then has a second client rename the first pane, and expects the scroll to be 0. That case passed in the one run here, and its pattern is the same, so the fix owes it too. The case's other waits (`app.until(FRONT_IN_VIEW, …)`) already wait on a state and are not part of the class.

```ts
// apps/desktop/test/built-app.ts, beside `until` (or a constant of each of the two files):
// The window scrolls the pane bar's strip itself, at a drawing that changes the tab in front and at a change of the strip's size (./src/renderer/work-item-view.ts), and an observer's callback runs at the frame after the change. Two frames past, both have run.
export const FRAMES_PAST = `new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(true))))`;

// apps/desktop/test/inspection-sheet-view.test.ts:376-377, in place of the scroll and its read:
await app.evaluate(FRAMES_PAST);
await app.until(`(${STRIP}.scrollLeft = ${STRIP}.scrollWidth, !${FRONT_IN_VIEW})`, "the strip scrolled past the sheet's tab");

// apps/desktop/test/inspection-sheet-view.test.ts:389-390, in place of the scroll and its read:
await app.evaluate(FRAMES_PAST);
await app.until(`(${STRIP}.scrollLeft = ${STRIP}.scrollWidth, document.querySelector("#tab-strip .tab.changes").getBoundingClientRect().left < ${STRIP}.getBoundingClientRect().left - 1)`, "the strip scrolled past the tab Changes");

// apps/desktop/test/pane-tabs.test.ts:316, in place of the scroll:
await app.evaluate(FRAMES_PAST);
await app.until(`(${STRIP}.scrollLeft = 0, !${FRONT_IN_VIEW})`, "the strip scrolled to its start");
```

The snippet assumes the window draws frames while it runs at opacity 0 under `OWLERY_BACKGROUND=1`. `apps/desktop/test/memory.ts:577` waits on `requestAnimationFrame` in the same built app. `FRAMES_PAST` waits on frames and not on time, so it needs no comment opening "A wait that measures time on purpose". Each `until` scrolls again until the scroll holds, so a scroll the window made after the two frames cannot fail the read. Where the fix pass finds that a later drawing, and not the observer, undid the scroll, it waits on that drawing's state instead. The pins of the scroll at a change of the tab in front, of the clear in `enterView` and of the observer must still each fail with only their guard removed, as the close of round 2's finding 1 showed them.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `#tab-strip` takes `scrollbar-width: none` and still scrolls sideways (`apps/desktop/src/renderer/index.html:432`), read. In the four shots `defa8abf` committed, the tabs and the pane bar's buttons stand at the bar's height on one line. The dark shot of the Changes tab and the light shot of the finding were opened. `showView` notes the place in front on the strip's `data-front`, as `back`, `changes` or the pane's id, and scrolls `#tab-strip .tab.active` into view only where the note changed (`apps/desktop/src/renderer/work-item-view.ts:204-210`), read. Pane ids are numbers, so a pane's note never reads `back` or `changes`. `enterView` deletes the note (`work-item-view.ts:244`), so a view entered with the same place in front as the view before it still scrolls, read. `initView` runs once, from the top of `apps/desktop/src/renderer/renderer.ts:735`. It observes the static `#tab-strip` of `index.html:986` with one `ResizeObserver` for the window's life, so the observer outlives no view and is never made twice (`grep -rn "initView(" apps/desktop/src/renderer/*.ts`, executed). Its callback queries one element and scrolls it, and changes no size, so it cannot loop. Nothing else reads `data-front` (`grep -n "data-front\|dataset.front" -r apps/desktop/src apps/desktop/test`, executed). The row "A pane's tab" (`docs/design.md:465`) and the row "터미널 칸의 탭" (`docs/design.ko.md:465`) state the same four sentences of the strip's form, read, and the changelog's bullet says the same, read. The close's two `evidence:` greps, run again at the target, print what the close says (executed). Both new cases passed in the files' run together, except the case of finding 1 at line 390, and the inspection sheet's file passed alone twice (executed). The close's mutants are read as the builder's claims and were not run here. The case that pins three of them is the one finding 1 names. This round's fix is to that case's timing and leaves its guards standing.

What matched, keyboard focus: the scroll the fix adds moves no focus. A press of a pane's tab still sends the keyboard to the terminal (`work-item-view.ts:225`). Each tab's label is a `button` (`apps/desktop/src/renderer/tabs.ts:212`), so the Tab key still reaches a tab past the strip's edge, and the browser scrolls the focused button into view. The ring draws inside the button (`outline-offset: -2px`, `index.html:76`), so the strip, which now holds every tab at its full height, clips no ring, read.

What matched, a person's own scroll: the pane bar's buttons are built once for each connection (`showPaneButtons`, `work-item-view.ts:93`), so no drawing changes the strip's width while its tabs overflow it. A drawing with the same tab in front therefore keeps the person's scroll, as the row says, read. The observer reacts to every change of the strip's size, a wider strip and a strip shown again after a hidden view among them, while the row and the comment at `work-item-view.ts:315` name only a narrower one. On a wider strip it brings the tab in front back into view where a person had scrolled it away. That is no defect a person meets, so it is named here and is no finding. The tab in front can also leave the strip's view with no change of the tab in front and no change of the strip's size: a second client renames a tab before it to a longer name. The row says a drawing with the same tab in front keeps the scroll, so the code does what the row states. This round opens no finding on it.

What matched, the strip that cuts a tab not in front and draws no mark at its edge, against `docs/design.md` *Principles* and the row as written. Item 8 asks that every form be stated in the document. The row now states this form: the strip scrolls sideways, draws no scroll bar, and every tab keeps the bar's height. A tab past the edge, cut at its glyphs with no ellipsis, as "Clau" in the shots, is what that stated form draws. No principle asks the window to mark what lies past a scrolling edge, and the row's focus column, "the tab in front … has `--tab-edge`", holds, since the tab in front is kept in view. A person reaches a tab past the edge by a trackpad, by the wheel with Shift (macOS turns it sideways), by the Tab key, or by a press of the part still in sight, which brings that tab in front and into view. So the row as written needs none of the builder's three levers. Each is a follow-up of design, for the owner or the orchestrator to file:

- a mark at the strip's edge that says tabs lie past it;
- a shorter "+ Claude Code (continue)" (`apps/desktop/src/renderer/view/stage.ts:39`);
- the pane buttons gathered under one button.

The last two give the tabs room, and the shots show the need. At the app's own 1440 width, in a view with records, the first pane's tab is cut from the first pane on. In the cleared work item of the inspection sheet's built-app file, at the app's window size, with the inspection sheet's tab, "Changes" and one pane's tab, the second probe of `## Probes` measured the strip at 216 px with 29 px of tabs past it (executed).

One subject: `apps/desktop/src/daemon/daemon-panes.ts` still holds the panes alone. The 30 lines this work adds over the merge base (849 against 819) hand the turns a pane's prompt, its turn's end and its exit, return the prompt's wait, and name a pane for its turns. The logic of the turns stands in `apps/desktop/src/daemon/turn-bounds.ts`, and the fix pass did not touch the file.

One subject: `apps/desktop/src/daemon/daemon.ts` still holds the daemon's root alone, which builds each subject and waits for each at the close. The 19 lines this work adds over the merge base (942 against 923) build and hand the diffs and the turns and wait for their reads and snapshots, and the fix pass did not touch the file.

One subject: `apps/desktop/src/renderer/index.html` still holds the window's page alone, its markup and its style with no logic. The 50 lines this work adds over the merge base (1562 against 1512) are the Changes tab's style, its place and the strip of places. The fix pass changed two lines in place, a property of `#tab-strip` and its comment, and added none.

The suite's label is honest: `gaps.md` names the whole suite, the typecheck and the documents' leg at the inspection's head as the orchestrator's broad gate, and no record of the range calls the suite passed. The close names its runs at `1615856f` as runs of the files that read the change, of the built-app files, and of the screenshot run, and none as the broad gate. When finding 1 is closed, the next steps are the orchestrator's runs on the real path, then its broad run, in the order `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* gives them, and then the inspector's spawn.

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a real Claude Code pane waits at its prompt for the start snapshot, and whether its last turn then holds a committed and an uncommitted file | `agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/questions.md` Q1 | The owner |
| Whether each prompt's wait for the start snapshot is acceptable | `agentory/threads/1796454509-a-work-item-has-no-diff-view/frame/questions.md` Q2 | The owner |
| The built-app files other than `apps/desktop/test/pane-tabs.test.ts` and `apps/desktop/test/inspection-sheet-view.test.ts`, and the screenshot run, at the target | `agentory/config.json` `Check inputs`, `test:app` and `screenshots` | The orchestrator |
| The typecheck and the whole suite at the target, and the case of `apps/desktop/test/daemon-resume.test.ts` that round 2 saw fail once beside another file | `agentory/threads/1796454509-a-work-item-has-no-diff-view/gaps.md:7`, `apps/desktop/test/daemon-resume.test.ts:302-325` | The orchestrator |
| Which of the window's two scrolls of the strip undid the case's scroll in finding 1's failed runs | `apps/desktop/src/renderer/work-item-view.ts:204-210`, `apps/desktop/src/renderer/work-item-view.ts:315-317` | The fix pass of finding 1 |
| The Changes tab's words for a commit git cannot read and against a daemon of an earlier build, in the built app (acceptance row 13) | `agentory/threads/1796454509-a-work-item-has-no-diff-view/gaps.md:10` | The orchestrator, as the row names |
| The memory of the Changes tab at a person's start of the app | `agentory/threads/1796454509-a-work-item-has-no-diff-view/gaps.md:11` | A person, or the orchestrator who names one, as the row says |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` in the worktree, with `origin/release/v0.5.0` at `0f038009` | Exited 0 and named `apps/desktop/src/daemon/daemon-panes.ts` (849 lines, 819 at the merge base), `apps/desktop/src/daemon/daemon.ts` (942, 923) and `apps/desktop/src/renderer/index.html` (1562, 1512) |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/pane-tabs.test.ts test/inspection-sheet-view.test.ts` in `apps/desktop` of a `git clone --no-local` at `f63ed008`, its `node_modules` linked to the worktree's, at a 1-minute load of 3.88 | 2 files, 12 cases passed and 1 failed, at `inspection-sheet-view.test.ts:390`, "expected true to be false"; exit 1 |
| `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/inspection-sheet-view.test.ts` in the same place, twice, at a 1-minute load of 3.71 | 5 cases passed each time, exit 0 both |
| The same command on the file with a probe edited in after line 387 through the Edit tool, which wrote the strip's scroll before and after two frames, run once and then restored with the Edit tool (`git status` of the clone clean after it) | 4 passed and 1 failed, at `inspection-sheet-view.test.ts:377`, "expected true to be false", in the case's first 10 ms; the probe's lines were not reached |
| The same command on the file with a second probe edited in before line 376, which recorded each `scrollIntoView` call and the strip's sizes and read the scroll after two frames, run once and then restored with the Edit tool (`git status` of the clone clean after it) | 5 passed, exit 0; the strip 216 px wide, its scroll at the end 29 px, no `scrollIntoView` call after the case's scroll, and the scroll still 29 after two frames |
