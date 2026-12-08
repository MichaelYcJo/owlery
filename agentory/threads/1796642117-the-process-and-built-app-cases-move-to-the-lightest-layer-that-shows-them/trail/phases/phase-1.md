# Phase 1: 1796642117-the-process-and-built-app-cases-move-to-the-lightest-layer-that-shows-them

## What this phase found

The build is commits `1de7a16c` and `9bc6fbc0`, on the base `84f3a743`. This record and the plan's Status cell follow them in a commit of their own.

**The frame held at the base, and the build stands on it.** Read against `docs/testing.md` *The layers* and `apps/desktop/test/process-guard.ts`, the plan's approach holds at `84f3a743`. `frame/design.md` G1 and G7 read the units the moved cases call as the merges left them, and every moved case passes against them at the build's commits (executed, below). The frame left four choices to the build in `frame/plan.md` *Alternatives considered*, and the paragraphs below take each one: the layer of a moved case, the runs of `tests-reading.test.ts`, the sort a body overturns, and a helper or import no case reads.

**G10 is answered: `launcherWords` runs inside a `logic` worker, well within the budget.** `apps/desktop/test/launcher-words.test.ts` calls `apps/desktop/scripts/test-in-electron.mjs#launcherWords`, which loads `vitest/node` for words without `--all`. The file took 75 ms alone and 91 ms in a run of the six `logic` files together, against the layer's 5 s (executed, H2 below). So the calls stand in `logic`, as `frame/plan.md` *Alternatives considered* allowed and as *Scope* item 3 names.

**`tests-reading.test.ts` starts its command four times, where G5's figure counted three.** This is the choice `frame/plan.md` *Alternatives considered* leaves to the build, on how many runs the file makes and which paths each holds. The runs are:

- one shared run of `heavy-runs.ts`, `docs/design.md`, `scripts/gate.mjs`, `pr-check/lib/small_change.py`, `.github/workflows/check.yml` and `test/fixtures/claude-stream.jsonl`;
- the run of `press.ts` with `no/such/path`;
- the run of `no/such/path` alone;
- the run of `test/slowed-process.ts`.

Each path's own readers are now calls of `readersReached` in one `--eval` process that the file makes once, for twenty paths. The grounds are acceptance row 2. In one run of several paths, another path's reader answers for a given path. Per-path runs saved under the scratch folder showed it: `apps/desktop/test/themes.test.ts` is listed for `docs/design.md`, for `index.html` and for `press.ts`, because the last two reach it through `PATH_READERS` `apps/desktop/src/renderer`. So a reader taken out of `scripts/suite-reads.mjs` for `docs/design.md` would still be listed by the shared run, and only a call for that path alone fails. The run of `press.ts` keeps its own start for the same reason, and its fact is also the error stream and the exit code of a run that names a missing path. The time this costs against G5 is in H2: 17.9 s after, where G5 expected 37 s from G2's loaded run, and a ratio of 0.49 against the 0.37 expected.

**Six rows of G8 are overturned by their bodies, which `frame/plan.md` *Alternatives considered* leaves to the build.** H1 below gives each row.

- "reads the versions a typed run is recorded with" is `process`, not `logic`. `apps/desktop/test/korean-pane.ts#versions` runs `sw_vers` through `execFileSync`, which the `logic` guard refuses. It stands in `apps/desktop/test/korean-receiver.test.ts`.
- "reads a typed line once its Enter arrived" is `function now` in `logic`, not `running system` in `process`. Its body writes a file and reads it through `Received.typed`. Its folder was made with `temporaryRepository`, which starts `git`. It is now made with `mkdtempSync`, and the case asserts the values it asserted. It stands in `apps/desktop/test/korean-pane.test.ts`.
- "ends processes at once" is the case of `apps/desktop/test/built-app.ts#endNow`. G8 names its layer, `process`, and no file. It stands in `apps/desktop/test/built-app.test.ts`, the `process` file of that helper.
- The first two groups of `running-case.test.ts` open no window, though G8 sorts all four cases `running system` in `app` by the file's groups. The first group reads the mark that `apps/desktop/test/running-case.ts`, a setup file of every project, sets in the file's own run, and starts nothing. It stands in `apps/desktop/test/running-case-mark.test.ts`, of the layer `logic`. The second runs a vitest of its own over fixture files of the layers `pty` and `logic`, which open no pane and no pty and need no `dist/`. It stands in `apps/desktop/test/running-case-projects.test.ts`, of the layer `process`, as `waits.test.ts` already runs such a fixture. The third group's fixture starts the built app and stays. Work item `1796557628` moved the whole file to `app` for that third group alone (its `trail/phases/phase-10.md`), so the split keeps its reason. The moved groups' text is the base's, but one comment that named "the group below" (executed: `diff` of the groups at `84f3a743` against the three files at `9bc6fbc0`). The phase found this after its first commit, and `9bc6fbc0` holds it.

**The frame fixed two new files' names, and the build chose the rest.** *Scope* item 4 names `keep-awake-wants.test.ts` and `keep-awake-hold.test.ts`, and item 3 names `launcher-words.test.ts`. For the other groups it says only "files of the layer G8 gives each case". The build took these names, each for the unit its cases call:

- `launch-measurement.test.ts` (`logic`) for `launch.ts`'s functions;
- `memory-measurement.test.ts` (`logic`) for `memory.ts`'s functions;
- `memory-printer.test.ts` (`process`) for the pane's printer;
- `korean-pane.test.ts` (`logic`) and `korean-receiver.test.ts` (`process`) for `korean-pane.ts`;
- `slowed-page-setting.test.ts` (`logic`) for `slowed-page.ts`'s setting.

The helper `apps/desktop/test/keep-awake-holds.ts` holds the `ps` read and the ends that `keep-awake-hold.test.ts` and `keep-awake.test.ts` share. The proofer reads these names; no other party stands on them.

**No helper or import is left that no case reads.** Each file the cases left lost the imports they took. `npx tsc --noEmit -p . --noUnusedLocals` in `apps/desktop` names no unused name in a file of the range (executed); the repository's typecheck does not set that option and it has no lint script, so this run is the check. That contradicts `frame/plan.md` *Alternatives considered*, the row on a helper or an import, which says "the lint refuses an unused name": at HEAD no lint runs, and nothing refuses one but a run such as this.

**The scripts' case moved whole under a new title.** In `launcher-words.test.ts` it stands in the group "the launcher's words", so its title reads "run every file of its layers" where it read "runs". It asserts, for each script that starts the launcher, the words it asserted vitest is given, now read from `launcherWords` in place of a start of the launcher with a stand-in for Electron.

**`scripts/suite-reads.mjs` moves the readers of `apps/desktop/package.json` with their cases.** The readers were `korean-input.test.ts` and `launcher-list.test.ts`. They are now `korean-receiver.test.ts`, whose `versions` reads the file, and `launcher-words.test.ts`, whose scripts' case reads it. This is the one change outside `apps/desktop/test`, and *Scope*, Out allows it.

**One comment that names a changed file stays as it was.** `apps/desktop/scripts/test-in-electron.mjs` names `test/launcher-list.test.ts` for the refusal of an empty list of files. The refused arm still stands there, so the comment stays true, and *Scope*, Out keeps the scripts unchanged.

**Two gaps of the frame: `check:` lines that name a file whose cases partly moved.** `docs/roadmap.md` *The Korean input regression test runs two ways* and its `.ko.md` edition name `apps/desktop/test/korean-input.test.ts` alone. The rule says the typed run records the events and the case replays them. The cases of that recording's form (`stepsOf`, `fixtureAfter`, `formatFixture` and the others) now stand in `apps/desktop/test/korean-pane.test.ts`. `frame/design.md` `## Rule changes` adds that file to no line. G9 says no named file is removed, which holds, so the line still names a file that pins the rule. Whether `korean-pane.test.ts` joins the line is the frame's to decide. The second is a rule that stands in no document yet: work item `1796557628`'s `frame/design.md` `## Rule changes` adds to `docs/testing.md` *Waits* and its `.ko.md` edition a rule on the mark of the case that runs, with `check: apps/desktop/test/running-case.test.ts`. The mark's cases now stand in `running-case-mark.test.ts` and `running-case-projects.test.ts`, and `running-case.test.ts` keeps the case of a call of `BuiltApp`, which the same rule states. The settle of release 0.5.0 writes that rule, and whether its line names the two new files is for the orchestrator to carry to it. Two more lines of that kind stand in other work items' `## Rule changes`, each still naming a file that holds an arm of its rule: work item `1796557628`'s line `check: apps/desktop/test/launcher-list.test.ts apps/desktop/test/tests-reading.test.ts`, for the launcher's empty list, whose other lists of words now stand in `launcher-words.test.ts`; and work item `1796625299`'s lines that name `slowed-page.test.ts`, whose case of the setting the environment asks for now stands in `slowed-page-setting.test.ts`. The build changed no document.

**The worktree had no installed packages.** The first run of the listing failed with `ERR_MODULE_NOT_FOUND` for `typescript`. `pnpm install --frozen-lockfile` ran once in the worktree and exited 0, outside the runner, before any timed run.

**Each moved case was shown able to fail (executed, `agentic mutate`, at `1de7a16c`).**

- In `scripts/suite-reads.mjs`, three mutants each took one declared reader out: `themes.test.ts` from `docs/design.md`, `repository-gate.test.ts` from `scripts/gate.mjs`, and `apps/desktop/test/record-texts.ts` from the place `pr-check` of `PATH_READERS`, which answers for `pr-check/lib/small_change.py`. The group "the test files that read given paths" of `tests-reading.test.ts` read each one red. The verdict line was "3 mutants, 3 red, 0 SURVIVED". The first, made by hand and run alone, failed at `test/tests-reading.test.ts:111` with "expected [ …(159) ] to include 'apps/desktop/test/themes.test.ts'". The file was then restored by Edit, and `git status --short` printed nothing.
- In `apps/desktop/scripts/test-in-electron.mjs`, two mutants broke `launcherWords`: the refusal returned the words in place of null, and the removal of `--all` returned the words unchanged. `launcher-words.test.ts` read both red. The verdict line was "2 mutants, 2 red, 0 SURVIVED".

**The phase boundary's runs (executed, at `1de7a16c` but where named).**

- The six `logic` files together passed: 64 tests in 1.77 s.
- The six `process` files the phase changed or added passed together: 22 tests. These were `launcher-list`, `tests-reading`, `korean-receiver`, `memory-printer`, `keep-awake-hold` and `built-app`.
- The five built-app files of `1de7a16c` passed, each run alone with `OWLERY_BACKGROUND=1`, and so did the three `running-case` files of `9bc6fbc0`, each run alone.
- The ten files that read the declarations of `scripts/suite-reads.mjs` passed together, 107 tests: `reach-guard`, `citations`, `file-sizes`, `file-sizes-notice`, `layers`, `repository-gate`, `gate-course`, `records-place-config`, `records-place-workflow` and `role-bundle-taken`.
- `records-dialog.test.ts` passed, 3 tests. It is a built-app file of #1020's that the listing names for `apps/desktop/package.json`.
- `pnpm run typecheck` in `apps/desktop` exited 0 at `1de7a16c` and again with the tree of `9bc6fbc0`.
- `node scripts/file-sizes-notice.mjs --grew 84f3a743` printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with 84f3a743." It ran at `1de7a16c`; `9bc6fbc0` shrinks one file and adds two of 31 and 91 lines. The largest changed file is `tests-reading.test.ts` at 327 lines.
- `git diff --stat 84f3a743 -- apps/desktop/src` printed nothing (acceptance row 8).
- Each file of the layers `process` and `app` in which the phase added or changed a case ran slowed once, alone, with `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>`, as `apps/desktop/test/slowed-process.ts` and `slowed-page.ts` ask of a phase, at `404446c4`, whose test files are those of `9bc6fbc0`. Each exited 0: `built-app` 2 tests, `keep-awake-hold` 4, `korean-receiver` 2, `memory-printer` 1, `running-case-projects` 1, `launcher-list` 3, `tests-reading` 10 in 16.8 s, and `keep-awake` 1. The 1-minute load read 24.5 before the first and 14.9 before the last. The other changed built-app files lost cases and changed none.

`node apps/desktop/scripts/tests-reading.mjs` over the 22 paths `1de7a16c` changed listed all 341 test files. Every test file reaches `scripts/suite-reads.mjs` through `apps/desktop/test/own-repository.ts`. `9bc6fbc0` changes `running-case.ts`, a setup file of every project, which reaches every file too. The phase ran the 31 files above, and no whole run. The whole run is the broad gate's, and `gaps.md` holds the row.

**Acceptance rows read (read).**

- Row 5: `korean:typed`, `measure:memory` and `measure:launch` of `apps/desktop/package.json` each name a file that stands. Each file keeps the cases its variable runs: the group under `describe.runIf(TYPED)`, the group under `describe.runIf(MEASURE)`, and the two cases of `launch.test.ts`.
- Row 9: the shared run is kept in the file's memory, in `let shared`, and so are the `--eval` process's answers, in `let reached`. Neither is written to a path.

### H1: the sorting record

Each table of a built-app file holds every case the file had at the base `84f3a743`, matched to its row of `frame/design.md` G8 by title, with the file it stands in at `9bc6fbc0`. A built-app file whose cases all stay as G8 sorts them was read at HEAD by each case's title and by what its body and its group's hooks start. A scan read seventeen cases as starting no app. Three are those of `running-case.test.ts` that the paragraph on the six overturned rows gives. The other fourteen stand in `built-app-gh`, `pane-session`, `role-bundle-app`, `role-session`, `theme-controls` and `work-item-form-choice`. Seven of them, at least one in each file, were read at their bodies, and the rest call the same helpers of their file. Each starts the app through a helper of its file, such as `started()`, `openForm()`, `shown()`, `sessionOf()` and `launched()`, or reads the `dist/` tree that only the built-app layer's setup builds, in `role-bundle-app` and `role-session` (`dist/bundle`). Their G8 rows stand. A row that departs from G7 or G8 says so in its Grounds.

`apps/desktop/test/adoptions-dialog.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| lists the source given by its file address with each workflow | running system | app | - | The dialog through the window, the daemon and a repository's shared workflows. |
| shows a newer version of the module once the source commits a | running system | app | - | The dialog through the window, the daemon and a repository's shared workflows. |
| lists the repository's own files under the address another | running system | app | - | The dialog through the window, the daemon and a repository's shared workflows. |

`apps/desktop/test/approval-line.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| draws one section headed "Approval line" in the view\'s right | running system | app | - | The approval line through the window, a daemon, a second client and the records git holds, with its layout in each theme and appearance. |
| keeps the section and each place within its column, and the | running system | app | - | The approval line through the window, a daemon, a second client and the records git holds, with its layout in each theme and appearance. |
| draws, for a work item whose committed routing takes no | running system | app | - | The approval line through the window, a daemon, a second client and the records git holds, with its layout in each theme and appearance. |
| draws no approval section in the view or in the preview of a | running system | app | - | The approval line through the window, a daemon, a second client and the records git holds, with its layout in each theme and appearance. |
| lights the inspection where the inspection holds at the | running system | app | - | The approval line through the window, a daemon, a second client and the records git holds, with its layout in each theme and appearance. |
| parts the inspection in two once a commit lands after it, on | running system | app | - | The approval line through the window, a daemon, a second client and the records git holds, with its layout in each theme and appearance. |
| draws, on the row of a commit with two marks, the commit's | running system | app | - | The approval line through the window, a daemon, a second client and the records git holds, with its layout in each theme and appearance. |
| makes each place of the view that has started a button and no | running system | app | - | The approval line through the window, a daemon, a second client and the records git holds, with its layout in each theme and appearance. |
| says at the view's foot the sentence of the chain the daemon | running system | app | - | The approval line through the window, a daemon, a second client and the records git holds, with its layout in each theme and appearance. |
| holds no "Ask" section in the view, and no list above the | running system | app | - | The approval line through the window, a daemon, a second client and the records git holds, with its layout in each theme and appearance. |
| marks the proofer's place working with the note Round 1 and the | running system | app | - | The approval line through the window, a daemon, a second client and the records git holds, with its layout in each theme and appearance. |

`apps/desktop/test/archive-dialogs.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| removes the folder at Archive, keeping the untracked file and | running system | app | - | The archive through the window's dialogs, the daemon and the folder it removes. |

`apps/desktop/test/archive-earlier-daemon.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| archives with the folder kept at the menu's Archive where the | running system | app | - | The window against a stand-in for a daemon of an earlier build. |

`apps/desktop/test/built-app-gh.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| reaches the suite's stand-in, which refuses the call, says so | running system | app | - | The harness's own case: the `gh` a built-app case's daemon calls. |
| reaches the suite's stand-in through the app's own PATH where | running system | app | - | The harness's own case: the `gh` a built-app case's daemon calls. |
| reaches the case's own stand-in where the case names one, and | running system | app | - | The harness's own case: the `gh` a built-app case's daemon calls. |

`apps/desktop/test/built-app-navigation.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| reloads a page that is slow, again and again, and no call fails | running system | app | - | The harness's own case against a page that navigates. The case of the page reloaded again and again is the regression of #636, and its time is its fact. |
| fails the call that meets a navigation no case asked for, and | running system | app | - | The harness's own case against a page that navigates. The case of the page reloaded again and again is the regression of #636, and its time is its fact. |
| says in a failed wait and in a failed evaluate that the page | running system | app | - | The harness's own case against a page that navigates. The case of the page reloaded again and again is the regression of #636, and its time is its fact. |
| says nothing of a new page in a failed wait or a failed | running system | app | - | The harness's own case against a page that navigates. The case of the page reloaded again and again is the regression of #636, and its time is its fact. |

`apps/desktop/test/built-app-presses.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| clicks an element drawn after the press was asked for, once it | running system | app | - | The harness's own case: a press sent to a real page. |
| clicks an element that stood with no box, once it has one (A1) | running system | app | - | The harness's own case: a press sent to a real page. |
| clicks an element that moves for a few frames once it holds | running system | app | - | The harness's own case: a press sent to a real page. |
| clicks a disabled element once it is enabled (A1) | running system | app | - | The harness's own case: a press sent to a real page. |
| clicks an element under an aria-disabled="true" once the mark | running system | app | - | The harness's own case: a press sent to a real page. |
| clicks an element another covered, once it is uncovered (A1) | running system | app | - | The harness's own case: a press sent to a real page. |
| presses the point of its element the case names, and waits | running system | app | - | The harness's own case: a press sent to a real page. |
| keeps a press that lands on another element from every listener | running system | app | - | The harness's own case: a press sent to a real page. |
| fails a press that lands on another element at each try, naming | running system | app | - | The harness's own case: a press sent to a real page. |
| sends a press whose pointerdown lands on an element that holds | running system | app | - | The harness's own case: a press sent to a real page. |
| presses the right button and holds the modifier keys where the | running system | app | - | The harness's own case: a press sent to a real page. |
| fails a press that never can, naming the selector and each | running system | app | - | The harness's own case: a press sent to a real page. |
| sends a key and typed text only once the element named holds | running system | app | - | The harness's own case: a press sent to a real page. |
| sends a key down as keyDown where it types text, as rawKeyDown | running system | app | - | The harness's own case: a press sent to a real page. |
| refuses an Input method through cdp before anything is sent, | running system | app | - | The harness's own case: a press sent to a real page. |
| names in a failed wait where the last click's release landed, | running system | app | - | The harness's own case: a press sent to a real page. |
| waits ${String(STATE_MS / 1000)} s for a state, for a press and | running system | app | - | The harness's own case: a press sent to a real page. |
| waits ${String(STATE_MS / 1000)} s for a reloaded page to show | running system | app | - | The harness's own case: a press sent to a real page. |

`apps/desktop/test/decisions-and-questions.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| opens on the summary with the lists that changed since the look | running system | app | - | The decisions and the questions through the window and the daemon. |
| says the present of each line of the summary: the inspection | running system | app | - | The decisions and the questions through the window and the daemon. |
| keeps the decision mark whole on the issue's line while the | running system | app | - | The decisions and the questions through the window and the daemon. |
| counts a step left for the person first on its work item's | running system | app | - | The decisions and the questions through the window and the daemon. |
| shows in a work item's view, from the routing its branch | running system | app | - | The decisions and the questions through the window and the daemon. |

`apps/desktop/test/diff-view.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| holds nothing and asks nothing until its tab is in front, then | running system | app | - | The Changes tab through the window, the daemon and a worktree's git. |
| opens a commit pressed in the view's commits against its first | running system | app | - | The Changes tab through the window, the daemon and a worktree's git. |
| opens a finding's place, by pointer and by keyboard, at the | running system | app | - | The Changes tab through the window, the daemon and a worktree's git. |
| asks for the lines of the files near the screen alone among | running system | app | - | The Changes tab through the window, the daemon and a worktree's git. |
| reads its source again when the branch's head moves and at a | running system | app | - | The Changes tab through the window, the daemon and a worktree's git. |
| opens the worktree's file of a file too large to draw in the | running system | app | - | The Changes tab through the window, the daemon and a worktree's git. |
| says the daemon's refusal of a work item whose worktree is gone | running system | app | - | The Changes tab through the window, the daemon and a worktree's git. |

`apps/desktop/test/find-bar.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| finds a line past the first screen at Command+F, selects the | running system | app | - | A terminal pane in the window: keys, focus and what the pane draws. |
| goes to the next older match at Enter and back at Shift+Enter | running system | app | - | A terminal pane in the window: keys, focus and what the pane draws. |
| counts the matches the pane printed after the search at each | running system | app | - | A terminal pane in the window: keys, focus and what the pane draws. |
| counts one spelling with "Match case", searches no pattern that | running system | app | - | A terminal pane in the window: keys, focus and what the pane draws. |
| closes at Escape in its field with its marks and its selection, | running system | app | - | A terminal pane in the window: keys, focus and what the pane draws. |
| leaves with its pane and keeps nothing typed in it, opens from | running system | app | - | A terminal pane in the window: keys, focus and what the pane draws. |

`apps/desktop/test/gate-line-view.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| names the check that runs, with its command and Stop, says | running system | app | - | The gate's line through the window, the daemon and a gate that runs. |

`apps/desktop/test/hand-git-view.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| stages one hunk of two by pointer, so the changes not staged | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |
| unstages a hunk by pointer and a file by keyboard from the | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |
| says in the bar why a hunk the file no longer holds was not | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |
| gives the keyboard, after a hunk pressed by keyboard left the | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |
| draws a refusal of git's own as git printed it, a pair of | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |
| says the window's sentence where the daemon does not know the | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |
| commits what is staged with the message typed when ⌘↩ is | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |
| lapses a cleared inspection with a commit by hand, which the | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |
| keeps what was typed, the keyboard and the caret in the message | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |
| draws a hook's refusal as git printed it, a pair of backticks | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |
| says the window's sentence in the bar where the daemon does not | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |
| reads the index once the daemon has answered a stage, where the | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |

`apps/desktop/test/inspection-sheet-view.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| puts the cleared, the lapsed and the plain work item's lines | running system | app | - | The inspection sheet through the window, the daemon and the records git holds. |
| opens a cleared work item to its back, with the inspection's | running system | app | - | The inspection sheet through the window, the daemon and the records git holds. |
| draws under each stage line a second row of what it read, its | running system | app | - | The inspection sheet through the window, the daemon and the records git holds. |
| opens the view of a work item whose sidebar line is pressed, | running system | app | - | The inspection sheet through the window, the daemon and the records git holds. |
| scrolls the sheet's tab of a view entered into the strip's | running system | app | - | The inspection sheet through the window, the daemon and the records git holds. |
| shows above the record of an inspection that cleared after a | running system | app | - | The inspection sheet through the window, the daemon and the records git holds. |

`apps/desktop/test/keep-awake.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| holds nothing under `working` for a headless session that waits | function now | logic | `apps/desktop/src/daemon/keep-awake.ts#wantsAwake` | Stands in `apps/desktop/test/keep-awake-wants.test.ts`. A decision from the sessions' states. |
| runs one `/usr/bin/caffeinate -i -w` for the process it is | function now | process | `apps/desktop/src/daemon/keep-awake.ts#holdAwakeFor` | Stands in `apps/desktop/test/keep-awake-hold.test.ts`. A call that starts `caffeinate` or its stand-in, with no daemon and no app. |
| holds the display too, with `-d`, where it is asked to, and | function now | process | `apps/desktop/src/daemon/keep-awake.ts#holdAwakeFor`, `apps/desktop/src/daemon/keep-awake.ts#wakeDisplayFor` | Stands in `apps/desktop/test/keep-awake-hold.test.ts`. A call that starts `caffeinate` or its stand-in, with no daemon and no app. |
| reports the hold lost, once, when the process it watches ends, | function now | process | `apps/desktop/src/daemon/keep-awake.ts#holdAwakeFor` | Stands in `apps/desktop/test/keep-awake-hold.test.ts`. A call that starts `caffeinate` or its stand-in, with no daemon and no app. |
| reports the hold lost, once, where the program cannot start, | function now | process | `apps/desktop/src/daemon/keep-awake.ts#holdAwakeFor` | Stands in `apps/desktop/test/keep-awake-hold.test.ts`. A call that starts `caffeinate` or its stand-in, with no daemon and no app. |
| offers the three choices in the sidebar's foot, shows the | running system | app | - | The choice through the sidebar, the daemon and the hold. |

`apps/desktop/test/korean-input.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| exits at once and writes nothing where its input is no terminal | running system | process | - | Stands in `apps/desktop/test/korean-receiver.test.ts`. It runs the receiver, a program, with no app. |
| opens one pane through the form, of the shell kind | running system | app | - | Korean typed into a pane of the window. |
| stays in the background: no Dock icon, and no focus of the | running system | app | - | Korean typed into a pane of the window. |
| gives the new pane the keyboard, which the case never does | running system | app | - | Korean typed into a pane of the window. |
| shows the syllable being composed until it is committed | running system | app | - | Korean typed into a pane of the window. |
| hands the pane's process $text as typed | running system | app | - | Korean typed into a pane of the window. |
| replays what the recorder noted of a line to the line's bytes | running system | app | - | Korean typed into a pane of the window. |
| names a composition that something outside the window ended, | running system | app | - | Korean typed into a pane of the window. |
| does not take a composition the window's own code ended for one | running system | app | - | Korean typed into a pane of the window. |
| stops the app, the daemon and the receiver, and removes its | running system | app | - | Korean typed into a pane of the window. |
| turns each recorded event into the step of its row | function now | logic | `apps/desktop/test/korean-pane.ts#stepsOf` | Stands in `apps/desktop/test/korean-pane.test.ts`. A value in, a value out, with no app. |
| takes no inserted text inside a composition for a committed one | function now | logic | `apps/desktop/test/korean-pane.ts#stepsOf` | Stands in `apps/desktop/test/korean-pane.test.ts`. A value in, a value out, with no app. |
| takes the text a plain key inserts for that key's own | function now | logic | `apps/desktop/test/korean-pane.ts#stepsOf` | Stands in `apps/desktop/test/korean-pane.test.ts`. A value in, a value out, with no app. |
| drops a release whose press the record does not hold, and | function now | logic | `apps/desktop/test/korean-pane.ts#stepsOf` | Stands in `apps/desktop/test/korean-pane.test.ts`. A value in, a value out, with no app. |
| adds Enter to an assumed line, and replays a typed line as it | function now | logic | `apps/desktop/test/korean-pane.ts#withEnter` | Stands in `apps/desktop/test/korean-pane.test.ts`. A value in, a value out, with no app. |
| shows a line a second time where its bytes differed, and never | function now | logic | `apps/desktop/test/korean-pane.ts#typedTwice` | Stands in `apps/desktop/test/korean-pane.test.ts`. A value in, a value out, with no app. |
| gives a line the recorded steps where their replay agreed, and | function now | logic | `apps/desktop/test/korean-pane.ts#fixtureAfter`, `apps/desktop/test/korean-pane.ts#readFixture` | Stands in `apps/desktop/test/korean-pane.test.ts`. A value in, a value out, with no app. |
| writes the fixture in the form it stands in | function now | logic | `apps/desktop/test/korean-pane.ts#fixtureAfter`, `apps/desktop/test/korean-pane.ts#formatFixture`, `apps/desktop/test/korean-pane.ts#readFixture` | Stands in `apps/desktop/test/korean-pane.test.ts`. A value in, a value out, with no app. |
| prints a verdict for each line, and FAILED for a line typed | function now | logic | `apps/desktop/test/korean-pane.ts#verdicts` | Stands in `apps/desktop/test/korean-pane.test.ts`. A value in, a value out, with no app. |
| names the line, its keys and its place in the bar | function now | logic | `apps/desktop/test/korean-pane.ts#barText` | Stands in `apps/desktop/test/korean-pane.test.ts`. A value in, a value out, with no app. |
| reads the versions a typed run is recorded with | function now | process | `apps/desktop/test/korean-pane.ts#versions` | Departs from G8, which gives `logic`: `versions` runs `sw_vers` through `execFileSync`, which the `logic` guard refuses (`apps/desktop/test/korean-pane.ts`). Stands in `apps/desktop/test/korean-receiver.test.ts`. |
| reads a typed line once its Enter arrived, and what there is | function now | logic | `apps/desktop/test/korean-pane.ts#Received` | Departs from G8, which gives `running system` in `process`: its body writes a file of its own and reads it through `Received.typed`, and starts nothing once its folder is made with `mkdtempSync` in place of `temporaryRepository`, whose `git` the `logic` guard refuses. It asserts the values it asserted. Stands in `apps/desktop/test/korean-pane.test.ts`. |
| ends processes at once, one that its parent has not read yet | running system | process | - | Stands in `apps/desktop/test/built-app.test.ts`, the `process` file whose unit `endNow` is (`apps/desktop/test/built-app.ts#endNow`); G8 names the layer and no file. |
| receives every line a person types as typed, and records what | running system | app | - | A person's typed run; it runs only under its variable. |

`apps/desktop/test/launch.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| gives the middle value of an odd count, and the lowest and the | function now | logic | `apps/desktop/test/launch.ts#spread` | Stands in `apps/desktop/test/launch-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| gives the mean of the two middle values of an even count | function now | logic | `apps/desktop/test/launch.ts#spread` | Stands in `apps/desktop/test/launch-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| measures ten launches and ten resets where the environment | function now | logic | `apps/desktop/test/launch.ts#runsOf` | Stands in `apps/desktop/test/launch-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| measures the count of launches and of resets the environment | function now | logic | `apps/desktop/test/launch.ts#runsOf` | Stands in `apps/desktop/test/launch-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| refuses a count that is no whole number above zero, and names | function now | logic | `apps/desktop/test/launch.ts#runsOf` | Stands in `apps/desktop/test/launch-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| passes a reset after which a new daemon runs with the value the | function now | logic | `apps/desktop/test/launch.ts#judged` | Stands in `apps/desktop/test/launch-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| reads the value the reset set where it stands last in the | function now | logic | `apps/desktop/test/launch.ts#judged` | Stands in `apps/desktop/test/launch-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| fails a reset after which the run folder names the daemon from | function now | logic | `apps/desktop/test/launch.ts#judged` | Stands in `apps/desktop/test/launch-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| fails a reset after which the run folder names no daemon | function now | logic | `apps/desktop/test/launch.ts#judged` | Stands in `apps/desktop/test/launch-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| fails a reset whose daemon's environment lacks the value the | function now | logic | `apps/desktop/test/launch.ts#judged` | Stands in `apps/desktop/test/launch-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| does not take a longer value that begins with the one the reset | function now | logic | `apps/desktop/test/launch.ts#judged` | Stands in `apps/desktop/test/launch-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| fails a reset after which the run folder still holds the file | function now | logic | `apps/desktop/test/launch.ts#judged` | Stands in `apps/desktop/test/launch-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| names every reading that failed | function now | logic | `apps/desktop/test/launch.ts#judged` | Stands in `apps/desktop/test/launch-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| saves the median of a launch's sum without its build, less the | function now | logic | `apps/desktop/test/launch.ts#saving` | Stands in `apps/desktop/test/launch-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| prints each part of a launch and the launch's sum, with the | function now | logic | `apps/desktop/test/launch.ts#tables` | Stands in `apps/desktop/test/launch-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| prints each part of a reset and the reset's sum, with the | function now | logic | `apps/desktop/test/launch.ts#tables` | Stands in `apps/desktop/test/launch-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| says what one open app saves for each launch, and the two | function now | logic | `apps/desktop/test/launch.ts#tables` | Stands in `apps/desktop/test/launch-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| prints the app itself in MB, 5 s after ready, in the first app | function now | logic | `apps/desktop/test/launch.ts#tables` | Stands in `apps/desktop/test/launch-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| launches the app, builds it before each launch and stops it | running system | app | - | The measurement itself; it runs only under its variable. |
| resets one open app, and reads after each reset that it reset | running system | app | - | The measurement itself; it runs only under its variable. |

`apps/desktop/test/line-comments-view.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| comments on a line and on a span by pointer, a removed line at | running system | app | - | The line comments through pointer, keyboard, a quit and a start of the app, and commits that move the head under the composer. |
| shows the same pending comments in the same order after a quit | running system | app | - | The line comments through pointer, keyboard, a quit and a start of the app, and commits that move the head under the composer. |
| draws no card, and sets no span of the open composer apart, | running system | app | - | The line comments through pointer, keyboard, a quit and a start of the app, and commits that move the head under the composer. |
| keeps the gutter's one stop of Tab on the control that last | running system | app | - | The line comments through pointer, keyboard, a quit and a start of the app, and commits that move the head under the composer. |

`apps/desktop/test/machine-dialog.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| opens from a button at the sidebar's foot, and shows what the | running system | app | - | The Machine dialog through the window and the daemon's machine turns. |
| keeps the scrollback a person types and saves, refuses one | running system | app | - | The Machine dialog through the window and the daemon's machine turns. |
| keeps a cap a person types and saves in the daemon's run | running system | app | - | The Machine dialog through the window and the daemon's machine turns. |
| keeps what a person typed where another window changes a cap | running system | app | - | The Machine dialog through the window and the daemon's machine turns. |
| says why a value is refused, in the daemon's sentence, keeps | running system | app | - | The Machine dialog through the window and the daemon's machine turns. |
| gives the status line the foot's whole width, on a row above | running system | app | - | The Machine dialog through the window and the daemon's machine turns. |
| lists under the limit on heavy commands those that run and | running system | app | - | The Machine dialog through the window and the daemon's machine turns. |
| warns under the plan that the disk would not hold the worktree, | running system | app | - | The Machine dialog through the window and the daemon's machine turns. |
| lays out six panes in three columns where the cap on panes side | running system | app | - | The Machine dialog through the window and the daemon's machine turns. |
| lists the sessions that wait under a label of their own, | running system | app | - | The Machine dialog through the window and the daemon's machine turns. |
| names in the delete dialog the session that works under | running system | app | - | The Machine dialog through the window and the daemon's machine turns. |

`apps/desktop/test/memory.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| reads each process's footprint from what `footprint` prints, | function now | logic | `apps/desktop/test/memory.ts#footprints` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| reads nothing where `footprint` found no process | function now | logic | `apps/desktop/test/memory.ts#footprints` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| reads the processes `ps` lists, a command with spaces whole | function now | logic | `apps/desktop/test/memory.ts#processRows` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| takes the main process, every process below it and the daemon | function now | logic | `apps/desktop/test/memory.ts#processRows`, `apps/desktop/test/memory.ts#splitProcesses` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| takes every process below the daemon for the panes', and none | function now | logic | `apps/desktop/test/memory.ts#processRows`, `apps/desktop/test/memory.ts#splitProcesses` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| counts a daemon that is no child of the app with the app | function now | logic | `apps/desktop/test/memory.ts#processRows`, `apps/desktop/test/memory.ts#splitProcesses` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| says which processes of the app `footprint` gave no number for, | function now | logic | `apps/desktop/test/memory.ts#processRows`, `apps/desktop/test/memory.ts#splitProcesses`, `apps/desktop/test/memory.ts#unread` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| says nothing where `footprint` read every process of the app, | function now | logic | `apps/desktop/test/memory.ts#processRows`, `apps/desktop/test/memory.ts#splitProcesses`, `apps/desktop/test/memory.ts#unread` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| sums the app itself and the panes' processes apart, and the app | function now | logic | `apps/desktop/test/memory.ts#processRows`, `apps/desktop/test/memory.ts#splitProcesses`, `apps/desktop/test/memory.ts#sums` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| adds two processes of one kind | function now | logic | `apps/desktop/test/memory.ts#sums` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| keeps a run whose every sample was taken of a page that was | function now | logic | `apps/desktop/test/memory.ts#thrownAway` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| throws a run away where one sample was taken while the page was | function now | logic | `apps/desktop/test/memory.ts#thrownAway` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| throws a run away where one sample was taken while the page drew no frame, and says at | function now | logic | `apps/desktop/test/memory.ts#thrownAway` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| throws a person's run away where one sample was taken while the | function now | logic | `apps/desktop/test/memory.ts#thrownAway` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| keeps an agent's run whatever the page says of the focus, which | function now | logic | `apps/desktop/test/memory.ts#thrownAway` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| throws a run with no sample away | function now | logic | `apps/desktop/test/memory.ts#thrownAway` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| measures every scenario three times where the environment names | function now | logic | `apps/desktop/test/memory.ts#planOf` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| measures the scenarios and the count of runs the environment | function now | logic | `apps/desktop/test/memory.ts#planOf` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| refuses a scenario it does not have, and names the ones it has | function now | logic | `apps/desktop/test/memory.ts#planOf` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| refuses a count of runs that is no whole number above zero | function now | logic | `apps/desktop/test/memory.ts#planOf` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| reads the kind of start from the switch the app reads | function now | logic | `apps/desktop/test/memory.ts#startOf` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| prints one row for a run, its three samples in one cell and its | function now | logic | `apps/desktop/test/memory.ts#tables` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| prints the last sample of a run by the kind of its processes | function now | logic | `apps/desktop/test/memory.ts#tables` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| prints no number of a run that is thrown away, and says why in | function now | logic | `apps/desktop/test/memory.ts#tables` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| prints for each kept run the window's size, the stage's, each | function now | logic | `apps/desktop/test/memory.ts#tables` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| prints for a run with no terminal on the stage that it has none | function now | logic | `apps/desktop/test/memory.ts#tables` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| prints for each kept run of the Changes tab what the tab held | function now | logic | `apps/desktop/test/memory.ts#tables` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| prints no table of the Changes tab where no run is the tab's | function now | logic | `apps/desktop/test/memory.ts#tables` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| says over the tables the day, the versions and the commit of | function now | logic | `apps/desktop/test/memory.ts#heading` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| says under the tables what each kind of start is, what 1 MB is, | function now | logic | `apps/desktop/test/memory.ts#tables` | Stands in `apps/desktop/test/memory-measurement.test.ts`. A value in, a value out, with no app. The group was skipped under the measurement's variable at the base, and its own file runs it at every run of the suite. |
| has a pane's process that exits at once and prints nothing | running system | process | - | Stands in `apps/desktop/test/memory-printer.test.ts`. It runs the printer the measurement gives a pane, a program, and no app. |
| measures $scenario, run $run | running system | app | - | The measurement itself; it runs only under its variable. |

`apps/desktop/test/menu-dialogs.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| registers a repository alone through the form's choice: the | running system | app | - | The app's menus and the dialogs they open, through the window. |
| opens the form at a repository's + button with that | running system | app | - | The app's menus and the dialogs they open, through the window. |
| changes a repository's name on its row and the base of its new | running system | app | - | The app's menus and the dialogs they open, through the window. |
| shows before a repository's name the one character its icon | running system | app | - | The app's menus and the dialogs they open, through the window. |
| hides a repository from its menu: its row leaves the sidebar, a | running system | app | - | The app's menus and the dialogs they open, through the window. |
| archives a work item from its menu after a dialog that opens on | running system | app | - | The app's menus and the dialogs they open, through the window. |
| archives a work item none of whose sessions runs after the | running system | app | - | The app's menus and the dialogs they open, through the window. |
| names in the delete dialog the branch, the folder, the commit | running system | app | - | The app's menus and the dialogs they open, through the window. |
| shows in the delete dialog a list of more commits than ten rows | running system | app | - | The app's menus and the dialogs they open, through the window. |
| keeps in the removal's dialog each work item's loss, the list | running system | app | - | The app's menus and the dialogs they open, through the window. |
| makes a group at New group on a repository's menu, in a dialog | running system | app | - | The app's menus and the dialogs they open, through the window. |
| deletes a repository's work items from disk at its removal | running system | app | - | The app's menus and the dialogs they open, through the window. |
| keeps in the removal's dialog the refusal of a removal that | running system | app | - | The app's menus and the dialogs they open, through the window. |
| removes a repository with no work item from its menu, after a | running system | app | - | The app's menus and the dialogs they open, through the window. |
| names in the removal's dialog each work item of the repository | running system | app | - | The app's menus and the dialogs they open, through the window. |
| says in the sidebar, after a delete of the one work item a | running system | app | - | The app's menus and the dialogs they open, through the window. |

`apps/desktop/test/new-inspection-view.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| shows New inspection after the lapsed inspection's words, keeps | running system | app | - | The control through the window, the daemon, the Changes tab's commits and the chain it starts. |
| offers New inspection in the commit bar's place of the way back | running system | app | - | The control through the window, the daemon, the Changes tab's commits and the chain it starts. |
| stands the commit bar's place of the way back with First | running system | app | - | The control through the window, the daemon, the Changes tab's commits and the chain it starts. |

`apps/desktop/test/notification-click.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| raises nothing of the system's in the background, and a click | running system | app | - | A click on a notification through main, the window and the daemon. |
| opens the view from the inbox screen behind the open form, and | running system | app | - | A click on a notification through main, the window and the daemon. |
| says on the bell how many work items need the person, to a | running system | app | - | A click on a notification through main, the window and the daemon. |
| moves the inbox's selection to the first line of the next state | running system | app | - | A click on a notification through main, the window and the daemon. |
| says the question an agent asks and its choices on the inbox's | running system | app | - | A click on a notification through main, the window and the daemon. |
| reads the lists again at a press of the refresh button, works | running system | app | - | A click on a notification through main, the window and the daemon. |
| tells a page loaded again that the app started in the | running system | app | - | A click on a notification through main, the window and the daemon. |

`apps/desktop/test/pane-links.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| opens a link a pane printed in the system's opener, at a click | running system | app | - | A terminal pane in the window: the links it draws, the pointer and the opener. |
| opens nothing at a click on a link without the Command key | running system | app | - | A terminal pane in the window: the links it draws, the pointer and the opener. |
| opens a link that a name carries under the same rule, and asks | running system | app | - | A terminal pane in the window: the links it draws, the pointer and the opener. |
| shows a card under a link the pointer rests on, with what a | running system | app | - | A terminal pane in the window: the links it draws, the pointer and the opener. |
| makes a path a pane printed a link only where a file or a | running system | app | - | A terminal pane in the window: the links it draws, the pointer and the opener. |
| shows a path's file in Finder at a click with the Command and | running system | app | - | A terminal pane in the window: the links it draws, the pointer and the opener. |
| shows the card above a link that stands at the foot of the | running system | app | - | A terminal pane in the window: the links it draws, the pointer and the opener. |
| puts another work item's view in front at a click on its | running system | app | - | A terminal pane in the window: the links it draws, the pointer and the opener. |
| asks for an editor at the first click on a file with the | running system | app | - | A terminal pane in the window: the links it draws, the pointer and the opener. |

`apps/desktop/test/pane-menu.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| opens a pane's menu at a press of the right button, with the | running system | app | - | A terminal pane in the window: its menu, the pointer and the clipboard. |
| closes a pane's menu when its pane is closed from elsewhere, so | running system | app | - | A terminal pane in the window: its menu, the pointer and the clipboard. |
| holds 5,000 lines of history in a pane's terminal where no | running system | app | - | A terminal pane in the window: its menu, the pointer and the clipboard. |
| holds again the 3,000 lines a pane printed once it left the | running system | app | - | A terminal pane in the window: its menu, the pointer and the clipboard. |

`apps/desktop/test/pane-session.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| offers the bundle's four agents and its skill, holds the head, | running system | app | - | A real Claude Code pane on a person's login; it runs only under its variable. |

`apps/desktop/test/pane-tabs.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| opens a tab's menu at a press of the right button, with | running system | app | - | A terminal pane in the window: its tabs, keys and focus. |
| asks once before closing the other panes where one of them is | running system | app | - | A terminal pane in the window: its tabs, keys and focus. |
| closes the dialog of a close of several panes where the daemon | running system | app | - | A terminal pane in the window: its tabs, keys and focus. |
| renames a pane at \"Rename…\" of its tab's menu, in a dialog | running system | app | - | A terminal pane in the window: its tabs, keys and focus. |
| closes the rename dialog at the daemon's answer to a name sent | running system | app | - | A terminal pane in the window: its tabs, keys and focus. |
| colours a tab from the row of its menu: the row's swatches | running system | app | - | A terminal pane in the window: its tabs, keys and focus. |
| lists the conversations the config folder keeps for the | running system | app | - | A terminal pane in the window: its tabs, keys and focus. |
| keeps the tab in front inside the strip where the tabs overflow | running system | app | - | A terminal pane in the window: its tabs, keys and focus. |

`apps/desktop/test/question-screen.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| leads to the screen from the sidebar and the view, stands the | running system | app | - | The question screen through the window and the daemon's session events. |
| raises one notification when the request still being framed | running system | app | - | The question screen through the window and the daemon's session events. |
| takes a composition in Korean into \"Another answer\" as | running system | app | - | The question screen through the window and the daemon's session events. |

`apps/desktop/test/role-bundle-app.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| is the bundle of the tree at dist/bundle, each file with the | running system | app | - | The built app's role bundle and its notices, read from the app as built. |
| is what the built daemon launches a role with: the bundle | running system | app | - | The built app's role bundle and its notices, read from the app as built. |
| is what the built daemon stops a work item's first step with, | running system | app | - | The built app's role bundle and its notices, read from the app as built. |
| is what the built daemon launches a Claude Code pane on the Owl | running system | app | - | The built app's role bundle and its notices, read from the app as built. |
| says in the status line that the CLI the daemon found is older | running system | app | - | The built app's role bundle and its notices, read from the app as built. |
| says in the status line, drawn as a notice, where the daemon | running system | app | - | The built app's role bundle and its notices, read from the app as built. |

`apps/desktop/test/role-session.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| it.skipIf(!FRAMER_RUN)( | running system | app | - | A real role session; it runs only under its variables. |
| it.skipIf(!CRAFTER_RUN)( | running system | app | - | A real role session; it runs only under its variables. |
| it.skipIf(!CUT_RUN)( | running system | app | - | A real role session; it runs only under its variables. |
| it.skipIf(!PROOFER_RUN)( | running system | app | - | A real role session; it runs only under its variables. |
| answers from its definition, from the appended rules and from a | running system | app | - | A real role session; it runs only under its variables. |
| runs the real CLI against a stand-in model, at no cost, and | running system | app | - | A real role session; it runs only under its variables. |

`apps/desktop/test/running-case.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| marks the body with the case's full name, not ended, for each | function now | logic | `apps/desktop/test/running-case.ts` | Departs from G8, which gives `running system` in `app`: its body reads the mark that `running-case.ts`, a setup file of every project, sets in this file's own run, and starts nothing. Stands in `apps/desktop/test/running-case-mark.test.ts`. |
| gives the next case a mark of its own, and the hooks none | function now | logic | `apps/desktop/test/running-case.ts` | Departs from G8, which gives `running system` in `app`: its body reads the mark in this file's own run and in its group's hooks, and starts nothing. Stands in `apps/desktop/test/running-case-mark.test.ts`. |
| reads a case ended once Vitest ended it at its limit or its | running system | process | - | Departs from G8, which gives `app`: its group runs a vitest of its own over fixture files of the layers `pty` and `logic` (`fixture-projects.ts`), which open no pane and no pty and need no `dist/`, as `waits.test.ts`, a `process` file, already does. Stands in `apps/desktop/test/running-case-projects.test.ts`. |
| fails each call of `BuiltApp` a body makes once Vitest has | running system | app | - | Its fixture starts the built app, which needs the `dist/` the `app` project's global setup builds. Stands where it stood. |

`apps/desktop/test/screenshots.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| writes a PNG file of the window's size for each view, in each | running system | app | - | The screenshot run; it runs only under its variable. |

`apps/desktop/test/shared-github-dialog.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| reads the mark as absent and sets it once at the confirmed | running system | app | - | The dialog's search through the window, the daemon and a stand-in `gh`. |

`apps/desktop/test/slowed-page.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| is the slowed setting where the variable holds 1, and none | function now | logic | `apps/desktop/test/slowed-page.ts#runRate`, `apps/desktop/test/slowed-page.ts#slowingOf` | Stands in `apps/desktop/test/slowed-page-setting.test.ts`. A decision from the environment's values. |
| runs each animation frame's callbacks 150 ms late, cancels a | running system | app | - | The page of a started app, slowed or at its own speed. |
| slows the document a reload loads as it slowed the first | running system | app | - | The page of a started app, slowed or at its own speed. |
| runs the page at its own speed: the page's own | running system | app | - | The page of a started app, slowed or at its own speed. |

`apps/desktop/test/terminal-basics.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| has a menu that leaves the page its keys, and closes the window | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| opens no window the page asks for | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| stays on its own page where the page asks to leave, and loads | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| does nothing on Command+W where no pane is in front, and keeps | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| closes a shell pane at the first press of its "×", and asks | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| closes the pane in front on Command+W, puts the other pane in | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| asks before a pane whose session is working closes, and closes | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| names where the keyboard was in the failure of a read of it, | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| names the pane by its tab's label, and closes the dialog where | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| sends a line feed for Shift+Enter, and what the terminal sends | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| types the path of a file dropped on a pane, gives that pane the | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| types two dropped files' paths into the pane that took the | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| types nothing, not an empty paste either, where the one file | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| takes no drag that carries a text and no file | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| types nothing where a file is dropped outside a pane | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| shows a row for each stage under the editor in the Settings | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| closes the Settings dialog at the daemon's answers to a Save | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| shows the menus of each stage's lowest and highest beside its | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| sends Control+A, Control+E and Control+U for the left arrow, | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| pastes the path of the file the main process writes for an | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |

`apps/desktop/test/theme-controls.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| opens a first run in Night watch, in the dark appearance, on | running system | app | - | The theme and the appearance through the window, main's kept choice and the page's layout. |
| follows a choice of theme and a choice of appearance at once, | running system | app | - | The theme and the appearance through the window, main's kept choice and the page's layout. |
| opens the next page in the saved choice before its module runs, | running system | app | - | The theme and the appearance through the window, main's kept choice and the page's layout. |
| draws a line of the inbox, a row of a list of records, a | running system | app | - | The theme and the appearance through the window, main's kept choice and the page's layout. |
| draws a path the setup could not copy whole, and under it the | running system | app | - | The theme and the appearance through the window, main's kept choice and the page's layout. |
| draws each state's mark in the shapes and the fill the theme in | running system | app | - | The theme and the appearance through the window, main's kept choice and the page's layout. |
| adds an account at one press of Add an account, with no field | running system | app | - | The theme and the appearance through the window, main's kept choice and the page's layout. |
| gives the record of an account's row the row's whole width, so | running system | app | - | The theme and the appearance through the window, main's kept choice and the page's layout. |
| starts no second sign-in from the dialog while one it started | running system | app | - | The theme and the appearance through the window, main's kept choice and the page's layout. |
| says in the dialog's refusal line why an add left no account | running system | app | - | The theme and the appearance through the window, main's kept choice and the page's layout. |
| opens the rename field of an account whose Rename button is | running system | app | - | The theme and the appearance through the window, main's kept choice and the page's layout. |

`apps/desktop/test/work-item-form-choice.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| asks at a pick of one issue where no choice is remembered: Open | running system | app | - | An arm through the window, main's file `create-choice.json` and the daemon. `view-create-choice.test.ts` and `create-choice.test.ts` hold the decisions as calls. |
| keeps nothing where Create is pressed with the box unchecked: | running system | app | - | An arm through the window, main's file `create-choice.json` and the daemon. `view-create-choice.test.ts` and `create-choice.test.ts` hold the decisions as calls. |
| keeps the choice Open holds where the box is checked at Create, | running system | app | - | An arm through the window, main's file `create-choice.json` and the daemon. `view-create-choice.test.ts` and `create-choice.test.ts` hold the decisions as calls. |
| stands on a remembered hand-over with its sentence and the | running system | app | - | An arm through the window, main's file `create-choice.json` and the daemon. `view-create-choice.test.ts` and `create-choice.test.ts` hold the decisions as calls. |
| stands no question, no box and no remembered sentence for no | running system | app | - | An arm through the window, main's file `create-choice.json` and the daemon. `view-create-choice.test.ts` and `create-choice.test.ts` hold the decisions as calls. |
| creates the work item and says in the status line that the | running system | app | - | An arm through the window, main's file `create-choice.json` and the daemon. `view-create-choice.test.ts` and `create-choice.test.ts` hold the decisions as calls. |
| shows the remembered choice in Settings between the editor and | running system | app | - | An arm through the window, main's file `create-choice.json` and the daemon. `view-create-choice.test.ts` and `create-choice.test.ts` hold the decisions as calls. |
| stands on \"Ask each time\" for a choice that is no option, and | running system | app | - | An arm through the window, main's file `create-choice.json` and the daemon. `view-create-choice.test.ts` and `create-choice.test.ts` hold the decisions as calls. |
| says in the dialog's refusal line that the choice could not be | running system | app | - | An arm through the window, main's file `create-choice.json` and the daemon. `view-create-choice.test.ts` and `create-choice.test.ts` hold the decisions as calls. |
| says that the choice could not be kept where the base's fetch is under way at Create and answers after the | after a split | app | `apps/desktop/src/renderer/form.ts#createWorkItem` | The status line's sentence is composed inside the unit that sends the creation and keeps the choice. Until a split, the case waits out the 10 s the daemon gives the remote. |
| says that the choice could not be kept where the base's fetch is under way at Create and answers before the | after a split | app | `apps/desktop/src/renderer/form.ts#createWorkItem` | The status line's sentence is composed inside the unit that sends the creation and keeps the choice. Until a split, the case waits out the 10 s the daemon gives the remote. |

`apps/desktop/test/work-item-form.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| offers a generated name, and shows the branch it gives, the | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| fetches the remote's branch the menu holds, and says the commit | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| shows the branch of a name as it is typed, and asks the remote | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| creates a work item named by the generated name, from the base | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| checks out a local branch the person picked, says so under the | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| opens again on the same repository with the default base, and | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| shows the plan of a name typed in a form opened again before | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| lists the open issues once the Issue field has the focus and | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| reads a number the list does not hold and offers it, closed, | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| adds an issue to the pick at ⌘Return and at a ⌘ press, takes | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| asks in Open once one issue is picked and, once Nothing: Owlery | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| searches GitHub for the words typed once the typing pauses, | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| says under the field why a search was refused, and searches the | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| says under the field that gh is not logged in, with List again, | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| is left at rest by the hook after a case that failed with the | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| keeps the Issue field's list where the person scrolled it when | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| names the repository's setup before the creation and creates | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| offers the route and where its run ends on a repository on the | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| says that a branch could not be fetched and since when the | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| creates while the fetch is under way, and says in the status | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| answers Browse with no folder in the background, and opens no | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |

`apps/desktop/test/work-item-menu.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| opens a work item's menu at a press of the right button on its | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| keeps the keyboard in the menu after a press inside it on no | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| opens the menu at the same press on a line of the inbox, and at | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| opens the menu of the selected line at the key M where the | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| opens the menu of the line the keyboard is on at F10 with | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| opens the Open in submenu at ArrowRight, at Enter and at Space | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| opens the submenu when the pointer comes onto Open in, keeps it | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| closes the submenu and the menu at a press of the submenu's | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| draws the submenu inside the window and to the left of the menu | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| pins a work item from its menu: its line carries the mark and | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| mutes a work item's notifications from its menu: its line | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| renames a work item in the rename dialog: an empty name is | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| renames the branch too where the dialog's choice is taken, and | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| holds no button that adds a repository, and says on hover what | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| opens a repository's menu at a press of the right button on its | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| gives every button that shows an icon or a mark alone, and | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| changes a work item's route from Route… of its menu: the dialog | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| holds no Copy branch name in the menu of a work item with no | running system | app | - | The work item's menus through the window, the pointer and the daemon. |

`apps/desktop/test/tests-reading.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| lists from this repository's top each test file whose imports | running system | process | - | The command over this repository, end to end. It reads the one run of the command the file makes for the cases' paths together. |
| names for a path of this repository the readers of each place | running system | process | `apps/desktop/scripts/tests-reading.mjs#readersReached` | Departs from G7, which has it read the shared run alone: in one run of several paths another path's reader answers for this one (`apps/desktop/test/themes.test.ts` is reached from `apps/desktop/src/renderer` through `PATH_READERS` as from `docs/design.md`), so a reader taken out of `scripts/suite-reads.mjs` would not fail it (acceptance row 2). Each path's readers are calls of `readersReached` in the one process the file makes for them, and the readers of `pr-check/lib/small_change.py`, which no other path of the run reaches, are read from the shared run of the command. |
| names the case of the bound on a file's size for a file under | function now | process | `apps/desktop/scripts/tests-reading.mjs#readersReached` | Its fact is what `readersReached` returns for a path under a place of `WALK_READERS`. It becomes a call in the one process that already reads `readersReached`, and one path under a walked folder joins the shared run of the command. |
| names the case of the citations for a path under a folder of | function now | process | `apps/desktop/scripts/tests-reading.mjs#readersReached` | Its fact is what `readersReached` returns for a path under a place of `WALK_READERS`. It becomes a call in the one process that already reads `readersReached`, and one path under a walked folder joins the shared run of the command. |
| loads no test module while it lists and writes no file in the | function now | process | `apps/desktop/scripts/tests-reading.mjs#testsReading` | A call over a tree of the case's own already. |
| names a declared module's readers for a module its imports | function now | process | `apps/desktop/scripts/tests-reading.mjs#testsReading` | A call over a tree of the case's own already. |
| names every built-app file for a window module only the app's | running system | process | - | Departs from G7, which has it read the shared run: it keeps its two starts, `press.ts` with `no/such/path` and `no/such/path` alone, because its fact is the error stream and the exit code of a run that names a missing path, and because `press.ts` reaches `themes.test.ts` through `PATH_READERS`, which in the shared run would answer for `docs/design.md`'s declared reader (acceptance row 2). |
| reaches the built-app files from each entry | function now | process | `apps/desktop/scripts/tests-reading.mjs#builtAppReading` | A call in a process of its own already. |
| names every file of a project for a path that is one of its | function now | process | `apps/desktop/scripts/tests-reading.mjs#testsReading` | A call over a tree of the case's own already. |
| names every file of the layers process and pty, and no | running system | process | - | The command over this repository; its paths name no built-app file, so its run stays apart. |

`apps/desktop/test/launcher-list.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs nothing, takes no turn and exits 1 with one line that says | running system | process | `apps/desktop/scripts/test-in-electron.mjs#launcherWords` | One start stays as the arm refused; each other list of words becomes a call in `launcher-words.test.ts`. Stands in `apps/desktop/test/launcher-list.test.ts`; the other rows are calls in `apps/desktop/test/launcher-words.test.ts`. |
| gives vitest its words with `--all` taken out, where they hold | running system | process | `apps/desktop/scripts/test-in-electron.mjs#launcherWords` | One start stays as the arm taken; each other row becomes a call in `launcher-words.test.ts`. Stands in `apps/desktop/test/launcher-list.test.ts`; the other rows are calls in `apps/desktop/test/launcher-words.test.ts`. |
| runs the file it is given, every file where it is given | running system | process | - | The launcher in Electron with vitest over a tree of the case's own. |
| runs every file of its layers for the scripts `test`, | function now | logic | `apps/desktop/scripts/test-in-electron.mjs#launcherWords` | The words of each script of `package.json` are values. Stands in `apps/desktop/test/launcher-words.test.ts`, under the group "the launcher's words", where its title reads "run every file of its layers" for that group's subject. It asserts the words it asserted vitest is given, read from `launcherWords` in place of a start of the launcher. |

`apps/desktop/test/built-app.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| waits for the helpers the main process had before the signal | running system | process | `apps/desktop/test/built-app.ts#endWithHelpers` | G6 leaves the file unread as under a second; the phase reads it because the file changed. It starts a shell and its helper as plain processes in place of the app's, and its fact is that both end: it stands. |
| ends processes at once, one that its parent has no | running system | process | `apps/desktop/test/built-app.ts#endNow` | Moved from `apps/desktop/test/korean-input.test.ts` (G8: `running system`, `process`). It starts processes and ends them through `endNow`, the unit of this file. |

#### The `process` files the phase read and left

The files of `frame/design.md` G6's table and `gate-course.test.ts`, but those *Scope*, Out gives #1020. G6's files under a second stay unread, as *Scope* item 1 states.

| File | Grounds |
|---|---|
| `apps/desktop/test/chain-command-workflows.test.ts` | 13 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/inspection-state.test.ts` | 23 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/gate-reruns.test.ts` | Not read by the frame; read at HEAD by each title and what each body names. Each case runs the broad gate's course and its record over a copy of a built repository whose files fail on purpose, and its fact is what that run did and wrote: `running system`, where it stands. |
| `apps/desktop/test/worktree-stands.test.ts` | 14 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/worktree-setup.test.ts` | 24 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/inspection-sheet-records.test.ts` | 14 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/repository-gate.test.ts` | Not read by the frame; read at HEAD by each title and what each body names. Twenty cases run `scripts/gate.mjs` over a copy of a built repository, and their fact is what the run took and printed: `running system`, where they stand. The last three call `ownFile`, `ownPath` and the maps of `scripts/suite-reads.mjs` and start nothing: `function now`. They took under 0.1 s in this phase's run, so a move to a `logic` file saves no time, and they stand beside the gate's reads of the same maps. |
| `apps/desktop/test/pr-check-shots.test.ts` | 6 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/chain-command-setup.test.ts` | 18 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/worktree-archive.test.ts` | 19 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/worktrees.test.ts` | 48 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/records-migration.test.ts` | 13 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/records-place.test.ts` | 13 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/slowed-process.test.ts` | 4 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/rerun-unstarted.test.ts` | 20 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/branch-since-base.test.ts` | 24 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/worktree-bases.test.ts` | 13 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/pr-check-hotfix.test.ts` | 7 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/commit-reads.test.ts` | 25 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/hand-commit.test.ts` | 9 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/small-change.test.ts` | 6 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/gate-checks.test.ts` | 11 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/claude-adapter.test.ts` | 34 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/worktree-snapshot.test.ts` | 14 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/records-place-checkout.test.ts` | 6 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/records-place-paths.test.ts` | 8 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/daemon-client.test.ts` | 21 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/agenticseal-changes.test.ts` | 9 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/waits.test.ts` | 8 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/hand-push.test.ts` | 7 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/diff-reads.test.ts` | 13 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/records-place-workflow.test.ts` | 16 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/settle.test.ts` | 17 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/shot-links.test.ts` | 10 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/chain-run.test.ts` | 3 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/worktree-loss.test.ts` | 9 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/source-reads.test.ts` | 8 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/worktree-repository.test.ts` | 6 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/index-acts.test.ts` | 9 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/claude-role-launch.test.ts` | 34 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/issues.test.ts` | 12 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/hooks.test.ts` | 36 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/round-commits.test.ts` | 6 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/file-sizes-notice.test.ts` | 8 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/github-search.test.ts` | 8 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/decision-record.test.ts` | 10 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/test-failures.test.ts` | Not read by the frame; read at HEAD by its groups and its `beforeAll`. The first group calls the reporter `scripts/test-failures.mjs` in the case's process: `function now`. The second reads one run of the launcher over a tree of the group's own, started in `beforeAll`: `running system`. The file took 1.9 s in G2's run, so no move saves a second. |
| `apps/desktop/test/workflow-choice.test.ts` | 7 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/chain-command-own-ends.test.ts` | 3 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/merge-resolution.test.ts` | 4 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/pane-chain.test.ts` | 9 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/reach-guard.test.ts` | 9 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/worlds.test.ts` | 8 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/suite-environment.test.ts` | 10 cases at HEAD, read by each title and by what each body and its groups' hooks name; no body read whole. Its row of `frame/design.md` G6 stands, and no title or start read overturns it. |
| `apps/desktop/test/gate-course.test.ts` | Not in G6's table: work item (1) moved the cases of `gate-slowed.test.ts` here. Read at HEAD by each title and what each body names. Each case runs the gate's course over a copy of a built repository and reads what it ran and wrote: `running system`, where it stands. It took 4.7 s in this phase's run of the readers of `scripts/suite-reads.mjs`. |


### H2: each changed file's time alone, before and after

| File | Before, s | After, s | Ratio | Expected ratio |
|---|---|---|---|---|
| `tests-reading.test.ts` | 36.16 | 17.85 | 0.49 | 0.37 |
| `launcher-list.test.ts` | 11.57 | 2.08 | 0.18 | 0.16 |
| `launcher-words.test.ts` | - | 0.08 | - | - |
| `built-app.test.ts` | 0.62 | 0.95 | 1.54 | - |
| `keep-awake.test.ts` | 2.21 | 1.19 | 0.54 | - |
| `keep-awake-wants.test.ts` | - | 0.00 | - | - |
| `keep-awake-hold.test.ts` | - | 1.01 | - | - |
| `korean-input.test.ts` | 8.36 | 6.39 | 0.76 | - |
| `korean-pane.test.ts` | - | 1.53 | - | - |
| `korean-receiver.test.ts` | - | 0.04 | - | - |
| `launch.test.ts` | 0.00 | - | - | - |
| `launch-measurement.test.ts` | - | 0.00 | - | - |
| `memory.test.ts` | 0.02 | - | - | - |
| `memory-measurement.test.ts` | - | 0.01 | - | - |
| `memory-printer.test.ts` | - | 0.01 | - | - |
| `slowed-page.test.ts` | 6.24 | 6.10 | 0.98 | - |
| `slowed-page-setting.test.ts` | - | 0.00 | - | - |
| `running-case.test.ts` | 5.20 | 3.62 | 0.70 | - |
| `running-case-mark.test.ts` | - | 0.01 | - | - |
| `running-case-projects.test.ts` | - | 1.86 | - | - |

Each time is the reporter's line of a run of that file alone, `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop` with `OWLERY_BACKGROUND=1`, read to two places. A time under 5 ms reads 0.00. `launch.test.ts` and `memory.test.ts` run nothing after the phase without their variables: the reporter's line marks the file skipped and gives no time.

The commits. `Before` is the base `84f3a743`: the phase's changed files were checked out from it over the phase's commit with `git checkout 84f3a743 -- <files>`, each file was run, and `git checkout HEAD -- <files>` put the commit's back; `git status --short` printed nothing after. That is twelve files over `1de7a16c` for the first eight rows that have a `Before`, and `running-case.test.ts` with `running-case.ts` over `9bc6fbc0` for the last. `After` is `1de7a16c` for the first seventeen rows and `9bc6fbc0`'s tree for the three `running-case` rows; `9bc6fbc0` changes no file of the first seventeen.

The 1-minute load (`sysctl -n vm.loadavg`, its first figure) before and after each run, in the table's order:

- Before: `tests-reading` 5.79, 4.91; `launcher-list` 4.91, 8.55; `built-app` 8.55, 8.55; `keep-awake` 8.55, 10.27; `korean-input` 10.27, 9.31; `launch` 9.31, 9.31; `memory` 9.31, 9.31; `slowed-page` 9.31, 12.85; `running-case` 6.79, 7.37.
- After: `tests-reading` 17.02, 19.71; `launcher-list` 19.71, 19.71; `launcher-words` 19.71, 19.71; `built-app` 19.71, 20.21; `keep-awake` 20.21, 20.21; `keep-awake-wants` 20.21, 20.21; `keep-awake-hold` 20.21, 21.39; `korean-input` 21.39, 20.16; `korean-pane` 20.16, 20.39; `korean-receiver` 20.39, 20.39; `launch` 20.39, 20.39; `launch-measurement` 20.39, 20.39; `memory` 20.39, 20.39; `memory-measurement` 20.39, 19.96; `memory-printer` 19.96, 19.96; `slowed-page` 19.96, 18.92; `slowed-page-setting` 18.92, 18.92; `running-case` 7.47, 7.51; `running-case-mark` 7.25, 7.25; `running-case-projects` 7.25, 7.47.

The `After` runs of the first seventeen rows ran at a load two to four times that of their `Before` runs, from other sessions' work on the machine, so their ratios are likely higher than the change alone gives. `tests-reading.test.ts`'s 0.49 is the one row past G5's figure. G5 counted three starts of the command and the build makes four, as the paragraph on that file above gives; the fourth start is about 4 s of the 17.85 s by the per-path runs of this phase. `built-app.test.ts` grew by the case of `endNow`, which waits out a bound of 300 ms for a shell that ignores the request to end.

`launcher-words.test.ts` stands within the `logic` budget: 0.08 s against 5 s (G10).
