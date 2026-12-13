# Phase 2: 1797112109-a-panes-tab-stands-out-of-sight-past-the-strip-of-a-work-items-tabs

## What this phase found

### The frame held

`frame/design.md` *Scope* items 7 and 8, as the correction rows of `frame/plan.md` *Judgments of the run* leave them, held against the tree at `c20637328`: the 17 lines of the search stood where the frame lists them, and the strip, `#tabs-more` and `#pane-buttons` stood as H1 and the head's markup of `trail/phases/phase-1.md` give them. No frame statement is contradicted.

### The search, and what the removal left

From the repository's top, `git grep --no-color --no-line-number -P '#(place-)?tabs[^"]*"\)\.scrollIntoView' -- apps/desktop ':!agentory/threads/1797112109-a-panes-tab-stands-out-of-sight-past-the-strip-of-a-work-items-tabs'` printed 17 lines at `c20637328`, the lines `frame/design.md` *Search for the scrolls before a press* lists, and no line at `80a2bcb04`. It can fail, since it printed the 17 lines before the edit. The edit removed lines and no assertion: `git diff --stat c20637328 3211c7159 -- apps/desktop/test` shows deletions alone in the six case files, except the two comment sentences of `pane-tabs.test.ts` and `files-view.test.ts` that gave the scroll as their reason, which are rewritten or cut.

- **`openTabMenu` of `pane-tabs.test.ts`** presses the tab at a place of the panes' part with no scroll. Its cases open the menu at places 1 to 3 of at most three tabs, which stand whole in the part at the app's size, and the file passed slowed (below).
- **`screenshots-views.ts`'s view `tabs`** no longer scrolls to the last tab. The four panes' tabs stand whole in the part at the app's size, and the wait that follows keeps reading each marked tab's box against the strip's, with the 1 px of slack it had. The comment of the 389 px strip of 2026-12-02 is replaced by one that says why no scroll is needed (#1207).
- **`screenshots-edit.ts`'s scroll of the sidebar's line** (`#repositories button[data-work-item=…]`) stays: it scrolls a work item's line, which is no tab, and the search does not match it.

### Choice taken from a `left to the build` row

**The view of "More tabs" open stands in `screenshots-views.ts`, with no file of its own.** The row is `frame/plan.md` *Alternatives considered*, "The view of "More tabs" open…". The file held 959 lines at `c20637328` and holds 978, under the limit of 1,000 and past the guide of 800 (`node scripts/file-sizes-notice.mjs --grew origin/release/v0.7.0` names it, and `apps/desktop/src/renderer/index.html`). It holds one subject, the views' ways to the front and back, and the view adds one entry to `show` and one to `leave`. Since no module is new, `agentory/config.json`'s `screenshots` entry of `Check inputs` is unchanged; `apps/desktop/test/screenshots-views.ts` stands in it already. Who reads it: the proofer, for the file's size.

### The view `tabs-more`

It stands after `rename` in `VIEWS` of `apps/desktop/test/screenshots.ts`, so each theme and appearance takes one shot more, which `apps/desktop/test/screenshot-command.test.ts` counts (the 408 shots of three themes, 68 views in each of six pairs). The view opens the work item at review, which the scene gives four panes' tabs, presses "+ Shell" in the head until "More tabs" is drawn, which is the seventh tab at the app's size, scrolls the part to its start and presses "More tabs". Its shot shows "Shell 1" to "Shell 6" with the sixth cut at the edge, and the menu with "Shell 7" alone. Its `leave` closes the menu and closes the extra shells through the daemon, as a second client of it, so the view `tabs` of the next appearance finds four tabs. The part's scroll is set with `scrollLeft`, as a person's scroll, and the search does not match it.

### The runs

At `3211c7159`, in `apps/desktop`:

- `pnpm run typecheck` exited 0.
- `node apps/desktop/scripts/tests-reading.mjs` over the 10 paths `git diff --name-only HEAD~1 HEAD` printed listed 10 test files. `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs` over the 9 of them that are no screenshot run ended with 1 failed and 96 passed: `test/screenshot-command.test.ts`, which counted 402 shots and 134 names for the two appearances of Night watch where the view `tabs-more` made 408 and 136. The counts and the two names in that file were updated, and `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/screenshot-command.test.ts` printed `Tests  8 passed (8)`. The case that failed is the proof that the view is counted.
- `OWLERY_BACKGROUND=1 OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/approval-line.test.ts test/diff-view.test.ts test/file-edit.test.ts test/files-view.test.ts test/inspection-sheet-view.test.ts test/pane-tabs.test.ts` exited 0 with `Test Files  6 passed (6)` and `Tests  65 passed (65)`. The command named the six built-app files the phase changes in one run, where the cell names one run for each.
- The failure phase 1 met, `files-view.test.ts`'s "opens a file of the Changes tab at the line where the person's selection starts…", did not fail in the run of the 9 files, in the slowed run, or in the screenshot runs.

### The screenshot runs

Each run was `OWLERY_SCREENSHOT_DIR=<a folder of the run's own> OWLERY_SCREENSHOT_THEMES=<theme> OWLERY_TEST_ALONE=1 OWLERY_BACKGROUND=1 pnpm --filter @owlery/desktop run screenshots`, at `3211c7159`, and `test/screenshots.test.ts` read `Tests  1 passed (1)` at the end of each. Issue #1209's wait of the adoptions views did not fail in any of the three, so no run was taken again.

| Theme asked | End | Files written |
|---|---|---|
| `night-watch` | passed, exit 0 | 136 |
| `register` | passed, 271.6 s | 272, those of `night-watch` and `register`, since a first run's theme is always among those asked |
| `desk` | passed, 274.2 s | 272, those of `night-watch` and `desk` |

The shots committed under `screenshots/` of the work item's directory, from those runs: `view`, `tabs` and `tabs-more` in Night watch's dark and light appearances, and `tabs-more` in the dark and the light appearance of `register` and `desk`, 10 files. I read `night-watch-light-tabs-more.png`, `desk-dark-tabs-more.png`, `night-watch-dark-tabs.png` and `register-light-view.png`: the head holds the buttons on the title's line, the strip holds the places' tabs and then the panes' tabs, "More tabs" stands at the strip's end, and its menu lists the tab cut at the edge. A shot of `finished`, `lapsed` and the other views of a work item was taken and is not committed; their head and strip are those of `view`. Who reads them against `docs/design.md`: the proofer, from the files.

### Seen red and mutation claims

The search is shown able to fail by its own run: 17 lines before the edit, none after. The cases' own claim, that they press as a person does, has no case to show red: a case that scrolls nothing passes against code that scrolls nothing, and the first run of phase 1's cases (R1 to R3, R6) hold that no tab stands out of reach. The view `tabs-more` adds no unit of the app; it is a view of the run, shown able to fail by the run's own waits (`!document.getElementById("tabs-more").hidden` and the menu's label), and `agentic mutate` was not run over it.
