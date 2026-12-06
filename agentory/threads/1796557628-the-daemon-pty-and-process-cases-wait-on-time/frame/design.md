# Design: the daemon's, pty and process cases wait on time or read before the daemon answers, and the suite keeps dead, useless and duplicated cases (#977)

## Grounding

The tree as read at `1f66f5615`, whose files outside `agentory/` `ad38bb2b5` holds unchanged (executed: `git diff --stat 1f66f5615 ad38bb2b5 -- ':!agentory'` printed nothing). #970's branch is read at `c92d7b068` (`git show origin/test/970-built-app-cases-keep-failing-on-the-hosted-runner:<path>`), which changes no path under `apps/desktop/src/` (executed: `git diff --stat origin/release/v0.5.0 c92d7b068 -- apps/desktop/src` printed nothing). The scope widened on 2026-12-06 (`routing.md` *The scope widened, 2026-12-06*; the issue's section *Widened on 2026-12-06*), and every issue it names was read whole, with its comments, on that day (executed: `gh issue view <N> --json body,comments`).

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *Waits* | A case waits on a state it can read, and a fixed wait is right only for a fact about time, with the comment that opens "A wait that measures time on purpose". *Scope* items 5 to 8, 11 and 12 apply it to every layer, and the operations of `## Rule changes` on *Waits* state the one helper, the one bound, the daemon's sign, the presses and the end of a case. |
| `docs/testing.md` *The layers* | `process` and `pty` files start git, a `Daemon` or a pty from the case's own process, so a stall of that process slows the daemon a case starts (G3). *Scope* item 4 slows those two layers, and no other. |
| `docs/testing.md` *The runs of a work item* | A phase runs the files that read what it changed, through the listing and the launcher, a run that can hold a `pty` file takes the launcher's turn, and the broad gate runs the whole suite once. *Scope* items 1, 2 and 4 change the launcher, the listing and the gate's slowed run, and the operations on that section state them. |
| `docs/testing.md` *Stand-ins* | A case makes each script it has something run through `stand-ins.ts`, a `gh` first on `PATH` among them. *Scope* item 13 gives every built-app case one. |
| `docs/testing.md` *`check` on GitHub* | `check.yml`'s macOS jobs run the install, and `rerun-unstarted.yml` reruns a job no runner took. *Scope* item 3 bounds the install and reruns a hung one. |
| `docs/testing.md` *The budget* | The gate's targets are read from one whole run. `frame/questions.md` Q1 gives the slowed run of the two layers its row once the orchestrator's broad gate has measured it. |
| `docs/testing.md` *A case that only reads an input is a call* | A case whose fact is how the daemon reads an input calls the reader. *Scope* item 9 keeps the cases of the issues end to end, since each issue's fact is the order of the daemon's acts. |
| `docs/roadmap.md` *Releases and the tracker* | A case that fails under load gets an issue that finds its cause, and the load is not its cause until a run shows it. *The ground* closes an issue where a run shows its case red as the issue saw it and the change turns it green, or where a run already named its cause and a merged change holds its *Done when*. |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | A new subject goes in a module of its own, and a file under `apps/desktop/test` stands around 800 lines and passes no 1000. *Scope* items 4 and 5 name the new modules (G9). |
| `CLAUDE.md` *Work items across sessions and machines* | A heavy check runs where its input changed. The slowed run of the two layers selects the files a change's test paths reach, as #970's selects the built-app files (`plan.md` *Alternatives considered*). |

The policy root has no index: `docs/README.md` does not stand (executed: `ls docs/`). Each `file:` of `## Rule changes` names `docs/testing.md` or its edition `docs/testing.ko.md`, read directly.

**G1. #970 holds the built-app side and changes the files this work builds on.** On its branch, `apps/desktop/test/built-app.ts` holds `STATE_MS = 30_000`, the default of `BuiltApp#until`, `#reload` and the presses; `apps/desktop/test/built-app-presses.ts` holds the presses, which wait until (a) the selector finds an element with a box, (b) the element at the box's middle is the element, inside it or around it, (c) nothing disables it, and (d) its box holds still across two frames, and then send the press and the release at once; `BuiltApp#cdp` refuses every `Input.` method, and `BuiltApp#rawInput` sends one as the page stands; `apps/desktop/test/answered-acts.ts` holds the signs of the daemon's answer to a person's stage, unstage and commit; `scripts/gate-slowed.mjs` runs the built-app files a change's paths under `apps/desktop/test/` reach, once, with `OWLERY_TEST_SLOW=1`; and `apps/desktop/test/chain-run.ts`'s client gains an `ms` argument on `message`, `chain`, `asked` and `startChain`, with a comment that the `process` and `pty` files keep `WAIT_MS`, 20 s (read; executed: `git diff origin/release/v0.5.0...c92d7b068`). #970's pull request #976 into `release/v0.5.0` was a draft on 2026-12-06 and closes #970 alone (executed: `gh pr view 976`; read: its `pr.md`). Its `gaps.md` *Not done* leaves to this work the five waits of 10 s of `role-session.test.ts`, and names five fixed waits for an absence in built-app files, of which `menu-dialogs.test.ts`'s waits 600 ms on the suite's clock for a timer of the page (read).

**G2. The wait helpers and their bounds today.** `apps/desktop/test/chain-run.ts` exports `until` with `WAIT_MS`, 20 s, and its client's `until` takes the same. `apps/desktop/test/daemon-run.ts`'s client's `until` gives up after 5 s. The projects `process` and `pty` carry a `testTimeout` of 20 s in `apps/desktop/vitest.config.mts`, and every project loads setup files there (read). `git grep -nE '(const|function) (pause|sleep|eventually|waitFor|until)\b|const until =|WAIT_MS|Date\.now\(\) \+' -- apps/desktop/test/` printed 145 lines in 57 files of every layer, `built-app.ts` and helpers #970 changes among them (executed). Over the 91 `process` and 75 `pty` files, the fixed waits `pause(N)`, `sleep(N)` and `setTimeout(…, N)` stand on 41 and 170 lines in 17 and 39 files, the comment "A wait that measures time on purpose" on 2 and 142 lines, and explicit bounds of `until` read 3 s 23 times, 5 s 4 times, 10 s 7 times, 15 s 5 times, 20 s 4 times, and once or more each 50 s, 60 s, 90 s and 180 s (executed: `grep -cE` and `grep -ohE` over the files whose first line names the layer). The searches read some spellings of a wait and are a sample.

**G3. A stall of the case's own process slows the daemon a case starts, and turned #925's case red.** In a `git clone --no-local` of this branch, a probe copy of `daemon-machine-queue.test.ts`, `test_tmp_slow.test.ts`, blocked its process's main thread with `Atomics.wait`, which uses no CPU, for a span after each span it ran. It ran through `OWLERY_BACKGROUND=1 caffeinate -s -i node scripts/test-in-electron.mjs test/test_tmp_slow.test.ts` in `apps/desktop`, under the launcher's turn, at 1-minute loads between 4.9 and 6.2:

| Setting | The file's 18 cases | #925's case |
|---|---|---|
| none | 7.96 s | passed |
| 20 ms blocked after each 20 ms | 11.3 s, 1.42 times | passed |
| 30 ms blocked after each 10 ms, first run | 15.4 s, 1.94 times | failed with `expected 'working' to be 'queued'`, the hosted failure's message |
| 30 ms blocked after each 10 ms, second run | 15.3 s, 1.92 times | passed |

The same setting ran `daemon-route-commit.test.ts`'s 17 cases in 32.4 s against 19.8 s, 1.63 times, all green, and a 1 ms timer of that run ticked 4,476 times in its 32.4 s, which shows the block held (executed: `probe-*.txt` and `probe-lag-38030.txt` in `/private/tmp/claude-501/s/176091547912/scratchpad/1796557628-the-daemon-pty-and-process-cases-wait-on-time/frame/`). An earlier setting, which blocked 30 ms at each tick of a 10 ms interval and slowed each git start by 40 ms, took 52.9 s, 6.6 times, and also failed #925's case. The hosted runner took a built-app file about 1.9 times as long as the owner's Mac (#970's G10). One run is one reading, not a rate.

**G4. The daemon's signs, act by act, for the cases of the class.** Read from the cases and the daemon's code:
- The answers that carry the request's `requestId` are `done`, `error`, `started`, `indexChanged`, `committed`, `pushed` and the other answers of `apps/desktop/src/shared/protocol.ts`. `inbox` is a broadcast; `machine`, `heavyRuns` and `addEnded` answer one client with no `requestId`. `apps/desktop/test/daemon-run.ts#settled` sends a start the daemon refuses and waits for its `error`, after which every message the daemon sent for the requests before it has arrived (read).
- A person's change of route (`apps/desktop/src/daemon/daemon-route.ts`, `changeRouteAtRequest`) stores the route, answers `done`, sends the lists and only then commits (read). A failed try of the route's or the words' commit (`apps/desktop/src/daemon/word-tries.ts`, `apps/desktop/src/daemon/daemon-word.ts`) sends the lists only where `routeOwed` or `wordOwed` changes, so the second and later failures send nothing, and the tries take their time from `Date.now()`, not from the `now` option of `DaemonOptions`. A try in flight holds the record staged between its `git add` and its reset (`apps/desktop/src/daemon/worktree-stands.ts`, `commitPaths`) (read, from a reader's account this framer spot-checked in `daemon-route.ts`).
- A commit of the person's words reads no branch at once; the new commit reaches the lists at the next commit poll, 3 s by default (`apps/desktop/src/daemon/daemon-reads.ts`). A route commit and a chain's stage read the branch at once (`readBranchNow`) (read).
- The merge watch (`apps/desktop/src/daemon/daemon-pull-request.ts`, `mergeRead`) checks that no chain runs when its read starts, and reads no owed route change (read).
- The memory sampler of a broad gate (`apps/desktop/src/daemon/daemon-gate.ts`, `watchMemory`) samples at the gate's start and every 5 s, and no option of the daemon reaches it. The agents' measure ticks every `measureMs` (`apps/desktop/src/daemon/daemon-machine.ts`) and calls the case's own `memoryOf` (read).
- #629's case stands in `apps/desktop/test/daemon-restart.test.ts`, a file of the layer `app` (executed: `head -1`), and #970's branch already gives its wait for the chain's four stages `STATE_MS` (executed: `git show …:apps/desktop/test/daemon-restart.test.ts | grep -n STATE_MS`).

**G5. Each issue's case still stands, and two readings answer an issue's question.** Every case the issues of *Scope* item 9 name stands under the title the issue gives (read). The `output` that #905's case met comes from the work item's shell pane, whose default command prints a second line 0.3 s after its first (`apps/desktop/test/daemon-role-sessions-cases.ts`, `withWorkItem`), and a stopped headless session sends no `output`, so it is no defect of the daemon. #951's second resume finds the first one's whole path ended under load and answers rightly that the process runs; the case above it in the same file already holds the adapter's listing (read). `pty.test.ts`'s case of #642 waits for the output through `collect`, which gives up after 5 s (read).

**G6. #67's branch changes files this work changes.** `git diff --name-only origin/release/v0.5.0...origin/feat/67-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed` printed `apps/desktop/src/daemon/daemon-pull-request.ts`, which adds the merge of a person's press and keeps `mergeRead`'s check of a running chain, `apps/desktop/test/chain-pull-request.test.ts`, `apps/desktop/test/chain-run.ts`, `apps/desktop/test/fixtures/sample-gh/gh`, `apps/desktop/test/screenshots-app.ts`, `apps/desktop/test/screenshots-views.ts`, `apps/desktop/src/renderer/renderer.ts`, and the new built-app file `apps/desktop/test/merge-pull-request-view.test.ts`, which waits a fixed 1 s before it asserts a refusal absent (executed, branch at `bb1754014` on 2026-12-06; read: #970's `gaps.md` *Not verified*).

**G7. Vitest lists cases without running them only by a static parse.** `vitest list --staticParse --json` collects the cases from the files' syntax, with no global setup and no import, and cannot evaluate a `skipIf` or `runIf` or name a case that a loop or `.each` makes; `vitest list` without it imports every file and runs the app layer's global setup, which builds `dist/` (read: vitest 4.1.12's `dist/chunks/cac.*.js` and `cli-api.*.js`).

**G8. A sample of the dead, useless and duplicated cases.** A scan of the files' syntax with TypeScript 5.9.3 over 314 test files read 4,309 static call sites of `it` and `test`, a count of the syntax, since 37 files use `.each` (executed: `scan.js` and `near.js` in `/private/tmp/claude-501/s/176091547912/scratchpad/1796557628-the-daemon-pty-and-process-cases-wait-on-time/dead/`).
- Dead: no `.skip`, `.todo`, `.only`, `.fails`, `xit` or `xdescribe` stands, and 39 sites are gated by `skipIf` or `runIf`. All but three open on a variable a script of `apps/desktop/package.json` sets, or on the platform. The three, two cases of `pane-memory.test.ts` and one of `pane-first-start.test.ts` gated by `OWLERY_PANE_ACCOUNT`, run only where a person sets that variable by hand, which only the test files' comments name. No helper export is unused everywhere: 51 exports are imported by no other file and used in their own (executed).
- Useless: 18 cases hold no assertion in their own body, and the 8 read each assert through a helper or a wait that throws. 48 sites use `toBeDefined()`, `not.toBeNull()`, `not.toThrow()` or `toBeGreaterThanOrEqual(0)`, and those read check a value that can fail. No `expect(<literal>)` stands (executed; the reading is a sample of 8 and of a few matchers).
- Duplicated: no two bodies longer than 40 characters are the same once whitespace is normalised, and the three titles that stand more than once each name another subject. Of 21 pairs of titles across files that share 80 % of their words, 2 read as candidates: `repositories.test.ts` and `daemon-repositories.test.ts` on a hidden repository shown again, at two layers, and `chain-command.test.ts` and `chain-start-stopped.test.ts` on the refusal of scenario 6 of #457 (executed; the reading is a sample of 21 pairs).
- Rules: 396 `check:` lines in `docs/*.md` and `agentory/threads/*/frame/design.md` name 248 test files, and 66 test files are named by none. A `check:` line names a file, not a case (executed).

So by this sample the removals come to a few cases, and the phase's judgment is in reading each candidate's path.

**G9. Sizes.** `wc -l` printed 437 lines for `apps/desktop/test/daemon-run.ts`, 493 for `apps/desktop/test/chain-run.ts` and 53 for `apps/desktop/vitest.config.mts` at `1f66f5615`, and at `c92d7b068` 98 for `scripts/gate-slowed.mjs`, 660 for `apps/desktop/test/built-app.ts`, 235 for `apps/desktop/test/built-app-presses.ts`, 164 for `apps/desktop/scripts/test-in-electron.mjs`, 103 for `apps/desktop/scripts/tests-reading.mjs`, 80 for `apps/desktop/src/renderer/press.ts`, 151 for `.github/scripts/rerun-unstarted.mjs` and 150 for `.github/workflows/check.yml` (executed). The guide is 800 and the limit 1000 (read: `scripts/file-sizes.mjs`). `built-app.ts` is the file a phase can carry past the guide, and *Scope* items 11 and 12 put their subjects in `built-app-presses.ts` and `running-case.ts`.

**G10. What #970 leaves of the built-app classes.**
- The press and the race with a redraw. A hosted `app` job at `c92d7b068` (run 47652013333, attempt 1) failed `new-inspection-view.test.ts` at `:205`: the press of New inspection landed on `p.way-back-says`, drawn in the commit bar's place after the case's second hand commit, between the harness's check of the button and the press (read: the newest comment on #970). The press module reads (a) to (d) in one evaluate and sends the press in a later call, and its note of where the press landed only names the miss in a failed wait (read: `built-app-presses.ts`). #970's crafter was fixing that failure on 2026-12-06 and may change the press.
- The presses at a point read from a box. `git grep -n -A2 'rawInput("Input.dispatchMouseEvent"'` at `c92d7b068` printed a press and a release at a point read from a box in `hand-git-view.test.ts`, `inspection-sheet-view.test.ts`, `pane-links.test.ts`, `screenshots-views.ts`, `terminal-pane.ts`, `theme-controls.test.ts`, `work-item-form.test.ts` and `work-item-menu.test.ts`, beside `built-app-presses.test.ts`'s own (executed). #970's rule sends a press at a place of a terminal's screen through the raw input, which checks nothing at the point (read: #970's `## Rule changes`).
- #653's cause is named by a hosted run: #970's G11 reads in the hosted log that the keyboard read came before the dialog's close event, and #970's *Scope* item 6 waits for that event (read).
- #879's case waits for the card shown, under the one bound, and reads the card's delay from the page's own clock at `c92d7b068` (read: `pane-links.test.ts`, the case "shows a card under a link the pointer rests on…").
- #957's case "reads its source again when the branch's head moves and at a press of Refresh, and keeps the person's scroll" reads the scroll once after the head moves, and #970 changed only its read after Refresh (read: `diff-view.test.ts`).
- #661's case reads the work item's id once, right after the wait for one repository under the search (read: `menu-dialogs.test.ts`).
- #636's newest hosted failures, "the window never showed no link under the pointer, and no card" at about 15 s, are waits #970's phase 3 moved from 15 s to 30 s (read: #636's comments; #970's `gaps.md`).

**G11. A case's async context marks each call its body makes, after Vitest ended it too.** A probe file `test_tmp_als.test.ts` stored a mark with `AsyncLocalStorage#enterWith` in a `beforeEach` and set it ended in an `afterEach`. Run with vitest 4.1.12 in Node, its first case ran out of its 250 ms and its body went on: each call the body made after the end read the first case's mark as ended and the context's `signal` as aborted, and the second case's calls, made between them, read the second case's mark (executed: `node …/apps/desktop/node_modules/vitest/vitest.mjs run --root /private/tmp/claude-501/s/176091547912/scratchpad/1796557628-the-daemon-pty-and-process-cases-wait-on-time/frame-2/probe-als`). The run was in Node and not in Electron's Node, which carries the same `async_hooks`.

**G12. The launcher runs every file when no file is named, and the listing names no built-app file for the app's own code.** `test-in-electron.mjs` hands its words to `vitest run` as they stand (read: its `main`), so a run with no file among them runs every file of the projects its words select. The scripts `test`, `test:unit` and `test:app` of `apps/desktop/package.json` run whole layers with no file named, and `check.yml` calls `test:unit` and `test:app` (read). `git grep -nE 'run test|test-in-electron|tests-reading|pnpm test' -- apps/desktop/role-bundle` printed nothing, so no text of the role bundle runs the whole suite (executed). `tests-reading.mjs` names a built-app file "only where its imports reach a path" (read: its header), so a change of the window's code names none (#854).

**G13. The install of the CI jobs has no bound of its own, and the rerun reads only a job no runner took.** `check.yml`'s jobs `unit` and `app` carry `timeout-minutes: 30` and a step named `install` with none of its own; no `.npmrc` stands at the top (read; executed: `git show c92d7b068:.npmrc` failed). `rerun-unstarted.mjs` reruns a job only where GitHub cancelled it with no step, no runner and the annotation `NOT_ACQUIRED`, at an attempt under 5, and `rerun-unstarted.yml` runs from the default branch's copy and checks out that branch's commit (read).

**G14. The daemon finds `gh` on the PATH the login shell answers.** `daemon-pull-request.ts`'s `githubCli` takes the `gh` option or the first `gh` on the environment's `PATH`, and `commandEnvironment` puts there the PATH that `gate.ts#loginPath` asks of the person's login shell (read). `BuiltApp.start` hands the app the suite's environment, `SHELL` and `PATH` among it, unless the case's `env` names others, and `shared-github-dialog.test.ts` gives the login shell a stand-in whose PATH puts `fixtures/sample-gh` first (read: `built-app.ts`, `fixtures/sample-pane.sh`).

**G15. The window's draw hold ends at a blur.** `apps/desktop/src/renderer/press.ts#holdDraws` holds the window's draws from a press of the main button to its release, a cancel, a pointer move with the button up, or the window's `blur` (read). #626's phase showed a `blur` dispatched right after the press fail its case with the gate's message (read: #626).

## Scope

In:

1. **The launcher refuses a list of no file (#932).** `apps/desktop/scripts/test-in-electron.mjs` behaves as H5 states, and the scripts of `apps/desktop/package.json` that run whole layers pass `--all`. Row A14.
2. **The listing names the built-app files the app's code reaches, and says when a path names no file (#854, #932).** `apps/desktop/scripts/tests-reading.mjs` behaves as H6 states. Rows A15 and A16.
3. **The install of the CI jobs ends at a bound of its own and is run again once (#719).** `.github/workflows/check.yml` and `.github/scripts/rerun-unstarted.mjs` behave as H8 states. No setting of `pnpm`'s fetch is added (`plan.md` *Alternatives considered*). Rows A17 and A18.
4. **The slowed process, in `apps/desktop/test/slowed-process.ts`, and the gate's slowed run of the layers `process` and `pty`.** The configuration loads the module for the projects `process` and `pty`, and it behaves as H1 states. `scripts/gate-slowed.mjs` lists and runs those layers' files as H2 states. Rows A1 to A4.
5. **One helper and one bound, in `apps/desktop/test/waits.ts`, and the case that runs, in `apps/desktop/test/running-case.ts`.** The modules hold what H3 and H4 state. `STATE_MS` moves to `waits.ts` from `apps/desktop/test/built-app.ts`, which takes it from there, and the case limit of the projects `process` and `pty` is read from it. Rows A5 and A6.
6. **Every wait of `apps/desktop/test/` goes through `waits.ts`.** The clients' `until` of `daemon-run.ts` and `chain-run.ts`, `chain-run.ts#until`, `BuiltApp#until`, and each per-file helper that waits for a state or waits a span of time hand their work to the module, and the per-file copies go (`## Removes`). A wait for a state that names a bound shorter than `STATE_MS` takes `STATE_MS`, the five waits of 10 s of `role-session.test.ts` among them (G1). A fixed wait with no comment that opens "A wait that measures time on purpose" waits for the state it stood in for, waits on the page's own clock where its fact is a timer of the page, as `menu-dialogs.test.ts`'s wait of 600 ms is (G1), or gains that comment where its fact is a time. A built-app file or helper keeps each wait's sign as #970 leaves it. Row A7.
7. **The time constants.** `waits.ts` holds the bound for a state, the polls' interval and the case limit's ratio to the bound. A number a case hands the daemon as an option, such as `wordRetryMs` or `measureMs`, and the span a wait that measures time on purpose waits, stay with their case: each is the case's input, and no bound of a wait.
8. **A case reads the daemon's record, store or git once the daemon's sign came.** A case of the layers `process` and `pty` that reads one of them after an act it sent waits first for a sign of G4: the reply with the act's `requestId`, the lists that carry the state the act set, `settled`'s refusal after the act's answer, or, for an act the daemon takes in its own time, a stand-in, a `gh` answer or a reader's promise the case holds until it has read. Row A8.
9. **The daemon's, `pty` and `process` issues of the class.** Each case below waits as item 8 states, and its phase shows it red as it stands, under H1 or with what it races held to the losing order (row A9):

    | Issue | Case | Sign or hold | Closes |
    |---|---|---|---|
    | #510 | `chain-gate.test.ts`, scenario F | The case's fact is the gate that runs again alone; its first, failed run can end before the sampler's first read (G4), so the first ledger entry's peak is a number or `null`. | yes |
    | #580, #667 | `daemon-route-commit.test.ts`, "tries a change whose commit keeps failing again after a wait that doubles at each failure" | The lists that hold the branch's head after the case's commit, before the change, as `failedOnce` in the same file waits, so no move of the head brings a try early (G4); the gaps between the hook's starts stay lower bounds. | yes |
    | #580 | `daemon-route-commit.test.ts`, "writes `routing.md` back as it stood where the commit fails" | The lists' `routeOwed` that waits for a retry, then the next try held before it stages while the case reads the worktree. | yes |
    | #586 | `daemon-word.test.ts`, "answers `done` and keeps the record written where the commit fails" | The lists' `wordOwed` that waits for a retry, then the next try held before it stages while the case reads the index. | yes |
    | #627 | `daemon-word-questions.test.ts`, "refuses an `answerQuestions` that leaves an open question out" | The lists that hold the earlier answer's commit, before the case clears its messages; a failure names every message it read. | where its phase shows the poll's lists failing the case as it stands; otherwise it stays, with the failure's message now written |
    | #642 | `pty.test.ts`, "shows a command's UTF-8 output, Korean included" | The session's exit, under the one bound, and a failure that says whether the exit came with no output. | yes |
    | #705 | `chain-pull-request.test.ts`, scenario 9 | A count of the watch's reads of the pull request in place of the wait of 500 ms, and the daemon's change of item 10. | yes, with item 10 |
    | #832 | `daemon-word-questions.test.ts`, "writes the answers of every work item of a ready request at once" | `done` with the request's `requestId`, then the first lists after it. | yes |
    | #905 | `daemon-role-sessions-end.test.ts`, "stops a working session at a client's request" | The stop's own `done`, and only the messages the case asserts; G5 answers the issue's question. | yes |
    | #925 | `daemon-machine-queue.test.ts`, "starts a queued session where a measure raises the proposal above the agents that run" | The reader's `memoryOf` held until the case has read `queued`. | yes |
    | #951 | `daemon-resume.test.ts`, the two resumes of one pane sent at once | The adapter's listing held while the second resume is sent, as the case above it holds it. | yes |

10. **The merge watch holds while a person's change of route is owed (#705).** `apps/desktop/src/daemon/daemon-pull-request.ts`'s merge watch sends no `pr merge` for a work item whose route change is stored and whose commit is owed, and reads again, just before it merges, that no chain of the work item runs. A case shows the window red before the daemon changes. Row A10.
11. **A press at a point, and a press that lands elsewhere (#663, #970's last hosted failure).** The presses of `apps/desktop/test/built-app-presses.ts` behave as H7 states. Each raw press at a point read from a box that G10 lists, and each further one the build meets, moves to the press at a point, unless its fact is the page as it stands. Rows A19 and A20.
12. **A call of an ended case (#698, #671).** Each call of `BuiltApp` reads H4 and fails at once where Vitest has ended the case that made it, naming that case, and sends nothing to the window. Row A21.
13. **A `gh` that is a stand-in for every built-app case (#855).** `BuiltApp.start` starts the app so that the `gh` its daemon finds (G14) is the case's own stand-in where the case names one, and otherwise a stand-in that answers no call: it exits non-zero with a line that names it and notes each call in the daemon's run folder. The app a person starts, with none of the suite's variables set, behaves as before. Row A22.
14. **A press keeps its click across a blur (#626).** `apps/desktop/src/renderer/press.ts`'s draw hold no longer ends at the window's `blur` alone: it ends at the main button's release, a cancel, a pointer move with the button up, or one second after a blur, whichever comes first. A person's press that a notification or another window interrupts keeps its click, and a hold whose release happened outside the window ends a second after the blur. Row A23.
15. **The built-app issues' own cases (#661, #957, #653, #879).** `menu-dialogs.test.ts`'s case of #661 reads the work item's id once the sidebar draws the work item's line under the search and the state. `diff-view.test.ts`'s case of #957 reads the scroll after the head moved once the redrawn files near the screen are drawn and the list has held still, by what the window draws and not by time. Each is shown red as it stands, under #970's slowed page or with what it races held, before its change. `terminal-basics.test.ts`'s case of #653 and `pane-links.test.ts`'s case of #879 change nothing here; each runs once slowed and its issue closes on #970's change (G10). Row A24.
16. **The dead, useless and duplicated cases of the whole suite.** Its phase finds each with the methods of `plan.md` *Alternatives considered*, removes or merges each one found, and writes each with its grounds in its phase record (row A11). It removes no case that is the last case of its file holding a rule whose `check:` line names the file (G8).
17. **The rules.** The rules this work adds and changes in `docs/testing.md` and `docs/testing.ko.md` stand in `## Rule changes`, which the settle after the release writes. The build edits no document of `docs/`.
18. **The cases.** The cases of the slowed process stand in `apps/desktop/test/slowed-process.test.ts`, those of the one helper and bound in `apps/desktop/test/waits.test.ts`, those of the case that runs and of a call of an ended case in `apps/desktop/test/running-case.test.ts`, those of the gate's slowed run in #970's `apps/desktop/test/gate-slowed.test.ts`, those of the launcher's list in `apps/desktop/test/launcher-list.test.ts`, those of the listing in `apps/desktop/test/tests-reading.test.ts`, those of the install's bound in `apps/desktop/test/check-workflow.test.ts` and of its rerun in `apps/desktop/test/rerun-unstarted.test.ts`, those of the presses in #970's `apps/desktop/test/built-app-presses.test.ts`, those of the stand-in for `gh` in `apps/desktop/test/built-app-gh.test.ts`, and those of the draw hold in `apps/desktop/test/press.test.ts`: the files the check lines of `## Rule changes` name.

**The ground: each issue and what this work does.** The issues are those of the issue's list, its section *Widened on 2026-12-06*, and the failure #970's last hosted run met.

| Issue | What this work does | Where |
|---|---|---|
| #510, #580, #586, #642, #667, #705, #832, #905, #925, #951 | Closes it. | *Scope* items 9 and 10 |
| #627 | Closes it where its phase shows the cause; otherwise takes part: the failure names what it read. | *Scope* item 9 |
| #932 | Closes it. | *Scope* items 1 and 2 |
| #854 | Closes it. | *Scope* item 2 |
| #719 | Closes it; the rerun part takes effect once the default branch holds it (H8). | *Scope* item 3 |
| #663 | Closes it. | *Scope* item 11 |
| The failure #970's last hosted run met | Holds its class in the harness; the case itself is #970's fix. | *Scope* item 11 |
| #698, #671 | Closes both: #671's own work item measured its cause, a body that ran out of time reloading under the next case (#698's body), and item 12 holds the second alternative of #671's *Done when*. | *Scope* item 12 |
| #855 | Closes it. | *Scope* item 13 |
| #626 | Closes it, by the second alternative of its *Done when*. | *Scope* item 14 |
| #661, #957 | Closes each where its phase shows the case red as it stands; otherwise takes part: the case waits for what it reads, and its issue stays for the next hosted failure. | *Scope* item 15 |
| #653, #879 | Closes each on #970's change: a hosted run named #653's cause and #970 waits for it, and #879's case already waits by a condition and keeps its fact (G10). | *Scope* item 15 |
| #636 | Takes part: items 6 and 12 hold the bound its newest failures met and the candidate cause #671 showed. It stays open, since no run names the call that met a navigation and its count of ten hosted jobs is a measurement. | *Scope*, out |
| #654, #672 | Leaves each: no run names #654's cause, and #672's lead was fixed by #704; each *Done when* waits for a hosted run that names a cause or for a count of hosted jobs. Item 12 removes one candidate cause of #654. | *Scope*, out |
| #964 | Leaves it: #966 fixed its cause, and its *Done when* is ten runs under `test:app`'s load with the page slowed, a run of the whole layer that no agent of this work takes. | *Scope*, out |
| #629, #630, #650 | Leaves each, as *Scope*, out states. | *Scope*, out |
| #679, #680, #681, #682, #981 | Leaves each: each asks the daemon to read the hosted runner's results, a subject of the product. | *Scope*, out |
| #980 | Leaves it: no failing case needs the daemon's clock for its retries. | *Scope*, out |

Out:

- **#636, #654, #672 and #964 beyond what the table gives them.** Each is a count of hosted jobs or a cause no run has named, and the orchestrator reads the draft's hosted jobs (A13) and each later hosted failure on its issue.
- **#629.** #970 gives its wait the bound of 30 s (G4), and its *Done when* is a count of ten gates and runner runs, which the orchestrator reads on the issue.
- **#630 and #650.** Each asks for a file's time in a quiet whole run and a cut where its cases' time stands (`docs/testing.md` *The budget*). This work's waits change those times, and the orchestrator reads the broad gate's layer report after it and comments on each.
- **#679, #680, #681, #682 and #981.** Each asks the daemon to read, keep, compare or answer the hosted runner's results: a ledger of failing cases, the merge that brought one, a slowed run of a hosted failure, a comment at a passing rerun, a count of `unit` failures. They are a subject of the product's own, its watch of a pull request's checks, and this work changes the suite, its harness, the gate and the CI's install. #981 and #679 stand as one subject for that later work.
- **#980.** The cases of #580 and #667 pass by their signs (*Scope* item 9) with the gaps between tries as lower bounds, so a slower clock only lengthens them. A clock of the daemon for its retries changes its timers for a gain no failing case needs, and #980 keeps it for the case it names.
- **The layer `logic`.** Its cases start no process and no daemon, so a stall of its process slows every act alike and races nothing.
- **A change of the daemon's code beyond item 10.** A per-try sign of the commits' retries, the daemon's own clock for them, and a read of the branch after a commit of the words fix no case here; *What the daemon could do beyond the issue* names them.
- **The roles' texts.** The role bundle names no run of the whole suite (G12), so #932 needs no text of it, and the class of a late read stays a rule of `docs/testing.md`, which review reads, as #970's frame gives for its class.
- **The jobs of `check.yml` beyond the install.** The hosted runner already runs slower than the owner's Mac (#970's G10).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1 The slowed process | Given `OWLERY_TEST_SLOW=1`, when a file of the layer `process` or `pty` runs, then its process blocks for 30 ms after each 10 ms it runs, from before its first case to its end. Given the variable absent or any other value, or a file of the layer `logic` or `app`, then nothing is blocked. | `apps/desktop/test/slowed-process.test.ts` |
| A2 The gate runs the touched daemon files slowed | Given a change whose paths under `apps/desktop/test/` reach files of the layers `process` and `pty`, when the suite passed, then the gate names those files and runs them once slowed, beside #970's slowed run of the built-app files, and fails where a slowed run fails, with no rerun alone. Given a change that reaches no file of the three layers, the gate says so and runs none. | `apps/desktop/test/gate-slowed.test.ts`, a case that runs `scripts/gate.mjs` itself |
| A3 Another run holds the machine | Given another worktree's run of a `pty` file, when the gate's slowed run of a list that holds a `pty` file starts, then it waits for the launcher's turn and says which run holds it. A list of `process` files alone takes no turn. | `apps/desktop/test/suite-turn.test.ts` holds the turn; the slowed run is a launcher run |
| A4 The gate is interrupted | When a signal ends the gate during its slowed run of the two layers, then the run ends and the gate ends by the same signal. | `apps/desktop/test/gate-slowed.test.ts` |
| A5 One bound | Given a wait for a state that names no bound, in any layer, then it fails after 30 s with a message that names what it waited for and the last value it read. Given a case of the layer `process` or `pty`, its limit stands at twice the bound, so a failed wait reports before Vitest ends the case. | `apps/desktop/test/waits.test.ts` |
| A6 A wait stops with its case | Given a case that Vitest ends at its limit while a wait of `waits.ts` still polls, then the wait reads its state no more under the cases after it. | `apps/desktop/test/waits.test.ts`, seen red with the stop taken out |
| A7 No other wait | Given the tree at the build's head, then no file of `apps/desktop/test/` but `waits.ts` defines a wait for a state or a fixed wait of its own, and each fixed wait carries the comment that opens "A wait that measures time on purpose". | The proofer, from the lists the records of the phases of *Scope* item 6 give |
| A8 A read after the daemon's sign | Given a case that sends an act and then reads the daemon's record, store or git, when the daemon answers late, as under H1, then the case reads once the sign of *Scope* item 8 came, and passes. | Each case of *Scope* item 9, under H1 |
| A9 The issues' cases | Given each case of *Scope* item 9 as it stood, when it runs under H1 or with what it races held to the losing order, then it fails as its issue says, and after the change it passes under H1. | The phase's record names how each was seen red; `daemon-machine-queue.test.ts` under H1 for #925 (G3) |
| A10 No merge while a route change is owed | Given a work item whose person changed its route, with the change stored and its commit owed, or whose chain starts again, when the merge watch reads its pull request, then no `pr merge` is sent until the commit has landed and the watch has read again that no chain runs. | `chain-pull-request.test.ts`, a case seen red against the daemon as it stood |
| A11 A removal keeps every rule pinned | Given a case that the phase of *Scope* item 16 removes or merges, then its phase record names the kind, the grounds, and for a case in a file a `check:` line names, the case of that file that still holds the rule. | The proofer and the inspector, from that phase's record |
| A12 The whole two layers slowed | Given this work's change of the helpers every daemon file imports, then the broad gate's slowed run runs every file of the layers `process` and `pty`, and each passes. | The orchestrator's broad gate, read in `trail/gate.md` |
| A13 The hosted runner | Given the head the inspection reads, when the draft pull request's `unit` and `app` jobs run up to three times, then no case of *Scope* items 9 and 15 fails. | The orchestrator, as `plan.md` *Phases* states |
| A14 An empty list | Given the launcher's words with no test file and no `--all`, when it starts, then it runs no vitest, takes no turn, prints one line that says the list of files was empty and names `--all`, and exits 1. Given `--all`, or a file, it runs as before. Given each of `test`, `test:unit` and `test:app`, it runs its layers whole. | `apps/desktop/test/launcher-list.test.ts`, a case that starts the launcher itself |
| A15 A path that names no file | Given a path that names no file or folder of the repository, when the listing runs over it beside paths that do, then it prints, on its error stream, one line that names it, lists the files the other paths reach, and exits as before. | `apps/desktop/test/tests-reading.test.ts` |
| A16 The app's code names the built-app files | Given a path the import graph of an entry `apps/desktop/build.mjs` bundles reaches, a file under `apps/desktop/src/renderer/` among them, when the listing runs over it, then it names every file of the layer `app`. Given a path no such graph reaches, it names none for that reason. | `apps/desktop/test/tests-reading.test.ts`, with a renderer path that only the bundle reaches |
| A17 The install's own bound | Given `.github/workflows/check.yml` in the tree, then each job that runs `pnpm install` does it in a step named `install` whose `timeout-minutes` stands under its job's. | `apps/desktop/test/check-workflow.test.ts`, which reads the file in the tree |
| A18 A hung or failed install runs again once | Given a completed run of `check` whose first attempt holds a job whose step `install` failed or ran out its time, when the rerun's command reads it, then it reruns that job once, and reruns none in a later attempt. A job whose later step failed is not rerun. | `apps/desktop/test/rerun-unstarted.test.ts`, with the stand-in for `gh` of `fixtures/rerun-unstarted/gh`; the rule first applies when the release merges into `main` (`plan.md` *Phases*) |
| A19 A press at a point | Given a press of a point of an element, when another element stands at that point, then the press waits within the one bound and fails naming what stands there; when the element stands there and (a), (c) and (d) of #970's H3 hold, it presses at the point. | `apps/desktop/test/built-app-presses.test.ts`, seen red against the raw press it replaces |
| A20 A press that lands elsewhere | Given a page that draws another element at the press's point between the check and the press, when the press's `pointerdown` arrives, then no listener of the page under the window's capture phase hears it, no click or context menu is raised, and the press is sent again once its element stands; at the bound the failure names what each press landed on. | `apps/desktop/test/built-app-presses.test.ts`, a page that redraws on the first `pointerdown`, seen red against the press as #970 leaves it |
| A21 A call of an ended case | Given a case that Vitest ends at its limit with a call of `BuiltApp` still to make, when its body makes that call, then the call fails at once naming the ended case and sends nothing, and the next case reads a window that call did not touch. | `apps/desktop/test/running-case.test.ts` and a built-app case of it that starts the app |
| A22 No case reaches the machine's `gh` | Given a built-app case that names no stand-in for `gh`, when its daemon calls `gh`, then the call reaches the suite's stand-in, which answers nothing and notes the call; given a case that names its own, the call reaches that one. | `apps/desktop/test/built-app-gh.test.ts`, a case that starts the built app and makes its daemon call `gh` |
| A23 A press across a blur | Given a press of the main button, when the window blurs before the release and the release comes within a second, then the draws stay held until the release and the click lands; given no release, the hold ends a second after the blur. | `apps/desktop/test/press.test.ts`, seen red against the hold as it stood; and #626's case of `theme-controls.test.ts` with a `blur` dispatched between its press and its release, in the built app |
| A24 The built-app issues' cases | Given the cases of #661 and #957 as they stood, when they run under #970's slowed page or with what they race held, then each fails as its issue says, and after the change each passes slowed; the cases of #653 and #879 pass one slowed run each. | The record of the phase of *Scope* item 15 names how each was seen red |

## What the daemon could do beyond the issue

- **The lists could carry a retried commit's count of tries and the time of its next try, on the daemon's own clock.** A person whose route change or words wait for a retry would see when the next try comes, and a case would read the daemon's own times in place of a held try. Today a second failure sends nothing (G4). This is outside the issue's scope.
- **The daemon could read the branch at once after a commit of a person's words, as it does after a route commit.** The window shows that commit up to 3 s late today (G4), and a case would have the lists for its sign. It is cheap, and it changes what a person sees, so it is outside the issue's scope.
- **The retries of the commits could take their time from the `now` option of `DaemonOptions`.** Filed as #980; *Scope*, out gives why this work leaves it.
- **The daemon could count each case's hosted failures across a pull request's `unit` and `app` jobs.** Filed as #981 beside the ledger of #679; *Scope*, out gives why this work leaves them.
- **The daemon, which runs `Tests reading paths` before a build, could hand the crafter the launcher's command with its files already listed, and refuse to start one with none.** #932's empty list came from an agent's own command around the listing; the daemon would then build the command from the listing it ran. This is outside the issue's scope.
- **The daemon could read a failed `install` step of a hosted job and say on the work item's line that the job died before any case ran.** Today a hung install reads as a failed `check` like any other, until someone opens the log (#719). This is outside the issue's scope.
- **The daemon's gate stage gets the launcher's refusal of an empty list, the listing's built-app files and the slowed run of the two layers with no change of the daemon**, since it runs the command `Broad gate` names and the command `Tests reading paths` names. The work delivers them.

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | The variable `OWLERY_TEST_SLOW`, which #970's H1 reads for the built app's page, now also read by each process that runs a file of the layers `process` and `pty`. Where it holds `1` in the run's environment, that process blocks its main thread for 30 ms after each 10 ms it runs, by a wait that uses no CPU, from before the file's first case to the process's end. Where it is absent or holds any other value, nothing is blocked. The layers `logic` and `app` read nothing of it beyond #970's H1. | `scripts/gate-slowed.mjs`; the slowed runs of phases 3 to 12; an agent that runs a file slowed by hand; `docs/testing.md` |
| H2 | The gate's slowed run, #970's H2 extended. Once the suite has passed, the gate takes the paths under `apps/desktop/test/` of the change its decision to run the suite read, and lists the files of the layers `process`, `pty` and `app` among what `Tests reading paths` prints for them. The built-app files run as #970's H2 states. The files of the layers `process` and `pty` run once in a launcher run of their own, `node scripts/test-in-electron.mjs <files>` in `apps/desktop`, with `OWLERY_TEST_SLOW=1` and `OWLERY_BACKGROUND=1`, whose launcher takes the machine's turn where a `pty` file is among them. Where the list is empty, the gate prints one line saying the change reaches no file of the three layers and exits 0, and starts no launcher. Otherwise it prints one line naming each run's files and the setting, exits 0 where each run passed and otherwise with the first failed run's exit code, and runs no file of a run again. Its last line gives the seconds each slowed run took, as #970's gives for the built-app run. A signal ends the run and the gate by that signal, a gate that cannot list the files fails with a line that says so, and no slowed run starts where the suite did not run or failed, as #970's H2 states. | The orchestrator and the inspector, through `trail/gate.md`; the daemon's gate stage; `docs/testing.md` |
| H3 | `apps/desktop/test/waits.ts`: `STATE_MS`, 30 000, the bound for a wait on a state in every layer; the polls' interval; one wait for a state, which polls a function until it gives a value, bounded by `STATE_MS` unless the caller names a longer bound, fails with a message naming what it waited for and the last value read, and reads nothing once Vitest has ended the case that made it (H4); and one wait that measures time on purpose, which takes the span and the reason. `apps/desktop/test/built-app.ts` imports `STATE_MS` from it and exports no copy, and `apps/desktop/test/chain-run.ts` exports no `until`. The case limit of the projects `process` and `pty` is twice `STATE_MS`, read from it. | Phases 5 to 12; every test file and helper; #67's cases once it merges the base; `docs/testing.md` |
| H4 | `apps/desktop/test/running-case.ts`, which the configuration loads as a setup file of every project. It marks each case's body as the case starts, so any call reads which case made it, wherever the call runs, and whether Vitest has ended that case, by its limit or otherwise (G11). | `waits.ts` (phase 4); `BuiltApp`'s calls (phase 10) |
| H5 | The launcher's list. `node scripts/test-in-electron.mjs` in `apps/desktop`, given words that name no test file and do not hold `--all`, starts no vitest and takes no turn, prints one line that says its list of files was empty and that `--all` runs every file of the projects its words select, and exits 1. Given `--all`, it removes the word and runs as before, with its other words, `--project` and `--shard` among them. Given a test file, it runs as before. The scripts `test`, `test:unit` and `test:app` of `apps/desktop/package.json` pass `--all`. | Every agent's and script's run of the launcher; `check.yml` through the scripts; `scripts/gate.mjs`; `docs/testing.md` |
| H6 | The listing, `apps/desktop/scripts/tests-reading.mjs`. For a given path that names no file or folder of the repository, it prints one line on its error stream that names the path, and goes on with the others; its standard output and exit code are as before. For a given path that the import graph of an entry `apps/desktop/build.mjs` bundles reaches, it also names every file of the layer `app`. | Every agent's narrow run; the daemon's run of `Tests reading paths`; `scripts/gate-reruns.mjs` and `scripts/gate-slowed.mjs`; `docs/testing.md` |
| H7 | The presses of `BuiltApp`, #970's H3 extended. A mouse press takes a point of its element in place of its middle, and waits until (a), (c) and (d) of #970's H3 hold and the element the page finds at that point is the element, inside it, or holds it. Where a press's `pointerdown` lands on an element that is not its element, inside it or holding it, the press reaches no listener of the page under the window's capture phase and raises no click and no context menu; the press waits again as above and is sent again, within the one bound, and the failure at the bound names what each press landed on. A press whose release lands elsewhere after the press arrived on its element fails as #970's press fails. The raw input stays for a press whose fact is the page as it stands, and no longer for a press at a point of an element. | Phases 11 and 12; every built-app file and helper; #67's cases once it merges the base; `docs/testing.md` |
| H8 | The install of `check.yml`. Each job that runs `pnpm install` runs it in a step named `install`, with a `timeout-minutes` of its own under the job's. `.github/scripts/rerun-unstarted.mjs` reruns, beside each job it reruns today, a job of a run of `check` whose step named `install` failed or ran out its time, where the run's attempt is its first, and prints one line naming the job and why. | `rerun-unstarted.mjs` and its case; the orchestrator, from a run's summary; `docs/testing.md` |

## Rule changes

- change
  file: docs/testing.md
  section: The runs of a work item
  from: A built-app file reads the built app, which no import names, so its run is the heavy command `test:app`, owed where a path its entry of `Check inputs` selects changed.
  to: A built-app file reads the built app, which no import of its own names, so the listing names every built-app file for a path the graph of the app bundle's entries in `apps/desktop/build.mjs` reaches. A path the build copies or runs and no entry's graph reaches, such as `src/renderer/index.html`, `src/renderer/themes.css`, `assets/` and `role-bundle/`, gets no built-app file from the listing, and for it, as for every path its entry of `Check inputs` selects, the built-app files run as the heavy command `test:app`.
    check: apps/desktop/test/tests-reading.test.ts
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: 빌드한 앱 파일은 어떤 import도 짚지 않는 빌드한 앱을 읽으므로, 그 실행은 무거운 명령 `test:app`이고, `Check inputs`의 그 항목이 고르는 경로가 바뀌었을 때 돌려야 합니다.
  to: 빌드한 앱 파일은 자기 import가 짚지 않는 빌드한 앱을 읽으므로, 이 명령은 `apps/desktop/build.mjs`가 묶는 앱 번들의 진입점 그래프가 닿는 경로마다 빌드한 앱 파일을 모두 꼽습니다. 빌드가 복사하거나 실행할 뿐 어느 진입점 그래프도 닿지 않는 경로, 곧 `src/renderer/index.html`, `src/renderer/themes.css`, `assets/`, `role-bundle/` 같은 경로에는 빌드한 앱 파일을 꼽지 않고, 그런 경로와 `Check inputs`의 그 항목이 고르는 모든 경로에는 빌드한 앱 파일을 무거운 명령 `test:app`으로 돌립니다.
    check: apps/desktop/test/tests-reading.test.ts
- change
  file: docs/roadmap.md
  section: Releases and the tracker
  from: **A job of the `check` or the `package` workflow that GitHub cancelled because no hosted runner took it is run again by the repository, and no other job is.**
  to: **A job of the `check` or the `package` workflow that GitHub cancelled because no hosted runner took it is run again by the repository, and so is a job of the first attempt of a run of `check` whose step `install` failed or ran out the step's own timeout; no other job is.** The step `install` of `check`'s `unit` and `app` jobs has a timeout of its own, 10 minutes under the job's 30, and a step that runs it out concludes `failure`, so a hung download ends the job early and the repository runs it once more; a later attempt, or a run of `package`, is not run again for its install, and the workflow prints a line saying why.
    check: apps/desktop/test/rerun-unstarted.test.ts apps/desktop/test/check-workflow.test.ts
- change
  file: docs/roadmap.ko.md
  section: 릴리스와 트래커
  from: **`check`와 `package` 워크플로의 job 가운데 GitHub이 호스팅 러너를 배정하지 못해 취소한 것은 저장소가 다시 실행하고, 그 밖의 job은 다시 실행하지 않습니다.**
  to: **`check`와 `package` 워크플로의 job 가운데 GitHub이 호스팅 러너를 배정하지 못해 취소한 것과, `check` 실행의 첫 시도에서 `install` 단계가 실패했거나 그 단계의 제한 시간을 다 쓴 job은 저장소가 다시 실행하고, 그 밖의 job은 다시 실행하지 않습니다.** `check`의 `unit`과 `app` job의 `install` 단계에는 job의 30분 아래로 10분의 제한 시간이 따로 있고, 그 시간을 다 쓴 단계는 `failure`로 끝나므로, 멈춘 다운로드는 job을 일찍 끝내고 저장소가 한 번 더 실행합니다. 이후 시도나 `package`의 실행은 설치 때문에 다시 실행하지 않고, 워크플로가 그 까닭을 한 줄로 남깁니다.
    check: apps/desktop/test/rerun-unstarted.test.ts apps/desktop/test/check-workflow.test.ts
- change
  file: docs/testing.md
  section: Waits
  from: A wait on a state, such as `apps/desktop/test/chain-run.ts#until` or a wait for a client's message, ends when the state comes, so a slow run waits longer and a fast run no longer than it needs.
  to: A wait on a state, such as `apps/desktop/test/waits.ts#until` or a wait for a client's message, ends when the state comes, so a slow run waits longer and a fast run no longer than it needs.
- change
  file: docs/testing.ko.md
  section: 기다림
  from: `apps/desktop/test/chain-run.ts#until`이나 클라이언트의 메시지를 기다리는 것처럼 상태를 기다리면 그 상태가 오는 순간 끝납니다.
  to: `apps/desktop/test/waits.ts#until`이나 클라이언트의 메시지를 기다리는 것처럼 상태를 기다리면 그 상태가 오는 순간 끝납니다.
- change
  file: docs/testing.md
  section: Waits
  from: **A wait for a state in a built-app file, or in a helper it imports, takes the harness's one bound for a state, and a case that pressed an act the daemon carries out in git reads git once, after the window shows the daemon's answer.** The bound is 30 s, the default of `BuiltApp`'s waits, and a wait for a state takes no shorter one; a shorter bound is right only for a wait that measures time on purpose, under the first rule of this section.
  to: **Every wait of a test file or a helper goes through `apps/desktop/test/waits.ts`, whose bound for a state, 30 s, every layer takes, and a case that pressed an act the daemon carries out in git reads git once, after the window shows the daemon's answer.** A wait for a state takes no shorter bound; a shorter one is right only for a wait that measures time on purpose, under the first rule of this section, and the module's wait for that takes its reason. The case limit of the layers `process` and `pty` is twice the bound, so a wait that runs out names what it read before Vitest ends the case. Before issue #977 the daemon's client gave up after 5 s, the chain's after 20 s and other files' waits after 3 s to 15 s, so a wait could give up with time left to its case, and the case limit of 20 s stood under the built app's bound. In 2026-11 and 2026-12 cases gave up under load after 5 s, one of them with no message recorded (#627, #642).
    check: apps/desktop/test/waits.test.ts
- change
  file: docs/testing.ko.md
  section: 기다림
  from: **빌드한 앱 파일이나 그것이 import하는 도우미에서 상태를 기다릴 때는 하네스가 상태에 주는 한 가지 한도를 쓰고, 데몬이 git으로 하는 일을 누른 테스트는 창이 데몬의 답을 보인 뒤에 git을 한 번 읽습니다.** 그 한도는 `BuiltApp`의 기다림이 기본으로 쓰는 30초이고, 상태를 기다리는 데에는 그보다 짧은 한도를 쓰지 않습니다. 더 짧은 한도는 이 절의 첫 규칙대로 일부러 시간을 재는 기다림에만 맞습니다.
  to: **테스트 파일과 도우미의 기다림은 모두 `apps/desktop/test/waits.ts`를 거치고, 모든 레이어가 그 모듈이 상태에 주는 한도 30초를 쓰며, 데몬이 git으로 하는 일을 누른 테스트는 창이 데몬의 답을 보인 뒤에 git을 한 번 읽습니다.** 상태를 기다리는 데에는 그보다 짧은 한도를 쓰지 않습니다. 더 짧은 한도는 이 절의 첫 규칙대로 일부러 시간을 재는 기다림에만 맞고, 그런 기다림을 위한 모듈의 기다림은 그 까닭을 받습니다. `process`와 `pty` 레이어의 테스트 한도는 이 한도의 두 배이므로, 다 기다린 기다림은 Vitest가 테스트를 끝내기 전에 읽은 것을 말합니다. 이슈 #977 전에는 데몬의 클라이언트가 5초, 체인의 클라이언트가 20초, 다른 파일의 기다림이 3초에서 15초 뒤에 그만두었으므로 테스트에 시간이 남은 채로 기다림이 끝날 수 있었고, 20초인 테스트 한도는 빌드한 앱의 한도보다 짧았습니다. 2026-11과 2026-12에 테스트들이 부하 아래에서 5초 뒤에 기다림을 그만두었고, 그 가운데 하나는 메시지가 어디에도 남지 않았습니다(#627, #642).
    check: apps/desktop/test/waits.test.ts
- add
  file: docs/testing.md
  section: Waits
  to: **A wait of `apps/desktop/test/waits.ts` reads nothing, and a call of `apps/desktop/test/built-app.ts#BuiltApp` fails at once naming its case and sends nothing, once Vitest has ended the case that made it.** Vitest ends a case at its limit and runs the next one while the ended case's body runs on: on the hosted runner in 2026-12 a body that ran out of time went on reloading the window and setting its throttle under the cases after it (#671, #698). `apps/desktop/test/running-case.ts` marks each case's body as it starts, so a call names the case that made it wherever it runs.
    check: apps/desktop/test/running-case.test.ts
- add
  file: docs/testing.ko.md
  section: 기다림
  to: **Vitest가 어떤 테스트를 끝낸 뒤에는 그 테스트가 부른 `apps/desktop/test/waits.ts`의 기다림이 아무것도 읽지 않고, 그 테스트가 부른 `apps/desktop/test/built-app.ts#BuiltApp`의 호출은 아무것도 보내지 않은 채 곧바로 실패하며 그 테스트의 이름을 댑니다.** Vitest는 한도에 닿은 테스트를 끝내고 다음 테스트를 돌리지만, 끝난 테스트의 본문은 계속 돕니다. 2026-12에 호스팅 러너에서 시간이 다 된 본문이 뒤의 테스트들 아래에서 창을 다시 불러오고 그 속도 제한을 계속 걸었습니다(#671, #698). `apps/desktop/test/running-case.ts`는 테스트의 본문이 시작할 때 표시를 달아 두므로, 호출은 어디서 돌든 자기를 부른 테스트를 댑니다.
    check: apps/desktop/test/running-case.test.ts
- add
  file: docs/testing.md
  section: Waits
  to: **A press of `BuiltApp` at a point of its element waits as a press at its middle waits, with the element read at that point, and a press whose `pointerdown` lands on another element reaches no listener of the page under the window's capture phase, raises no click, and is sent again once its element stands.** A press read from a box and sent with no check of what stood there landed elsewhere when the layout moved (#560, #663), and on 2026-12-06 the hosted runner drew a place again between the harness's check of a button and its press, so the press landed on the paragraph drawn in the button's place (#970). The raw input stays for a press whose fact is the page as it stands.
    check: apps/desktop/test/built-app-presses.test.ts
- add
  file: docs/testing.ko.md
  section: 기다림
  to: **`BuiltApp`이 요소의 한 점을 누를 때는 한가운데를 누를 때처럼 기다리되 그 점에서 요소를 읽고, `pointerdown`이 다른 요소에 떨어진 누르기는 창의 캡처 단계 아래에 있는 페이지의 어떤 리스너에도 닿지 않고 클릭도 일으키지 않은 채, 요소가 다시 설 때 다시 보냅니다.** 상자에서 읽은 점을 그 자리에 무엇이 있는지 보지 않고 누르면 레이아웃이 움직였을 때 다른 곳에 떨어졌고(#560, #663), 2026-12-06에 호스팅 러너는 하네스가 버튼을 확인한 뒤 누르기 전에 그 자리를 다시 그려, 누르기가 버튼 자리에 새로 그린 문단에 떨어졌습니다(#970). 날 입력은 페이지가 서 있는 그대로 누르는 것이 사실인 테스트에만 남습니다.
    check: apps/desktop/test/built-app-presses.test.ts
- change
  file: docs/testing.md
  section: Waits
  from: A case whose fact is a press of the page as it stands, such as a press of a disabled control, a press at a place of a terminal's screen, a drag or a composition, sends it through the harness's raw input.
  to: A case whose fact is a press of the page as it stands, such as a press of a disabled control, a drag or a composition, sends it through the harness's raw input.
    check: apps/desktop/test/built-app-presses.test.ts
- change
  file: docs/testing.ko.md
  section: 기다림
  from: 꺼진 컨트롤을 누르는 것, 터미널 화면의 한 자리를 누르는 것, 끌기, 조합처럼 페이지가 서 있는 그대로 누르는 것이 사실인 테스트는 하네스의 날 입력으로 보냅니다.
  to: 꺼진 컨트롤을 누르는 것, 끌기, 조합처럼 페이지가 서 있는 그대로 누르는 것이 사실인 테스트는 하네스의 날 입력으로 보냅니다.
    check: apps/desktop/test/built-app-presses.test.ts
- add
  file: docs/testing.md
  section: Waits
  to: **A case that reads the daemon's record, its store or git after an act it sent reads them once the daemon's sign that it answered the act has come, and a case whose fact turns on a timer of the daemon holds what the timer waits on rather than reading the wall clock.** A sign is the answer that carries the act's `requestId`, the lists that carry the state the act set, or the refusal `apps/desktop/test/daemon-run.ts#settled` waits for after the act's answer. For an act the daemon takes in its own time, such as the next try of a refused commit or a measure of the agents, the case holds the stand-in, the `gh` answer or the reader it gave the daemon until it has read, and then lets it go. The daemon runs in the case's own process, and on a slower machine its act lands after the case's read: on the hosted runner and in loaded gates in 2026-12, cases read the lists before the answer's `done` (#832), a session's state before a measure moved it (#925), and the index while a retry held the record staged (#586).
    check: apps/desktop/test/daemon-machine-queue.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-word.test.ts
- add
  file: docs/testing.ko.md
  section: 기다림
  to: **자기가 보낸 일 뒤에 데몬의 기록이나 저장소나 git을 읽는 테스트는 데몬이 그 일에 답했다는 표시가 온 뒤에 읽고, 데몬의 타이머에 걸린 것이 사실인 테스트는 벽시계를 읽는 대신 그 타이머가 기다리는 것을 붙잡습니다.** 표시는 그 일의 `requestId`를 단 답, 그 일이 정한 상태를 담은 목록, 또는 그 일의 답 뒤에 `apps/desktop/test/daemon-run.ts#settled`가 기다리는 거절입니다. 거절된 커밋의 다음 시도나 에이전트 측정처럼 데몬이 제 때에 하는 일에서는, 테스트가 데몬에게 준 대역 스크립트나 `gh`의 답이나 읽는 함수를 다 읽을 때까지 붙잡았다가 놓습니다. 데몬은 테스트의 프로세스 안에서 돌고, 더 느린 기기에서는 데몬의 일이 테스트가 읽은 뒤에 끝납니다. 2026-12에 호스팅 러너와 부하가 걸린 전체 검사에서 테스트들이 답의 `done` 전에 목록을 읽었고(#832), 측정이 세션의 상태를 옮기기 전에 그 상태를 읽었고(#925), 다시 시도하는 커밋이 기록을 스테이징한 동안 인덱스를 읽었습니다(#586).
    check: apps/desktop/test/daemon-machine-queue.test.ts apps/desktop/test/daemon-word-questions.test.ts apps/desktop/test/daemon-word.test.ts
- add
  file: docs/testing.md
  section: Stand-ins
  to: **A built-app case starts the app with a `gh` that is a stand-in: the one the case names, or one that answers no call, exits non-zero and notes the call in the daemon's run folder.** The daemon calls `gh` from the PATH the login shell answers, and before issue #855 a built-app case that started the app with the machine's own shell kept from calling the machine's `gh`, with its login, only because its fixture held no GitHub `origin`.
    check: apps/desktop/test/built-app-gh.test.ts
- add
  file: docs/testing.ko.md
  section: 대역 스크립트
  to: **빌드한 앱 테스트는 대역인 `gh`로 앱을 띄웁니다. 테스트가 이름 붙인 것이거나, 어떤 호출에도 답하지 않고 0이 아닌 값으로 끝나며 그 호출을 데몬의 실행 폴더에 적는 것입니다.** 데몬은 로그인 셸이 답한 PATH에서 `gh`를 부르고, 이슈 #855 전에는 기기의 셸로 앱을 띄운 빌드한 앱 테스트가 기기의 `gh`를 그 로그인으로 부르지 않은 까닭이 그 픽스처에 GitHub `origin`이 없었다는 것 하나뿐이었습니다.
    check: apps/desktop/test/built-app-gh.test.ts
- change
  file: docs/testing.md
  section: The runs of a work item
  from: **After the suite passes, the broad gate runs once more, with the window's page slowed, each built-app file that the change's paths under `apps/desktop/test/` reach, and a phase that adds or changes a built-app case runs its file so once before it hands back.**
  to: **After the suite passes, the broad gate runs once more, slowed, each file of the layers `process`, `pty` and `app` that the change's paths under `apps/desktop/test/` reach, and a phase that adds or changes a case of those layers runs its file so once before it hands back.** The files of the layers `process` and `pty` run in a launcher run of their own, which takes the machine's turn where a `pty` file is among them.
    check: apps/desktop/test/gate-slowed.test.ts apps/desktop/test/slowed-page.test.ts apps/desktop/test/slowed-process.test.ts
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: **테스트 묶음이 통과하면 전체 검사는 바뀐 것 가운데 `apps/desktop/test/` 아래 경로가 닿는 빌드한 앱 파일을 창의 페이지를 느리게 해서 한 번 더 돌리고, 빌드한 앱 테스트를 더하거나 바꾼 단계는 넘기기 전에 그 파일을 그렇게 한 번 돌립니다.**
  to: **테스트 묶음이 통과하면 전체 검사는 바뀐 것 가운데 `apps/desktop/test/` 아래 경로가 닿는 `process`, `pty`, `app` 레이어의 파일을 느리게 해서 한 번 더 돌리고, 그 레이어의 테스트를 더하거나 바꾼 단계는 넘기기 전에 그 파일을 그렇게 한 번 돌립니다.** `process`와 `pty` 레이어의 파일은 따로 한 번의 실행기 실행으로 돌고, 그 가운데 `pty` 파일이 있으면 기기의 차례를 받습니다.
    check: apps/desktop/test/gate-slowed.test.ts apps/desktop/test/slowed-page.test.ts apps/desktop/test/slowed-process.test.ts
- add
  file: docs/testing.md
  section: The runs of a work item
  to: **Under `OWLERY_TEST_SLOW=1` the process that runs a file of the layer `process` or `pty` blocks itself for 30 ms after each 10 ms it runs, so the daemon a case starts in it, the daemon's timers and its reading of what its children print come later, and no other process of the machine is loaded.** The block is a wait that uses no CPU, so the run slows its own cases and not another worktree's. On 2026-12-06 it ran `daemon-machine-queue.test.ts` in 15.4 s against 7.96 s and turned #925's case red in one run of two, with the hosted runner's message, and ran `daemon-route-commit.test.ts` in 32.4 s against 19.8 s; a block of 20 ms after each 20 ms ran the first file in 11.3 s and turned nothing red. A phase runs its file slowed with `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`.
    check: apps/desktop/test/slowed-process.test.ts
- add
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  to: **`OWLERY_TEST_SLOW=1` 아래에서 `process`나 `pty` 레이어의 파일을 돌리는 프로세스는 10ms 일할 때마다 30ms씩 스스로 멈추므로, 테스트가 그 안에서 띄운 데몬과 데몬의 타이머와 자식 프로세스의 출력을 읽는 일이 늦어지고, 기기의 다른 프로세스에는 부하를 주지 않습니다.** 멈춤은 CPU를 쓰지 않는 기다림이므로, 이 실행은 다른 worktree의 테스트가 아니라 제 테스트만 느리게 합니다. 2026-12-06에 이 설정은 `daemon-machine-queue.test.ts`를 7.96초 대신 15.4초에 돌렸고 두 번 가운데 한 번 #925의 테스트를 호스팅 러너의 메시지 그대로 실패시켰으며, `daemon-route-commit.test.ts`를 19.8초 대신 32.4초에 돌렸습니다. 20ms 일할 때마다 20ms 멈추는 설정은 앞의 파일을 11.3초에 돌렸고 아무것도 실패시키지 않았습니다. 단계는 `apps/desktop`에서 `OWLERY_TEST_SLOW=1 node scripts/test-in-electron.mjs test/<file>`로 그 파일을 느리게 돌립니다.
    check: apps/desktop/test/slowed-process.test.ts
- add
  file: docs/testing.md
  section: The runs of a work item
  to: **A run of the launcher whose words name no test file runs nothing, says that its list of files was empty, and exits 1, unless its words hold `--all`, which the scripts `test`, `test:unit` and `test:app` of `apps/desktop/package.json` pass, and the listing says on its error stream each given path that names no file of the repository.** An agent hands the launcher the files the listing printed for its change, and a listing that printed nothing made that a run of every file: in release 0.5.0 a crafter's run of a few files took about 394 s over 288 files and held the machine's turn for that long (#932).
    check: apps/desktop/test/launcher-list.test.ts apps/desktop/test/tests-reading.test.ts
- add
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  to: **테스트 파일을 하나도 짚지 않은 실행기 실행은 아무것도 돌리지 않고, 파일 목록이 비었다고 말한 뒤 1로 끝나며, 단어에 `--all`이 있을 때만 모두 돌립니다. `apps/desktop/package.json`의 `test`, `test:unit`, `test:app` 스크립트가 그것을 넘기고, 목록 명령은 저장소의 어떤 파일도 짚지 않는 경로를 받으면 그 경로를 오류 스트림에 말합니다.** 에이전트는 목록 명령이 자기 변경에 대해 찍은 파일을 실행기에 넘기는데, 목록이 아무것도 찍지 않으면 그 실행은 모든 파일의 실행이 되었습니다. 릴리스 0.5.0에서 crafter가 몇 파일만 돌리려던 실행이 288개 파일에 약 394초 걸렸고, 그동안 기기의 차례를 쥐었습니다(#932).
    check: apps/desktop/test/launcher-list.test.ts apps/desktop/test/tests-reading.test.ts
- change
  file: docs/testing.md
  section: The runs of a work item
  from: A built-app file reads the built app, which no import names, so its run is the heavy command `test:app`, owed where a path its entry of `Check inputs` selects changed.
  to: A built-app file reads the built app, which no import names, so the listing names every built-app file for a path that the import graph of an entry `apps/desktop/build.mjs` bundles reaches, and their run in one batch is the heavy command `test:app`, owed where a path its entry of `Check inputs` selects changed. Before issue #854 the listing named none for such a path, and in release 0.4.0 a change of a dialog's window code broke a built-app file that the listing for that change did not name.
    check: apps/desktop/test/tests-reading.test.ts
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: 빌드한 앱 파일은 어떤 import도 짚지 않는 빌드한 앱을 읽으므로, 그 실행은 무거운 명령 `test:app`이고, `Check inputs`의 그 항목이 고르는 경로가 바뀌었을 때 돌려야 합니다.
  to: 빌드한 앱 파일은 어떤 import도 짚지 않는 빌드한 앱을 읽으므로, 목록 명령은 `apps/desktop/build.mjs`가 묶는 진입점의 import 그래프가 닿는 경로에 대해 빌드한 앱 파일을 모두 짚고, 그 파일들을 한 번에 돌리는 실행은 무거운 명령 `test:app`이며, `Check inputs`의 그 항목이 고르는 경로가 바뀌었을 때 돌려야 합니다. 이슈 #854 전에는 목록 명령이 그런 경로에 대해 아무 파일도 짚지 않았고, 릴리스 0.4.0에서 대화 상자의 창 코드를 바꾼 변경이 그 변경의 목록이 짚지 않은 빌드한 앱 파일을 깨뜨렸습니다.
    check: apps/desktop/test/tests-reading.test.ts
- add
  file: docs/testing.md
  section: `check` on GitHub
  to: **The step `install` of each macOS job of `check.yml` ends at a timeout of its own, under its job's, and `rerun-unstarted.yml` reruns once a job of a run's first attempt whose `install` failed or ran out its time.** A download that stalls keeps `pnpm install` waiting while its connection stays open: on 2026-12-03 the step printed nothing for 20 minutes until a person cancelled it, and on 2026-12-02 the rebuild of `node-pty` failed to fetch Node's headers (#719). GitHub starts the rerun's workflow from the default branch's copy, so the rerun takes effect once the default branch holds it.
    check: apps/desktop/test/check-workflow.test.ts apps/desktop/test/rerun-unstarted.test.ts
- add
  file: docs/testing.ko.md
  section: GitHub의 `check`
  to: **`check.yml`의 macOS 작업마다 있는 `install` 단계는 작업의 시한보다 짧은 자기 시한에 끝나고, `rerun-unstarted.yml`은 실행의 첫 시도에서 `install`이 실패했거나 시한이 다 된 작업을 한 번 다시 돌립니다.** 내려받기가 멈추어도 연결이 열려 있는 동안 `pnpm install`은 기다립니다. 2026-12-03에 그 단계는 사람이 취소할 때까지 20분 동안 아무것도 찍지 않았고, 2026-12-02에는 `node-pty`를 다시 빌드하다 Node의 헤더를 받지 못했습니다(#719). GitHub은 다시 돌리는 워크플로를 기본 브랜치의 사본으로 시작하므로, 다시 돌리기는 기본 브랜치가 그것을 담은 뒤부터 듣습니다.
    check: apps/desktop/test/check-workflow.test.ts apps/desktop/test/rerun-unstarted.test.ts

The `change` operations on the one bound and on the raw input under *Waits*, and on the slowed run under *The runs of a work item*, quote in `from:` text that #970's `## Rule changes` adds, as `c92d7b068` holds it; the settle applies #970's operations first, since #970 merges first.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The bound of 20 s of the chain's waits | `apps/desktop/test/chain-run.ts#WAIT_MS` | `STATE_MS` of `apps/desktop/test/waits.ts` (*Scope* item 5) |
| The chain's own wait for a state | `apps/desktop/test/chain-run.ts#until` | The wait of H3; the chain client's `until` hands its work to it (*Scope* item 6) |
| The daemon client's own poll and its bound of 5 s | `apps/desktop/test/daemon-run.ts#client`, its `until` | The wait of H3 (*Scope* item 6) |
| The bound for a state in the built-app harness | `apps/desktop/test/built-app.ts#STATE_MS` | `apps/desktop/test/waits.ts#STATE_MS`, which `built-app.ts` takes (*Scope* item 5) |
| The built-app harness's own poll | `apps/desktop/test/built-app.ts#BuiltApp`, its `until` | The wait of H3, which `BuiltApp#until` hands its work to (*Scope* item 6) |
| The per-file waits for a state | `apps/desktop/test/archive-earlier-daemon.test.ts#eventually`, `apps/desktop/test/daemon-restart.test.ts#eventually`, `apps/desktop/test/keep-awake.test.ts#until`, `apps/desktop/test/source-reads.test.ts#until`, `apps/desktop/test/worktree-snapshot.test.ts#until`, `apps/desktop/test/suite-turn.test.ts#until`, `apps/desktop/test/role-session-cases.ts#waitFor`, `apps/desktop/test/pane-first-start.test.ts#until`, the client `until` of `apps/desktop/test/accounts-cases.ts`, and the local `until` of `apps/desktop/test/chain-pull-request.test.ts`, `apps/desktop/test/machine-dialog.test.ts`, `apps/desktop/test/pane-memory.test.ts` and `apps/desktop/test/pane-session.test.ts` | The wait of H3 (*Scope* item 6) |
| The per-file fixed waits | `apps/desktop/test/archive-earlier-daemon.test.ts#sleep`, `apps/desktop/test/daemon-restart.test.ts#sleep`, `apps/desktop/test/launch.ts#sleep`, `apps/desktop/test/memory.ts#sleep`, `apps/desktop/test/daemon-inbox-cases.ts#pause`, `apps/desktop/test/daemon-role-sessions-cases.ts#pause`, `apps/desktop/test/interrupted-turn.ts#pause`, `apps/desktop/test/session-log.test.ts#pause`, `apps/desktop/test/pane-first-start.test.ts#pause`, and the local `pause` of `apps/desktop/test/daemon-machine-awake.test.ts`, `apps/desktop/test/daemon-machine-queue.test.ts`, `apps/desktop/test/daemon-pull-request.test.ts`, `apps/desktop/test/daemon.test.ts`, `apps/desktop/test/heavy-run.test.ts`, `apps/desktop/test/pane-memory.test.ts` and `apps/desktop/test/pane-session.test.ts` | The wait that measures time on purpose of H3, a wait for the state the pause stood in for, or a wait on the page's own clock (*Scope* item 6) |
| The case limit of 20 s of the layers `process` and `pty` | `apps/desktop/vitest.config.mts#projectsOf`, its `testTimeout` | Twice `STATE_MS` (H3) |
| The wait of 500 ms that expects no merge | `apps/desktop/test/chain-pull-request.test.ts`, scenario 9 | A count of the watch's reads (*Scope* item 9) |
| The raw presses at a point read from a box | `apps/desktop/test/hand-git-view.test.ts`, `apps/desktop/test/inspection-sheet-view.test.ts`, `apps/desktop/test/pane-links.test.ts`, `apps/desktop/test/screenshots-views.ts`, `apps/desktop/test/terminal-pane.ts`, `apps/desktop/test/theme-controls.test.ts`, `apps/desktop/test/work-item-form.test.ts` and `apps/desktop/test/work-item-menu.test.ts`, each press and release `rawInput` sends at such a point (G10) | The press at a point of H7, unless the press's fact is the page as it stands (*Scope* item 11) |
| The end of the draw hold at a blur alone | `apps/desktop/src/renderer/press.ts#holdDraws`, its listener of `blur` | The hold's end a second after a blur, or at the release (*Scope* item 14) |
| A run of every file where the launcher is given none | `apps/desktop/scripts/test-in-electron.mjs#main`, its run of `vitest run` with no file | The refusal of H5; a whole run asks for it with `--all` (*Scope* item 1) |

The cases the phase of *Scope* item 16 removes are named in its phase record, where `docs/running/the-agent-set.md` *What each party writes, and when* places a removal the frame could not name.

The slowed run this work extends adds no gate of its own: it widens #970's step to the two layers, and nothing that stood for this class before can go, since no check or step held it. The rerun of a failed install widens `rerun-unstarted.mjs`'s rule and adds no workflow.
Framed 2026-12-06 by framer, before the build.
