# Design: the built-app layer is measured and cut (#376)

## Grounding

The tree as read at `959c31ba`, the branch's routing commit on `647b901e`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *The layers*, the table's `app` row | The built-app files run "one file at a time, after the other three layers". This work changes the row to three files at a time (*Rule changes*) |
| `docs/testing.md` *The layers*, **Each built-app file that starts the app launches one of its own** | Stays. One app shared by every file was measured to save 507 ms a launch (`apps/desktop/measurements/built-app-launch.md`), and the probe below finds no larger cost in the start |
| `docs/testing.md` *Waits* | A fixed wait is right where its fact is that something does not happen within a time, or that a limit passes. This work keeps that rule, and adds how often an absence is waited for (*Rule changes*) |
| `docs/testing.md` *The budget*, **No file is split to pass its budget** | Stays. After phase 2 the longest file is about a third of the layer's sum, so a split would buy a few seconds (`plan.md` *Alternatives considered*) |
| `docs/testing.md` *The budget*, the targets table | The built-app layer's target is 210 s and one whole verification's 320 s. The issue asks for 5 min. This work sets 90 s and 300 s (*Rule changes*, `questions.md` Q1) |
| `docs/testing.md` *How a run is measured* and *The runs of a work item* | A measuring run runs alone with the load read before and after. A phase that changes what the built app is built from runs `OWLERY_BACKGROUND=1 pnpm run test:app` once at its end. The whole run and the broad gate are the orchestrator's |
| `docs/architecture.md` *Measure before building* | An agent's start of the app sets `OWLERY_BACKGROUND=1`. Every probe below did |
| `docs/product.md` | Owlery is first a development tool, so the minutes of a verification the owner waits for are the product's own cost |

How each fact below was reached. *Probe* means a run in `<scratch>/clone`, a `git clone --no-local` of the worktree at `959c31ba` with the worktree's `node_modules` linked in, from `apps/desktop`, as `OWLERY_BACKGROUND=1 ELECTRON_OVERRIDE_DIST_PATH=<electron dist> node scripts/test-in-electron.mjs <at most three files> --reporter=default --reporter=json`, one command at a time, alone on the owner's Mac. `<scratch>` is `/private/tmp/claude-501/-Users-yc-Documents-GitHub-owlery/74f0a312-3b8c-4449-8ec0-7ef88f3a07cf/scratchpad/1795904036-the-built-app-layer-is-measured-and-cut/frame`. The profiled runs added `test/test_tmp_profile.ts` to the `app` project's `setupFiles` in the clone. It sums, for each case, the time in `BuiltApp#until`, `#evaluate` and `#cdp`, the time of `BuiltApp.start` and `buildApp`, and the delay of each `setTimeout` of 20 ms or more that a line of a test file asks for, by that line. A delay summed is the time asked for, so it is a lower bound of the time spent.

| Fact | Label | Source |
|---|---|---|
| Each built-app file run alone, profiled, on 2026-11-29 at loads between 1.58 and 2.90 before and after: `terminal-basics` 71.6 s (40 cases), `daemon-restart` 31.8 s, `work-item-menu` 17.2 s, `work-item-form` 13.8 s, `approval-line` 11.0 s, `inspection-sheet-view` 7.7 s, `korean-input` 7.4 s, `machine-dialog` 6.0 s, `decisions-and-questions` 4.5 s, `role-bundle` 3.9 s, `theme-controls` 2.5 s, `keep-awake` 2.2 s, `notification-click` 2.2 s, `records-dialog` 2.0 s, `memory` 0.4 s. `launch`, `screenshots`, `pane-session` and `role-session` skip their cases without their variables. The files sum to 184.1 s, and the seven commands took 188.7 s, against W1's span of 186.3 s for the layer | executed | the reporter's file lines in `<scratch>/p2.log` and `sA.log` to `sF.log`; loads in `<scratch>/*-load.txt` |
| An unprofiled run of `terminal-basics.test.ts` alone took 74.3 s, its cases 71.4 s, at loads 1.60 and 1.75 | executed | `<scratch>/p1.log`, `p1-terminal-basics.json` |
| **The app's start and its build are not the cause.** Each file's `buildApp` took 0.17 to 0.23 s and its `BuiltApp.start` 0.32 to 0.40 s, about 8 s across the files that start an app | executed | the `(hooks)` bucket of each file in `<scratch>/prof-*/` and `prof2/`, read with `<scratch>/read_prof.py` |
| **`terminal-basics.test.ts` spends 43.3 s of its 70.2 s of cases in delays its own lines ask for.** 14.0 s at line 757, the 500 ms that `opened` waits after the opener's list has reached its count, 28 times. 9.5 s at line 666, the polls of `linkAt`, which waits a whole second at each cell where the case expects no link: lines 1016, 1018, 1021, 1026, 1027, 1030, 1200, 1451, 1459 and 1460. 4.5 s at line 763, the 500 ms of `handedMeanwhile`, 9 times. 4.8 s at line 630, the polls of `comeOnto`, which wait on a state and hold the card's 300 ms pause. About 10.5 s at single waits of 300 ms to 1 s at lines 238, 248, 268, 319, 328, 333, 445, 473, 943, 947, 1358, 1400, 1577, 1597, 1856, 1862, 1893 and 1934. `BuiltApp#until` held 11.0 s across 408 calls, and `evaluate` and `cdp` outside it 3.8 s | executed | `<scratch>/prof2/terminal-basics.test.ts.json`, `<scratch>/p2-terminal-basics.json` |
| The seven slowest cases of `terminal-basics` take 5.4 to 7.5 s each, 45 s together, and each holds calls of `opened`, `linkAt` or `handedMeanwhile`: the editor case 8 of `opened`, the Finder case 6, the worktree case 6, the path case 6 negatives of `linkAt` | executed, read | the profile above; `test/terminal-basics.test.ts` lines 893 to 1265 and 1326 to 1617 |
| `daemon-restart`'s case "ends within 15 seconds a press of the refresh button…" takes 21.2 s: 10.2 s in a wait for the window's `ANSWER_WAIT_MS` of 10 s (`src/renderer/view.ts:951`), and `sleep(10_500)` at line 313, which checks that the wait's sentence does not follow the refusal. Its quit case takes 2.4 s, with `sleep(2000)` at line 244 | executed, read | `<scratch>/prof-sA/daemon-restart.test.ts.json`; `test/daemon-restart.test.ts:265-315` |
| `work-item-form`'s case "creates while the fetch is under way…" takes 10.2 s in `until`: the daemon gives the remote 10 seconds, as the case's own comment says | executed, read | `<scratch>/prof-sA/work-item-form.test.ts.json`; `test/work-item-form.test.ts:311-325` |
| `view.test.ts`, a `logic` file, pins `answerWaits`: the 10-second end of a request, and that an answer naming the request stops its wait | read | `test/view.test.ts:3627-3676` |
| **Three built-app files at once pass.** With the `app` project's `fileParallelism` on and `maxWorkers: 3`, and `dist/` built once before the run: `terminal-basics`, `daemon-restart` and `work-item-menu` passed 83 of 83 twice, in 71.8 s and 71.6 s against 120.5 s one at a time, and their file times stayed within 1 s of their times alone. The same set beside eight `yes` processes, at loads 4.34 before and 9.52 after, passed 83 of 83 in 76.0 s. `terminal-basics`, `inspection-sheet-view` and `decisions-and-questions` beside eight `yes` processes, at loads 3.21 and 7.97, passed 44 of 44 in 72.6 s. `work-item-form`, `approval-line` and `korean-input` passed 50 in 14.8 s, and `machine-dialog`, `theme-controls` and `notification-click` 28 in 6.8 s | executed | `<scratch>/par1.log`, `par2.log`, `parload1.log`, `parload2.log`, `par3.log`, `par4.log` The logs' `Duration` lines read 71.07 s, 70.95 s, 75.17 s, 71.94 s, 14.07 s and 6.08 s, about 0.7 s under the spans above, and the three files alone sum to 120.55 s; `apps/desktop/measurements/suite-times.md` holds the logs' figures (phase 3). |
| **A build beside a running file breaks it.** `records-dialog`, `role-bundle` and `keep-awake` at once failed one case: `role-bundle`'s "is the bundle of the tree at dist/bundle…" plants a file in `dist/bundle` and builds again to see it go, and the trial had turned `buildApp` into nothing. That case's own build rewrites the folder every running app reads: `build.mjs` removes `dist/bundle` and copies it again (`build.mjs` lines 69-70), and esbuild rewrites `dist/*.js` | executed, read | `<scratch>/par5.log`; `test/role-bundle.test.ts:394-415`; `apps/desktop/build.mjs` |
| #118's failures were eight built apps started at once in a full run, on a 10-core Mac, at loads up to 8.7. The case that missed was the link card's | read | `gh issue view 118` |
| vitest 4.1.12 runs a group of projects after another by `sequence.groupOrder`, from the lowest number, and refuses two projects of one group with different `maxWorkers`. A project whose files are not parallel and whose `groupOrder` is 0 runs in a group of its own after the others, which is how the `app` project runs at `959c31ba` | read | `node_modules/vitest/dist/chunks/cli-api.B0Pz1_R7.js:3849-3915`; `chunks/reporters.d.DtoKVV2s.d.ts:2618-2626` |
| vitest 4.1.12 hands a free worker the next file in this order: a lower `groupOrder` first, then a file that failed last time, then the longer by the cache, and the larger file where no time is cached. `terminal-basics.test.ts` is the largest built-app file, 1,962 lines at `959c31ba` | read, executed | `chunks/coverage.DM_a_rWm.js:48-76`; `wc -l` over the built-app files |
| xterm 6.0.0 asks the link providers again only when the pointer comes onto another row, and answers a move within the row from the row's cached replies. A link of a provider shows only once every provider before it has replied | read | `node_modules/@xterm/xterm/src/browser/Linkifier.ts:89-146` and `175-210` |
| The drop of files on a pane pastes into its terminal in the `drop` event's handler, with no step outside the page, and the bytes of a paste and of a key go to the daemon on one socket. So a key the case sends after the drop reaches the pane's process after anything the drop sent | read | `src/renderer/work-item-view.ts:728-733` |
| The search `git grep --no-color --no-line-number -P 'buildApp\(\)' -- . ':!agentory/threads/1795904036-the-built-app-layer-is-measured-and-cut'` printed each built-app file's own build call, the definition in `test/built-app.ts`, the launch measurement's two builds in `test/launch.test.ts` and `test/launch.ts`, and three fixture lines of `test/layers.test.ts`. Its lines are accounted for in *Scope* items 1 and 2 and in `frame/keep-1.txt` | executed | the command, at `959c31ba` |
| The layer's span with three workers, from the times alone and the order above: about 71 s after phase 1, set by `terminal-basics`, and about 55 s after phase 2, near a third of the files' sum. With two workers, 91 s and 81 s | executed | a greedy schedule of the times alone, in Python, in this session |
| GitHub's macOS runner for `check` has 3 cores, as #118 says. Its `app` job took about 271 to 290 s | read, unverified | `gh issue view 118`; the spawn's line on `check.yml`, which no run here opened. The orchestrator reads the job's time at the pull request (`questions.md` Q2) |
| One whole run W1 ended the three layers at 89.9 s and took 279 s. #200's frame put the typecheck and the documents' leg at about 20 s | read | `apps/desktop/measurements/suite-times.md`; #200's `frame/design.md` line 130 at `0805e8de` |

## Scope

**Where the layer's time goes, from the probe.** The start and the build of each file take about half a second. The time is in each case's own waits. `terminal-basics.test.ts` takes 70 s for 40 cases because 43 s of it are delays its own lines ask for, and 28 s of those wait for something not to happen: 500 ms after each read of the opener's list, a whole second at each cell where no link is expected, and 500 ms after each act that should hand the pane's process nothing. `daemon-restart.test.ts` and `work-item-form.test.ts` wait out the product's own limits of 10 s. The rest of the layer's time is the files running one after another.

In:

1. **The run builds `dist/` once, before the first built-app file, and no built-app file builds it while others run.** The `app` project gets a `globalSetup` that runs the build once a run. Each call of `buildApp()` in a built-app file's hooks or cases goes, the opt-in files' among them. `buildApp` stays, guarded as it is, for the launch measurement and for the guard's cases in `test/layers.test.ts`. The launch measurement's two builds stay: `test/launch.test.ts:158`, its untimed first build, and `test/launch.ts:204`, the timed one. They run only under `OWLERY_MEASURE_LAUNCH`, which `pnpm run measure:launch` sets for that file alone. The comment above the first, which says each file builds after the file before it, is rewritten to what holds.
2. **A case whose fact is the build builds into a folder of its own.** `build.mjs` writes into the folder its first argument names, and into `dist` where none is named, so `pnpm run build`, `start` and `src/package/package.ts:169` build as they do. `role-bundle.test.ts`'s case "is the bundle of the tree at dist/bundle…" builds into a temporary folder, plants its file there, builds there again, and reads that folder. The other cases of that file read the one build in `dist/`.
   The lines of phase 1's search that `frame/keep-1.txt` keeps, by kind:

   | Kind | Why it stays |
   |---|---|
   | The definition of `buildApp` in `test/built-app.ts` | The guard and the launch measurement call it |
   | The launch measurement's builds in `test/launch.test.ts` and `test/launch.ts` | Their fact is a launch's build time, measured in a run of that file alone |
   | The three fixture lines of `test/layers.test.ts` | Each is a case of a `logic`, `process` or `pty` file that the guard refuses |

3. **Three built-app files run at once, after the other three layers.** The `app` project of `apps/desktop/vitest.config.mts#projectsOf` drops `fileParallelism: false` and takes `maxWorkers: 3` and `sequence: { groupOrder: 1 }`. The other projects keep `groupOrder` 0, so the built-app files still start after the three layers end. The comment that cites #118 is rewritten with the trials of *Grounding*.
4. **`apps/desktop/measurements/built-app-launch.md` says what the build is now.** Its opening paragraph's sentence that each built-app file builds `dist/` is rewritten: the run builds it once.
5. **`terminal-basics.test.ts` waits once for each list of the opener.** `opened(count)` waits until the list holds `count` addresses and returns it. The 500 ms in which one more would have arrived is waited once for each claim the case makes about the list: at the case's last read of the list, and at any read whose fact is that a press opened nothing. An earlier read of the same case needs none, because the last read asserts the whole list, so an address too many from an earlier step fails it.
6. **A cell expected to hold no link is read on a row whose links the terminal already has.** Where the row holds a link, `linkAt` for a cell with none first brings the pointer onto that link and waits until it shows, as `comeOnto` does, and then moves along the row to the cell. The terminal answers that move from the row's cached replies. A provider's link shows only once every provider before it in the terminal's order has replied, so a link of a later provider could still come for the cell. The link the case waits on is therefore one of the last provider in that order, whose showing means every provider of the row has replied, or the cell keeps the second. A row that holds no link at all keeps the second.
7. **An act that should hand the pane's process nothing is followed by a key the case sends, where the act's bytes would go on the same path.** The case then waits for that key's byte and reads what came before it. A drop, a drag and a key in the page take that path where the page sends their bytes in the act's own event handler, with no timer and no awaited call before the send: `takesDrops`, the terminal's key handling with `attachCustomKeyEventHandler`, and `takesPastes` for a paste that holds nothing (*Grounding*); the menu's case rests on `openMenu`'s `keydown` listener, which sends nothing at all. A byte the page sent later than the key would arrive after it and pass the read. The cut gives that up, and each cut call's comment names the handler it rests on. An act whose bytes would come through the main process, such as the paste of an image the main process writes, keeps `handedMeanwhile`'s 500 ms. Bytes typed before the pane's replay is drawn are dropped (`screenTurns`), so a case that acts at once first waits for the first pane's replay to be drawn (`untilReplayDrawn`), where the 500 ms it replaces checked nothing.
8. **Each fixed wait `terminal-basics.test.ts` keeps says why, in the comment `docs/testing.md` *Waits* asks for.** The waits *Grounding* lists by line are sorted as *Waits* sorts them: one on a state the case can read waits on it, and one that measures time on purpose keeps its time. This sorts this file's waits alone. The other built-app files' waits stay #306's. A third kind stands beside the two: a wait for a state the case cannot read that is no absence (lines 1924 and 1931 at `bf5c15d1`), and its comment says so.
9. **The record of the layer.** `apps/desktop/measurements/suite-times.md` gets a section for #376: each built-app file's cause from *Grounding*, the parallel trials, and the layer's span alone before and after the build, from `OWLERY_BACKGROUND=1 pnpm run test:app` run alone at `959c31ba` and at the build's last commit of code. The orchestrator's whole run and its broad gate add the whole run's time and the verification's (`questions.md` Q3).

Out:

- **The 10-second limits of `daemon-restart.test.ts` and `work-item-form.test.ts`.** Each case's fact is that the shipped limit passes, and `docs/testing.md` *Stand-ins* keeps a limit where it is the case's fact. A limit the app read from the environment would have the case check a value the app does not ship with. With three files at once these cases run beside `terminal-basics` and add about a third of their time to the layer's span. #306 holds the sort of their waits.
- **The other built-app files' fixed waits**, such as `approval-line`'s and `inspection-sheet-view`'s waits on the daemon's reads. They are waits on a state, or #306's.
- **Splitting `terminal-basics.test.ts`**, which `docs/testing.md` *The budget* rules out, and which after items 5 to 8 would save a few seconds of the span against one more launch.
- **The count of `check`'s shards**, which was set to keep each shard under the `app` job. Once the `app` job is shorter, a shard sets `check`'s time. Whether to move the count is a judgment for a pull request's run (*What the daemon could do beyond the issue*).

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| S1 One build a run | Given a run of built-app files. When the run starts. Then `dist/` is built once before the first file, and no file's hook or case builds it while others run | Phase 1's search of `buildApp\(\)` and its keep file; phase 1's `test:app` run, whose files pass |
| S2 Three at once, after the rest | Given a whole run. When the three layers end. Then the built-app files run three at a time, and none starts before the three layers end | Phase 1's `test:app` run, whose wall time is near the longest file's and not the sum; the orchestrator's whole run, whose JSON report shows each built-app file's start after the three layers' end |
| S3 The cases check what they checked | Given each changed wait of `terminal-basics.test.ts`. When the behaviour it guards is broken on purpose. Then the case fails at the read that now holds the claim | Phase 2's mutations: a click without the Command key that opens the link, a link provider that reaches one cell past a path, a drop that pastes a path with a control character. Each fails its case and is reverted |
| S4 The longest file is shorter | Given `terminal-basics.test.ts` alone. When it runs at the end of phase 2. Then it takes less than its 71.6 s alone at `959c31ba`, by what items 5 to 8 take out | `<app>` with the file alone, its reporter line against the 71.6 s of *Grounding* |
| S5 The layer and the verification | Given the build's last commit of code. When the layer runs alone and the broad gate runs. Then the layer's span is at or under 90 s, and one whole verification at or under 300 s, or the record says what keeps it above | Phase 3's four `test:app` runs, two at each commit, interleaved; the orchestrator's broad gate, read for its wall time (`questions.md` Q3) |
| S6 The runner | Given the pull request's `check`. When its `app` job runs three files at once on the runner. Then it passes, in less time than its 271 to 290 s | The pull request's `check` run, read by the orchestrator (`questions.md` Q2) |

## Data & interfaces

- `apps/desktop/build.mjs`: `node build.mjs [<folder>]` builds into `<folder>`, `dist` where none is given. Every path it writes or removes is under that folder, the rewrite of the bundle's definitions with their models among them.
- `apps/desktop/test/built-app.ts`: a function that runs the build into a folder, which `buildApp` calls for `dist` behind its guard, and which the `globalSetup` and `role-bundle`'s build case call. The `globalSetup` runs in vitest's main process, which does not carry the `app` project's `OWLERY_TEST_LAYER`, so it does not call the guarded `buildApp`.
- `apps/desktop/vitest.config.mts#projectsOf`, the `app` project: a `globalSetup` of that build, `maxWorkers: 3`, `sequence: { groupOrder: 1 }`, and no `fileParallelism: false`. The other projects are unchanged.
- `apps/desktop/test/terminal-basics.test.ts`: `opened`, `linkAt` and `handedMeanwhile` as *Scope* items 5 to 7 give them. Their names may change, and their callers read the same facts.
- `apps/desktop/test/korean-pane.ts`: `Received.through`, which waits until the pane's process has read the sentinel key, used by `handedBeforeKey`.

## Rule changes

- change
  file: docs/testing.md
  section: The layers
  from: | `app` | also start the built app | one file at a time, after the other three layers | none |
  to: | `app` | also start the built app | three files at a time, after the other three layers | none |
- change
  file: docs/testing.ko.md
  section: 레이어
  from: | `app` | 여기에 더해 빌드한 앱을 띄웁니다 | 다른 세 레이어가 끝난 뒤 한 번에 한 파일씩 돕니다 | 없습니다 |
  to: | `app` | 여기에 더해 빌드한 앱을 띄웁니다 | 다른 세 레이어가 끝난 뒤 한 번에 세 파일씩 돕니다 | 없습니다 |
- add
  file: docs/testing.md
  section: The layers
  to: **The run builds `dist/` once, before the first built-app file, and no case builds it while built-app files run.** Three built-app files run at once, each with an app of its own, so a build beside them rewrites the files a running app loads, and `build.mjs` removes `dist/bundle` before it copies it again. A case whose fact is the build builds into a folder of its own, which `node build.mjs <folder>` names. On 2026-11-29 three files at once passed each trial in which no case rebuilt `dist/`, two of them beside eight busy processes at loads up to 9.5, and the one trial that failed failed at a case whose rebuild was turned off. Issue #118 had seen the link card's case miss with eight at once in a full run (`apps/desktop/measurements/suite-times.md`).
- add
  file: docs/testing.ko.md
  section: 레이어
  to: **실행은 첫 빌드한 앱 파일 앞에서 `dist/`를 한 번 빌드하고, 빌드한 앱 파일이 도는 동안에는 어떤 테스트도 그것을 빌드하지 않습니다.** 빌드한 앱 파일은 저마다 자기 앱을 띄운 채 세 개가 함께 돌므로, 그 곁에서 빌드하면 돌고 있는 앱이 읽는 파일을 새로 씁니다. `build.mjs`는 `dist/bundle`을 지운 뒤 다시 복사합니다. 빌드가 사실인 테스트는 `node build.mjs <folder>`로 자기 폴더에 빌드합니다. 2026-11-29에 세 파일을 함께 돌린 시험은 어떤 테스트도 `dist/`를 다시 빌드하지 않은 경우에 모두 통과했고, 그 가운데 둘은 바쁜 프로세스 여덟 개 곁에서 부하 9.5까지 돌았습니다. 실패한 시험 하나는 다시 빌드하는 일을 꺼 둔 테스트에서 실패했습니다. 이슈 #118은 전체 실행에서 여덟 개를 함께 돌렸을 때 링크 카드의 테스트가 놓치는 것을 보았습니다(`apps/desktop/measurements/suite-times.md`).
- add
  file: docs/testing.md
  section: Waits
  to: **A wait for something not to arrive is taken once for each claim, at the claim's last read, and where it would travel on one path with a message the case sends after it, the case waits for that message in its place.** A later read that asserts the whole of a list, such as the addresses an opener was handed, fails on one too many from any earlier step, so an earlier read of the same case waits for its count alone. Bytes that the page's handler of a key or a drop sends within that handler, with no timer and no awaited call before the send, reach the pane's process before a key the case sends next, so the case sends one and reads what came before it. A byte a handler sends later than that key passes such a read, so the cut rests on the handler as it is read, and the case's comment names it. On 2026-11-29 `terminal-basics.test.ts` spent 28 s of its 71.6 s alone in such waits, 14 s of it in 28 waits of 500 ms after the opener's list (`apps/desktop/measurements/suite-times.md`).
- add
  file: docs/testing.ko.md
  section: 기다림
  to: **무엇이 오지 않는다는 기다림은 주장 하나에 한 번, 그 주장을 마지막으로 읽는 자리에서 하고, 그것이 테스트가 뒤이어 보내는 메시지와 한 길로 올 것이라면 테스트는 그 대신 그 메시지를 기다립니다.** 오프너가 받은 주소들처럼 목록 전체를 단언하는 뒤의 읽기는 앞의 어느 단계에서 하나가 더 와도 실패하므로, 같은 테스트의 앞선 읽기는 그 개수만 기다립니다. 키나 드롭을 받은 페이지의 처리기가 타이머도 기다리는 호출도 없이 그 처리기 안에서 보낸 바이트는 테스트가 다음에 보내는 키보다 먼저 칸의 프로세스에 닿으므로, 테스트는 키 하나를 보내고 그 앞에 온 것을 읽습니다. 처리기가 그 키보다 늦게 보낸 바이트는 이 읽기를 지나치므로, 이렇게 줄인 기다림은 읽어 본 처리기에 기대고, 테스트의 주석이 그 처리기를 밝힙니다. 2026-11-29에 `terminal-basics.test.ts`는 혼자 돈 71.6초 가운데 28초를 이런 기다림에 썼고, 그 가운데 14초는 오프너의 목록 뒤에 500ms씩 기다린 28번이었습니다(`apps/desktop/measurements/suite-times.md`).
- change
  file: docs/testing.md
  section: The budget
  from: **The targets were set on 2026-11-28 from the measurements before issue #200.**
  to: **The targets were set on 2026-11-28 from the measurements before issue #200, and the built-app layer's and one whole verification's on 2026-11-29 from issue #376's.**
- change
  file: docs/testing.ko.md
  section: 예산
  from: **목표는 2026-11-28에 이슈 #200 이전의 측정을 바탕으로 정했습니다.**
  to: **목표는 2026-11-28에 이슈 #200 이전의 측정을 바탕으로 정했고, 빌드한 앱 레이어와 전체 검증 한 번의 목표는 2026-11-29에 이슈 #376의 측정을 바탕으로 정했습니다.**
- change
  file: docs/testing.md
  section: The budget
  from: | The built-app layer, on the owner's Mac | 210 s |
  to: | The built-app layer, on the owner's Mac | 90 s |
- change
  file: docs/testing.ko.md
  section: 예산
  from: | 소유자의 Mac에서 빌드한 앱 레이어 | 210초 |
  to: | 소유자의 Mac에서 빌드한 앱 레이어 | 90초 |
- change
  file: docs/testing.md
  section: The budget
  from: | One whole verification, `node scripts/gate.mjs`, on the owner's Mac | 320 s, with no case failed |
  to: | One whole verification, `node scripts/gate.mjs`, on the owner's Mac | 300 s, with no case failed |
- change
  file: docs/testing.ko.md
  section: 예산
  from: | 소유자의 Mac에서 `node scripts/gate.mjs`로 하는 전체 검증 한 번 | 실패한 테스트 없이 320초 |
  to: | 소유자의 Mac에서 `node scripts/gate.mjs`로 하는 전체 검증 한 번 | 실패한 테스트 없이 300초 |
- change
  file: docs/testing.md
  section: The runs of a work item
  from: with `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which runs those files one at a time and no other file.
  to: with `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which runs those files three at a time and no other file.
- change
  file: docs/testing.ko.md
  section: 작업 하나가 거치는 실행
  from: 이 명령은 그 파일들만 한 번에 하나씩 돌립니다.
  to: 이 명령은 그 파일들만 한 번에 세 개씩 돌립니다.

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| Each built-app file's own build, in its hooks and in `role-bundle`'s describes | the lines *Grounding*'s search prints, but those `frame/keep-1.txt` keeps | the `app` project's `globalSetup`, one build a run (*Scope* item 1) |
| `role-bundle`'s rebuild of the shared `dist/` with a planted file | `apps/desktop/test/role-bundle.test.ts#is the bundle of the tree at dist/bundle…` | the same case, building into a folder of its own (*Scope* item 2) |
| The `app` project's `fileParallelism: false` and its comment on #118 | `apps/desktop/vitest.config.mts#projectsOf` | `maxWorkers: 3` and `groupOrder: 1`, with a comment that cites #118 and the trials (*Scope* item 3) |
| The sentence that each built-app file builds `dist/` | `apps/desktop/measurements/built-app-launch.md`, its opening paragraph | the same sentence, saying the run builds once (*Scope* item 4) |
| The comment that each file builds after the file before it | `apps/desktop/test/launch.test.ts`, the comment above line 158 | rewritten: the first build warms the system's cache for the timed ones (*Scope* item 1) |
| The sentences that a launch's file builds `dist/` first | `apps/desktop/test/launch.ts#launchOnce`, its docstring, and `apps/desktop/measurements/built-app-launch.md` *A launch* | rewritten to say the run's `globalSetup` built it (*Scope* item 4) |
| The 500 ms after each read of the opener's list but a claim's last | `apps/desktop/test/terminal-basics.test.ts#opened` and its callers | the claim's last read, which asserts the whole list (*Scope* item 5) |
| The second `linkAt` waits on a cell with no link, on a row that holds one | `apps/desktop/test/terminal-basics.test.ts#linkAt` | the row's cached links, read after the row's link shows (*Scope* item 6) |
| The 500 ms of `handedMeanwhile` after an act whose bytes would take the page's path | `apps/desktop/test/terminal-basics.test.ts#handedMeanwhile` and its callers at lines 843, 852, 864, 969, 1377 and 1525 at `959c31ba` | a key the case sends after the act, whose byte it waits for (*Scope* item 7) |
| The second 500 ms after the main process's held answer is released, which waited for the fact the 500 ms above it holds | `apps/desktop/test/terminal-basics.test.ts`, the image paste case, line 1579 at `959c31ba` | the 500 ms above it, which now reads both panes and carries the comment *Waits* asks for (line 1645 at `62023b76`) |
| The rule text "one file at a time" for the built-app files | `docs/testing.md` *The layers* and *The runs of a work item*, and their Korean edition | *Rule changes*, for the settle |

The `globalSetup` of *Scope* item 1 is a mechanism, and what it takes out in return is each file's own build. It catches a defect on the day it is added: a build beside a running file breaks it (*Grounding*, `par5.log`).

## What the daemon could do beyond the issue

The daemon sees each heavy command it queues, the broad gate among them, and the reporter's JSON a run writes where `OWLERY_TEST_TIMES` names a file.

- **It could keep each gate run's file times and name the file whose time grew since the run before.** The suite's slow files were found by a person who read two whole runs side by side. A feature of the daemon and the machine dialog, outside this issue: the orchestrator files it.
- **It could read `check`'s jobs at each pull request and say which job set the time.** Once the `app` job is shorter, a `unit` shard sets `check`'s time, and the shard count was set against the `app` job. The orchestrator files it, with the shard count.
- **It could hold the built-app layer's three apps against the machine's other heavy commands.** The trials passed beside eight busy processes, so nothing in this work needs it, and nothing is filed.

Framed 2026-11-29 by framer, before the build.
