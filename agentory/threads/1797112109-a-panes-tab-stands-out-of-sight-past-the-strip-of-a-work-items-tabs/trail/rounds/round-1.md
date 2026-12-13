# Review round 1: 1797112109-a-panes-tab-stands-out-of-sight-past-the-strip-of-a-work-items-tabs

```iadd
target: d771f35e72a01958dfecbcd709f6031a5973b940 against origin/release/v0.7.0
```

This is the first round, so no fact was carried from an earlier one. The build's mutation claims in `trail/phases/phase-1.md` were read as claims. One of them, the survivor at the heading's least width, was run again (finding 3). The others were not run again.

## Findings

### 1. A view entered again while it stands on screen leaves the pane's tab in front out of sight

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/tab-strip.ts:46-62`, `apps/desktop/src/renderer/work-item-view.ts:236-246`, `apps/desktop/test/pane-tabs.test.ts:343-383`
evidence: read `apps/desktop/src/renderer/tab-strip.ts:46-62`, `apps/desktop/src/renderer/work-item-view.ts:236-246`, `apps/desktop/src/renderer/renderer.ts:150-154`, `apps/desktop/src/renderer/renderer.ts:324-328`, `apps/desktop/src/renderer/renderer.ts:384-389`, `apps/desktop/test/pane-tabs.test.ts:354-358`
```

Why it matters: row R9 of `frame/design.md` promises that "the pane's tab in front of a view entered" is scrolled whole into the part's sight. The diff removes the reset `enterView` made before each entry (`delete tabs.parentElement.dataset.front`). `showStrip` now returns at once where `drawnFront === inFront` (`tab-strip.ts:59`).

A view is entered while it already stands on screen through `openView` (`renderer.ts:150-154`). A click on the notification of a pane does it (`renderer.ts:327`), and so does a click on a work item's park, chain, lapse or pull request notification (`renderer.ts:388`). The window raises those notifications for the work item on screen whenever the window does not have focus (`looking` is undefined at `renderer.ts:384`). `enterView` sets no pane in front. `showView` then takes the most recent pane, which is the same pane as before, so `showStrip` meets the same id and scrolls nothing. The view stays shown, so the strip keeps its width and the `ResizeObserver` does not fire. Here is the path. A person scrolls the panes' part until the tab of the pane in front stands out of sight. They switch to another app, and a notification of that pane arrives. They click it. The pane comes forward with its tab still out of sight.

Claimed, `trail/phases/phase-1.md` *Decisions of the build that the next phase needs*: "no path of the page reaches it as a separate case". It goes on: "A view entered from another view has another pane in front", and "A view entered from another screen had its strip hidden". Found: `renderer.ts:327` and `renderer.ts:388` reach a third path, a view entered while it stands on screen, and that path takes neither of those two ways. The same two-way claim stands in `showStrip`'s docstring (`tab-strip.ts:52-55`). The R9 case enters the view from the inbox alone (`pane-tabs.test.ts:354-358`), which is the observer's path.

The fix puts back a reset that each entry calls, inside the strip's module, and corrects the docstring. A case of R9 then reaches the entry while the view is on screen. It calls the handler of a notification the page kept, as `apps/desktop/test/notification-click.test.ts` does through `window.__notifications`, with the part scrolled so the tab in front stands out of sight. The fix also owes the same sentence in `trail/phases/phase-1.md`.

```ts
// apps/desktop/src/renderer/tab-strip.ts
/** Forgets the tab in front at the strip's last drawing, so the next drawing scrolls the pane's tab in front into sight: a view entered, from another view, from another screen or while it stands on screen. */
export function forgetFront(): void {
  drawnFront = undefined;
}

// apps/desktop/src/renderer/work-item-view.ts, in enterView, after setFront(undefined)
  // The pane's tab in front of a view entered is scrolled into the panes' part at its first drawing (./tab-strip, `showStrip`), also where the view stood on screen with the same pane in front.
  forgetFront();
```

### 2. The window's least width follows the display it opened on and no later display

```iadd
severity: should
kind: frame gap
location: `apps/desktop/src/main/main.ts:184-185`, `apps/desktop/src/main/window-size.ts:19-28`
evidence: executed `grep -rn "display-metrics-changed\|display-removed\|setMinimumSize\|getDisplayMatching\|enableLargerThanScreen" apps/desktop/src/main`; read `apps/desktop/src/main/main.ts:164-165`, `apps/desktop/src/main/main.ts:184-185`, `apps/desktop/src/main/window-size.ts:19-28`
```

Why it matters: `createWindow` reads the work area of the display the window opens on once, and sets the minimum from it (`main.ts:185`). The search printed no listener of a display change in `apps/desktop/src/main`. On macOS a close hides the window, so one window lives for the app's whole run. Three acts change the screen under it after it opens: a move to a narrower display, the removal of a wide external display, or a laptop set to its largest text, 1,024 points wide. After any of them the minimum stays at 1,230 points. The person likely gets a window wider than their screen that will not narrow to fit it. Row R7 rules that out with "the window stays inside the screen", and so do the comment at `main.ts:164` and the docstring at `window-size.ts:22`: "a person's window stays inside their screen". The reverse holds too. A window opened on a narrow display keeps that display's minimum on a wide one, below the width at which the strip holds the places' tabs. This work leaves the view below that width to #1216. How macOS draws a window whose minimum passes its screen was not run.

The frame does not decide this. The `chosen` row "The least width lowered to the work area of the display the window opens on" of `frame/plan.md` names only the display at the opening. Row R7 and `frame/questions.md` Q3 speak only of a window that "opens on" such a display. No `left to the build` row leaves the matter to the build, and no correction row answers it. The build took the reading at the opening. The reader that breaks is the person whose screen changes while the app runs.

```text
The choice the frame leaves open: whether the window's least width is read
again when the display under it changes (a display added or removed, its
work area changed, or the window moved to another display), and what the
window does where its width already passes the new work area. The build
reads the least width at the opening alone. The comments at main.ts:164 and
main.ts:184 and the docstring of `leastWidth` (window-size.ts:19-25) state
the opening's reading as what keeps a person's window inside their screen,
and the fix owes each of them. Row R7's run
on a narrow display (frame/questions.md Q3) would read the case of a
display changed under an open window too.
```

### 3. No case holds the heading's least width, which keeps the title in sight before the head's buttons move

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/src/renderer/index.html:431`, `apps/desktop/test/pane-tabs.test.ts:604-641`
evidence: executed `agentic mutate src/renderer/index.html --replace 'gap: var(--space-1); min-width: 160px; }' 'gap: var(--space-1); min-width: 0; }' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-tabs.test.ts --bail=1" --timeout 500` in `apps/desktop`, which printed SURVIVED with `Tests  15 passed (15)`
```

Why it matters: *Scope* item 5 of `frame/design.md` says that where the head has no room for the buttons beside the title, the buttons stand on a line of their own. Its `## Rule changes` row "A work item's view's head" adds: "The title is cut with an ellipsis before the buttons move." `#view-heading`'s `min-width: 160px` (`index.html:431`) is what moves the buttons before the title is gone. With the mutant `min-width: 0`, take a window 1,300 wide. The head's line is 520 px inside its padding. The buttons, 440 px with the 12 px gap, stay on the title's line, and the title is squeezed to about 68 px. Nearer the least width it is squeezed to a few pixels. Every case of `pane-tabs.test.ts` passed against that mutant. Row R6's case reads `ownLine` only at 1,230 (`pane-tabs.test.ts:634`). There the buttons need the whole line whatever the heading's least width is. `gaps.md` *Not done* names the same gap. Naming it there leaves the promise held by no case.

The fix adds a width between the least width and the app's to row R6's case. The phase 1 probe recorded the buttons on their own line at 1,300 (`trail/phases/phase-1.md`). It also takes the paragraph of `gaps.md` *Not done* on the 160 px out, since a case will hold it.

```ts
// apps/desktop/test/pane-tabs.test.ts, in the least width's case, inside its try and before the finally
      // Between the least width and the app's size the title keeps its least width, and the head's buttons take a line of their own.
      await app.evaluateMain(`electron.BrowserWindow.getAllWindows()[0].setSize(1300, 900)`);
      await app.until("innerWidth === 1300", "the window 1300 wide");
      await app.evaluate(FRAMES_PAST);
      found.push(await app.evaluate<unknown>(`(() => { const heading = document.getElementById("view-heading").getBoundingClientRect(); return { headingWhole: heading.width >= 160, between: document.getElementById("view-actions").getBoundingClientRect().top >= heading.bottom }; })()`));
// and its expectation gains, after { cut: [], ownLine: true }:
//   { headingWhole: true, between: true }
```

## Confirmations

What matched: the change does what the issue asks for every tab at the app's size and at its smallest width, and a place coming in front hides no pane's tab. Read: the places' tabs stand in `#place-tabs` outside the element that scrolls (`index.html:437-440`), and "More tabs" is drawn by `fit` (`tab-strip.ts:32-39`). Executed: the cases of rows R1, R2, R3, R4, R5, R6 and R8 passed in the run of `pane-tabs.test.ts` under the break below. That break touches no call those cases depend on.

What matched: no built-app case or screenshot view scrolls a tab into sight before a press, which is the issue's third *Done when* item. Executed from the repository's top: `git grep --no-color --no-line-number -P '#(place-)?tabs[^"]*"\)\.scrollIntoView' -- apps/desktop ':!agentory/threads/1797112109-a-panes-tab-stands-out-of-sight-past-the-strip-of-a-work-items-tabs'` printed no line, with exit 1. `git grep -n "scrollIntoView\|scrollLeft\|tab-strip" HEAD -- apps/desktop/test` names no other scroll of a tab, outside `pane-tabs.test.ts`'s cases of the part's own scroll.

What matched: moving the pane bar's buttons into the head changes no press and no keyboard target, so what worked before still works. Read: `#side-by-side` and `#pane-buttons` keep their ids. Their listeners are unchanged, with `start` on a press, the accounts' menu on a secondary press that returns the keyboard to the button, and "Side by side" giving the keyboard back to the pane in front (`work-item-view.ts:97-140`, `work-item-view.ts:298-307`). Only the order Tab walks changes: the head's buttons now come before the strip's tabs. Executed: the conversations' case, which presses the head's icon button, passed in the run below.

What matched: the tests protect the change at the seams the diff touches. The diff moves the strip's scroll out of `work-item-view.ts` into `tab-strip.ts`. Its wiring call `showStrip` was broken in the worktree and restored: `pane-tabs.test.ts`'s R9 case failed at `pane-tabs.test.ts:349`, "the window never showed the tab of the pane that came in front inside the part". The other wiring call, `initStrip` (`work-item-view.ts:308`), is the only place that gives `#tabs-more` its press listener (`tab-strip.ts:97`), which the cases of rows R3, R4 and R8 press. That was read and not broken. The diff removes a case of `inspection-sheet-view.test.ts`, and its facts stand in R2's, R1's and R6's cases, as `## Removes` says (read). The reset the diff removes from `enterView` is held by no case, which is finding 1.

What matched: no message of the daemon changes (row R12). Executed: `git diff --stat origin/release/v0.7.0...HEAD -- apps/desktop/src/daemon apps/desktop/src/shared` printed nothing.

What matched: the logic of `view/tab-strip.ts` and `window-size.ts` passes its cases. Executed in `apps/desktop`: `node scripts/test-in-electron.mjs test/view-tab-strip.test.ts test/window-size.test.ts` gave `Tests  6 passed (6)`.

One subject: `apps/desktop/test/screenshots-views.ts` still holds the one subject its opening comment names, how the screenshot run brings each view to the front and closes what it opened, and the 19 lines it grew are the view `tabs-more`'s entry in `show` and its entry in `leave`.

One subject: `apps/desktop/src/renderer/index.html` is the window's page, its markup and style with no logic, as its entry in `EXCEPTIONS` of `scripts/file-sizes.mjs` says, and the 10 lines it grew are the markup and style of the view's head and the strip.

The case candidates of `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.7.0`, each judged:

- `paired bodies 62 tokens` with `apps/desktop/test/view-tab-strip.test.ts:41` among `appearance.test.ts:25`, `view-stage.test.ts:8` and `view-summary.test.ts:422`: the case stands. Its body has the same shape as theirs, a run of `expect(f(literal)).toBe(literal)`, but it calls `overflows`, which none of them calls, so no two of them hold one fact.
- `unreached export apps/desktop/test/screenshots.ts:12 VIEWS`: no finding. The export stood unimported at the merge base. Its own file reads it through `View` and `shots` (`screenshots.ts:13`, `screenshots.ts:44`). The change adds one view to its list and no import.

## Nits

| What differs | Location |
|---|---|
| The changelog ends with the line `check: tests/skills/test_fold_check.py`, which names a test of the plugin's that does not stand in this repository and that no other changelog of the release carries. `agentic pr-body` copies the changelog into the pull request's body. | `agentory/threads/1797112109-a-panes-tab-stands-out-of-sight-past-the-strip-of-a-work-items-tabs/changelog.md:13` |

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the repository-wide lint and the typecheck over the tree, which the round labels `unverified` | the broad gate | the orchestrator, by its broad run |
| Row R7: the window on a display whose work area is narrower than the least width, and how macOS draws a window whose minimum passes a screen that changed under it (finding 2) | `apps/desktop/src/main/main.ts:185` | a person on such a display, through the orchestrator, as `frame/questions.md` Q3 names |
| A person's trackpad swipe and mouse wheel as macOS delivers them, including Shift with a wheel. The cases send their events through the page's debugging protocol, which skips the system's conversion (`frame/design.md` P4). | `apps/desktop/src/renderer/tab-strip.ts:98-108` | a person with a mouse and a trackpad, through the orchestrator |
| The least width on machines other than the build's, the hosted runner among them (limit L1) | `apps/desktop/test/pane-tabs.test.ts:604` | the orchestrator, from `check`'s run of the pull request |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/view-tab-strip.test.ts test/window-size.test.ts`, in `apps/desktop` | exit 0, `Tests  6 passed (6)` |
| The call `showStrip(placeInFront ?? String(target))` in `showView` replaced by `void showStrip;` through the `Edit` tool, then `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-tabs.test.ts` in `apps/desktop`, then the line restored and `git status --porcelain` empty | exit 1, `Tests  1 failed \| 14 passed (15)`: the R9 case failed at `pane-tabs.test.ts:349` |
| `agentic mutate src/renderer/index.html --replace 'gap: var(--space-1); min-width: 160px; }' 'gap: var(--space-1); min-width: 0; }' --tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pane-tabs.test.ts --bail=1" --timeout 500`, in `apps/desktop` | SURVIVED, `Tests  15 passed (15)`, and `git status --porcelain` empty after it |
| `git grep --no-color --no-line-number -P '#(place-)?tabs[^"]*"\)\.scrollIntoView' -- apps/desktop ':!agentory/threads/1797112109-a-panes-tab-stands-out-of-sight-past-the-strip-of-a-work-items-tabs'`, from the repository's top | no line, exit 1 |
