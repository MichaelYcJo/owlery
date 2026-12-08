# Design: the suite's case limits and wait bounds, set from what a hang is (#1026)

## Grounding

The tree as read at `1d049cea`, the commit the branch was cut from. #1020's branch was read at `ca559c08`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *Waits* | Every wait goes through `apps/desktop/test/waits.ts` under one bound for a state, and the case limit of every layer is twice that bound. This is the paragraph the work's `## Rule changes` rewrites, and *Scope* items 2, 6, 7 and 8 stand on it. |
| `docs/testing.md` *The budget* | A file's time is reported against its budget, blocks nothing, and is not the same twice. The near-limit line of *Scope* item 9 takes that form. |
| `docs/testing.md` *How a run is measured* | A run that measures the suite's time runs alone. A run that measures the limits has the opposite purpose, the slowest run a case meets, so `## Rule changes` adds it as a second kind of measuring run (H4). |
| `docs/testing.md` *`check` on GitHub* | The hosted runner is the slower machine, a case leaves room for its time, and a draft pull request reads a head on the runner before the inspection. H2 and H4 stand on it, and so does `frame/questions.md` Q3. |
| `docs/testing.md` *The runs of a work item* | A phase runs the files it changed and their readers, and no agent runs the whole suite. The measured whole runs are therefore the orchestrator's (H4). |
| `CLAUDE.md` *Framing and research* | What produces the symptom is named before the fix (G2), a class is stated with the command that finds its members (G4, H3), the part headed *What the daemon could do beyond the issue* stands below, and no other product is named. |
| `CLAUDE.md` *Work items across sessions and machines* | The frame reads #1020's branch with `git show`; the build waits for #1020's squash merge and takes it by merging the base. |

**G1. The hosted failures the issue names (executed).** `gh run view 47963933285 --attempt 1 --log-failed`, the same for attempt 2, and `gh run view 47963933285 --job 147142699514 --log` for attempt 3, in pull request #1025:
- Attempt 1: `daemon-restart.test.ts` "asks before \"Quit Owlery Completely…\" ends anything, …" failed with "Test timed out in 60000ms." at 60048 ms, and the failure names nothing the case awaited. `running-case.test.ts` (A21) failed where its fixture's case "waits for the late start" ran out at 30019 ms, after the fixture had noted "late start: started" and before "late start: stopped".
- Attempt 2: `slowed-page.test.ts` read the slowed page at 1.68 and 2.81 times its own time, against a bound of more than 3.
- Attempt 3: every case passed. The complete-quit case took 3951 ms, `daemon-restart.test.ts` 70.5 s, `running-case.test.ts` 15.9 s and `slowed-page.test.ts` 15.9 s. The `app` layer's 45 files summed 1093.1 s in a vitest run of 398 s. The runner's image is `macos-26-arm64`, and no line of the log prints its cores.

#977's comment of 2026-12-08T03:38 (read) adds a fourth reading of the same ratio, 2.87, in #1028's hosted job.

**G2. What produces the symptom (read, and executed where marked).** The symptom is that a slow run fails a case that did not hang. Six things produce it.
- (a) No figure stands on a measurement of the slower machine. `apps/desktop/scripts/state-bound.mjs` gives `STATE_MS` the ground that the built-app files "already gave their waits for a drawing 30 s", and `CASE_LIMIT_RATIO` none. The one reporter of times, `apps/desktop/scripts/test-times.mjs`, records each file's time alone, so no run records how long a case, a hook or a wait took, and no figure can be derived from a run.
- (b) A bound stands shorter than the bound of what it waits on. The A21 fixture's last case waits `STATE_MS` for a `BuiltApp.start` and a stop, and the stop's own bound is `STOP_MS` of `apps/desktop/test/built-app.ts`, `APP_END_MS` plus `KILLED_MS` plus 10 s, which is 45 s. The case limit stands at twice `STATE_MS` whatever the case encloses, and the complete-quit case encloses, in sequence, a wait of `STATE_MS` for the daemon's file, a wait of `STATE_MS` for the dialog and a wait of `APP_END_MS` for three processes to end. The process timeout of 60 s in `apps/desktop/test/fixture-projects.ts` encloses a fixture run whose start hook alone names 60 s.
- (c) The configuration sets no hook limit, so each hook that names none ends at Vitest's own default of 10 s (executed: `resolved.hookTimeout ??= … 1e4` in vitest 4.1.12's `dist/chunks/coverage.DM_a_rWm.js`). No measurement of the suite chose that number.
- (d) A case limit names nothing. Attempt 1's complete quit failed at its limit with no word of what it awaited, and the same case took 3951 ms in attempt 3, so whether it hung or ran slow is not readable from the run.
- (e) The speed ratio reads the machine's load. `slowed-page.test.ts` times one loop at the page's rate and one at the throttle in turn, so whatever else ran between the two loops enters the ratio. The hosted page read 1.68 to 2.87 where the throttle asks for 6.
- (f) The slower machine itself. The hosted runner is GitHub's machine, outside the repository, and it took a file about 1.9 times as long as the Mac (`apps/desktop/test/slowed-page.ts`, the comment of `SLOWED`). On it the `app` job runs three built-app files at once, `APP_AT_ONCE` of `apps/desktop/scripts/layers.mjs`, a count measured on the owner's Mac (#118, #376) and read from no runner's cores, so the repository's own run adds to the runner's load. On the owner's Mac the load beside a run comes from other sessions' work, which the launcher's slots order only for the suite's own runs (`docs/testing.md` *The runs of a work item*).

This work changes (a) to (e). For (f), the runner's speed and the other sessions' work stand outside the repository, and the count of built-app files at once is a row of `frame/plan.md` *Alternatives considered* and Q1 of `frame/questions.md`.

**G3. Vitest does not end a case blocked in a synchronous start of a process (executed).** In a scratch folder, vitest 4.1.12 of this worktree ran a file with a case of limit 1000 ms that calls `spawnSync("/bin/sleep", ["4"])` and a case of limit 1000 ms that awaits a timer of 4 s. The second failed at 1002 ms. The first failed at 4009 ms, once the start had returned. A start in the case's own thread blocks the thread that runs Vitest's limit, so only the start's own timeout ends it. The probe ran in the plain Node of the worktree and not in Electron's, whose event loop runs a synchronous call the same way (read: `docs/testing.md` *The layers* runs every layer in Electron's Node). This is the structural assumption of *Scope* item 7's rule for a synchronous start.

**G4. The class, and the command that finds it (executed).** The issue's "122 places" is a count of a search no record holds. A probe lister under the framer's scratch folder parsed each `.ts`, `.mts`, `.mjs` and `.js` file under `apps/desktop/test` and `apps/desktop/scripts`, outside `fixtures/`, and `apps/desktop/vitest.config.mts`, with the TypeScript parser of this worktree, at `1d049cea`. It printed 105 timeout arguments of calls of vitest's case and hook functions (42 `beforeAll`, 34 `afterAll`, 3 `afterEach`, 24 `it`, 2 `describe`), 4 `testTimeout` properties of the configuration, 21 `timeout` properties outside those calls, 28 `ms` properties, and 30 parameters whose name ends in `ms` with a default. These counts are of the probe at that commit. A spelling search is a sample of this class, since a bound reaches a wait through helpers whose names say nothing of it: `daemon-run.ts`, `chain-run.ts`, `accounts-cases.ts` and `built-app.ts` hand their own parameter on as a wait's bound. The parse is the method that makes the class whole for code, and H3 is the lister the build commits. Two parts no parse of code reaches are listed by text: `git grep -l -E "[\"'\`]// layer: " -- apps/desktop/test` names 11 files that hold a test file's text in a string, the A21 fixture among them; and `git grep -l -E 'performance\.now\(|Date\.now\(|process\.hrtime' -- apps/desktop/test` names 61 files that read a clock, in code or in a page's expression. `.github/workflows/check.yml` holds six `timeout-minutes` (`grep -c`).

**G5. The places that state the figures (executed).** `git grep -n -E 'STATE_MS|CASE_MS|CASE_LIMIT_RATIO|state-bound'` outside `agentory/` names `apps/desktop/scripts/state-bound.mjs`, `apps/desktop/vitest.config.mts`, and under `apps/desktop/test` the files `waits.ts`, `waits.test.ts`, `built-app.ts`, `built-app-presses.test.ts`, `built-app-navigation.test.ts`, `chain-run.ts`, `chain-run.test.ts`, `daemon-run.ts`, `accounts-cases.ts`, `launch.ts`, `launch.test.ts`, `menu-dialogs.test.ts`, `daemon-creation.test.ts`, `worktree-bases.test.ts`, `daemon-restart.test.ts`, `korean-input.test.ts`, `korean-pane.test.ts`, `pane-first-start.test.ts`, `pane-memory.test.ts`, `pane-menu.test.ts`, `pane-session.test.ts`, `pane-tabs.test.ts`, `pty.test.ts`, `role-bundle-app.test.ts`, `role-session.test.ts`, `screenshots-app.ts`, `terminal-basics.test.ts`, `terminal-pane.ts`, `work-item-form.test.ts`, `memory.ts` and `archive-earlier-daemon.test.ts`. `git grep -n -i -E 'twice the bound|CASE_LIMIT_RATIO|toBe\(30_000\)'` adds `docs/testing.md` *Waits*, and `docs/testing.ko.md` *기다림* states the same in Korean. `CASE_LIMIT_RATIO` stands in `state-bound.mjs`, in the re-export of `waits.ts` and in `waits.test.ts` alone, and each of those lines goes (`## Removes`). The comments that state "twice the bound" stand in `waits.ts` and `vitest.config.mts`, which *Scope* items 6 and 7 rewrite.

**G6. Vitest's reporter reads each case's and each hook's time (executed).** The reporter types of vitest 4.1.12 hold `onTestCaseReady`, `onTestCaseResult`, `onHookStart` and `onHookEnd`, and a case's `meta()`; the runner's `Test` holds its `timeout`. This is the structural assumption of H1.

**G7. A case's mark ends at its limit (read).** `apps/desktop/test/running-case.ts` wraps the function that `@vitest/runner`'s `getFn` returns, which is the function under the case's limit, and sets the mark ended once it settles, which it does at the limit (its docstring, and `running-case-mark.test.ts`). The mark is therefore where a case's pending waits can be read once Vitest ends it, which *Scope* item 2 stands on.

**G8. What #1020 leaves, read at `ca559c08` (executed: `git show`).** Its H1 adds a layer `daemon` between `process` and `pty`, which takes the case limit of every layer. Its *Scope* items 3 and 5 move cases between files and layers, the two groups of `daemon-restart.test.ts` that use `standing` alone among them. Its *Scope* item 1 changes `apps/desktop/vitest.config.mts`, `apps/desktop/scripts/layers.mjs`, the comments and a step name of `.github/workflows/check.yml`, and its operations change `docs/testing.md` *The layers*, *The budget*, *The runs of a work item* and *`check` on GitHub*. None of its operations quotes *Waits* or *How a run is measured*. Its `frame/questions.md` Q1, whether this work also waits for #1020's second work item, was open at `ca559c08`.

**G9. What a check of the tree holds each phase's commit to (read and executed).** `scripts/file-sizes.mjs` names a file under `apps/desktop/src` or `apps/desktop/test` past 800 lines and refuses one past 1,000; `apps/desktop/test/built-app.ts` holds 771 lines, `waits.ts` 99, `running-case.ts` 55, `case-mark.ts` 21, `check-workflow.test.ts` 186 and `slowed-page.test.ts` 119 (`wc -l`). `scripts/gate-course.mjs` reads each path under `apps/desktop/scripts/` as the suite's harness, so a change of one runs every test file at the gate. `apps/desktop/test/check-workflow.test.ts` reads `check.yml` in the tree and holds each `install` step's timeout under its job's. `apps/desktop/test/citations.test.ts` holds each comment that cites a unit to where the unit stands, and `apps/desktop/test/reach-guard.test.ts` with `scripts/suite-reads.mjs` holds each case that reaches a path of the repository to a declaration.

**G10. The policy root holds no index, and each document has a Korean edition (executed: `ls docs agentory`).** Each `file:` of `## Rule changes` is the document's path, and each operation on `docs/testing.md` carries one on `docs/testing.ko.md`. `agentory/follow-up.md` does not stand.

**G11. #1009 is open (executed: `gh issue view 1009`).** Its case of `tests-reading.test.ts` runs the listing under process timeouts of 60 s, which G4's `timeout` properties hold, so it is a member of the class (*Scope* item 10).

## Scope

The issue asks that each limit, bound and timeout the suite sets stand on a measurement or a derivation, or go where a state ends the wait, and that `docs/testing.md` state how a limit is set and what it detects. The work starts from what a hang is, which the first paragraph the fifth operation of `## Rule changes` adds states, and builds three things: a record of how long each case, hook and wait took in every run, the figures derived from measured runs on both machines, and the class read member by member. The build starts from the base once #1020 has merged, and reads again then the layers of `apps/desktop/scripts/layers.mjs#LAYERS`, the projects of `apps/desktop/vitest.config.mts` and the lister's output, since #1020 adds a layer and moves cases between files and layers (G8).

In:

1. **Every run can write the record of each case's, hook's and wait's time (H1).** A reporter in a module of its own, `apps/desktop/scripts/case-times.mjs`, is named among the reporters of `apps/desktop/vitest.config.mts`. Each wait of `apps/desktop/test/waits.ts` hands the record its call site, its bound, and the time its state took to come or that it ran out.
2. **A case Vitest ends at its limit names each wait its body still awaited (A1).** `waits.ts` adds each wait to the case's mark of `apps/desktop/test/case-mark.ts` while it waits, and `apps/desktop/test/running-case.ts` names them for a case Vitest ended at its limit.
3. **Each macOS job of `check` keeps its record (H2)**, in `.github/workflows/check.yml`.
4. **The lister of the class (H3)**, `apps/desktop/scripts/limits.mjs`, with its cases in `apps/desktop/test/limits.test.ts`.
5. **Each case that asserts what it read of a clock records the reading (H1 `readings`).** Its members are the cases of the lines H3 prints as `clock`. `slowed-page.test.ts`'s reading of the page's speed changes before the measured runs, as `frame/plan.md` *Alternatives considered* states, so the runs measure the reading that stays.
6. **The figures (H6) are derived from the measured runs (H4)**, as the second paragraph the fifth operation of `## Rule changes` adds states, and stand with their inputs in `apps/desktop/scripts/state-bound.mjs`. `apps/desktop/vitest.config.mts` gives each project its case limit and its hook limit from them. Each reader of `CASE_MS` that G5 names reads its layer's figure.
7. **Each member of the class is read and set by its kind (H5).** The members are each line H3 prints of the kinds `limit`, `wait`, `process`, `timer` and `job` at the phase's start, and each limit, bound and timeout written in the text of a test file that G4's first `git grep` names. A synchronous start of a process keeps a timeout of its own (G3). The complete-quit case of G1 is read as `frame/questions.md` Q2 states.
8. **Each case that asserts the machine's speed is set by the third paragraph the fifth operation of `## Rule changes` adds (H5)**: the cases of the lines H3 prints as `clock`.
9. **Every run names each case, hook and wait that comes near its figure (A9)**, in `apps/desktop/scripts/case-times.mjs`.
10. **#1009's case is a member of item 7.** Its row in H5 names its measured time and the runs' load, which is what #1009's *Done when* asks.
11. **The policy states how a limit is set and what it detects**, by `## Rule changes`, which the settle writes.

Out:

- **The count of built-app files at once on the hosted runner (G2 (f)).** `frame/plan.md` *Alternatives considered* gives why, and `frame/questions.md` Q1 offers to take it in.
- **A case blocked in a synchronous start that has no timeout of its own** (G3), such as a call of git through `execFileSync`. Nothing ends it on the owner's Mac. No record holds such a hang, and a guard of every start is a mechanism of its own, which the orchestrator files as an issue.
- **A wait of `waits.ts` that measures time on purpose, `pause`.** It ends at its own time, so it is no hang, and `docs/testing.md` *Waits*' first rule already holds each one to its comment.
- **An interval of the daemon's own that a case hands it**, such as `commitPollMs`, where it is no bound of a wait. It ends no case, and `docs/testing.md` *Stand-ins* governs a daemon's limit that ends a stand-in.
- **A call of `BuiltApp` to the debugging port that is still out at a case's limit.** No wait of `waits.ts` holds it, so *Scope* item 2 does not name it, and `built-app.ts` stands at 771 lines of a guide of 800 (G9).
- **Limits outside the suite**, such as those of `scripts/gate.mjs`. The issue names the suite's folders and its configuration.

## What the daemon could do beyond the issue

- **Keep every run's record across work items.** The daemon sees each broad gate and each `check` on the machine. Kept, H1's records of a whole release would re-derive the figures from every run rather than from the three of each machine this work takes, and would show a figure drifting before it fails.
- **Tell a hang from a slow run at a hosted failure.** The daemon could read a failed case's named waits (A1) beside its times in earlier records, and say on the pull request whether a case cut at its limit once took seconds, as the complete quit of G1 did.
- **Name what ran beside a measured run.** The daemon knows each session it runs, so a measured run's record could carry which sessions worked beside it, where today it carries the load alone.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A1. A case ended at its limit | Given a case whose body awaits a wait of `waits.ts` when Vitest ends it at its limit, then the run's output names, under that case, each such wait with what it waited for, the last value it read and how long it had waited; a case that awaited no such wait says that none was pending. | a case of `apps/desktop/test/waits.test.ts` that runs a fixture under the projects (`apps/desktop/test/fixture-projects.ts`), seen red with the naming removed |
| A2. The record of a run | Given `OWLERY_CASE_TIMES` names a file, when a run of the launcher ends, passed, failed or interrupted, then the file holds H1 for each case, hook and wait the run ran. Given the variable is absent, no file is written. A file the record cannot be written to is named in one printed line, and the run's exit stays its own. | the cases of `apps/desktop/test/case-times.test.ts`; one run of the launcher with the variable set, on the real path |
| A3. Two runs at once | Given two runs that each name their own file, then each file holds its own run alone. | the cases of `case-times.test.ts` |
| A4. The hosted record | Given a run of `check` for a code change, when a `unit` shard or `app` ends, passed or failed, then the run's attempt keeps its record as H2 states. | `apps/desktop/test/check-workflow.test.ts` reading `check.yml` in the tree; the orchestrator's draft pull request (H4) |
| A5. The class listed | Given the tree, when `node apps/desktop/scripts/limits.mjs` runs, then it prints H3 for each place of each kind and nothing for another place; given a file it cannot parse, it names the file and exits 1. | the cases of `apps/desktop/test/limits.test.ts` over sources of their own; its run over the tree in phase 1's record |
| A6. Each figure stands on runs | Given `state-bound.mjs` after phase 2, then `STATE_MS`, `ROOM`, and each layer's `CASE_MS` and `HOOK_MS` are computed from inputs each of which names the measured run and the member that gave it, and each project of the configuration takes its layer's figures. | `waits.test.ts`, which reads the configuration's limits for each project; the proofer reads the inputs against H4 |
| A7. Each member read | Given phase 2's and phase 3's records, then each line H3 printed of the kinds those phases take, at the phase's start, has a row of H5. | the inspector, against the lister's output at the phase's start commit |
| A8. A slow run that did not hang | Given the cases #1025's attempts failed (G1), when a whole run on the owner's Mac runs beside other sessions' agents, and when the hosted `app` job runs, then each passes and no case is cut at its limit. | the record of the orchestrator's broad gate run and of the pull request's `check` (H1, H2) |
| A9. A figure that no longer covers | Given a run in which a case, a hook or a wait took a time that, times `ROOM`, passes its limit or its bound, then the reporter prints one line for each, naming it, its time and its figure, and on GitHub one warning annotation for each; the run's exit stays its own. | the cases of `case-times.test.ts` |
| A10. The machine's speed | Given the slowed and the unslowed page, then in each measured run on both machines `slowed-page.test.ts` tells them apart within its bound. | the readings of H1 in H4's runs, and after phase 3 in the pull request's `check` |
| A11. A branch cut before this work | Given a branch whose case names a limit of its own, when it merges the base, then the case runs under its own number as before, and the lister prints it for review. | the lister's run; review |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **The record a run writes.** Where the variable `OWLERY_CASE_TIMES` names a file, the reporter `apps/desktop/scripts/case-times.mjs` writes to it, at the run's end, one JSON object: `cores`, the machine's count of cores; `loadAtStart` and `loadAtEnd`, its 1-minute load; `ended`, one of `passed`, `failed` and `interrupted`; `cases`, a list of `{ file, layer, name, ms, limitMs, state }` with `file` the path from `apps/desktop`, `name` the case's full name as Vitest prints it, and `state` one of `passed`, `failed`, `cut` and `skipped`, where `cut` is a case Vitest ended at its limit; `hooks`, a list of `{ file, layer, suite, kind, ms, limitMs, state }` with `kind` the hook's function name and `state` one of `passed`, `failed` and `cut`; `waits`, a list of `{ site, boundMs, calls, longestMs, ranOut }`, one for each call site of a wait of `waits.ts` that ran, with `site` the caller's `path:line` from `apps/desktop`, `longestMs` the longest time a call there took for its state to come, and `ranOut` the count of its calls that ran out; and `readings`, a list of `{ file, name, value }`, one for each reading a case of *Scope* item 5 recorded. | phases 2 and 3; the orchestrator; the inspector; #1011's work item (6) with #1030 |
| H2 | **The hosted record.** Each job `unit` and `app` of `.github/workflows/check.yml` sets `OWLERY_CASE_TIMES` for its test step and keeps the file, whether the step passed or failed, as an artifact of the run named `case-times-unit-<shard>-<attempt>` or `case-times-app-<attempt>`, `<attempt>` being the run's attempt. | the orchestrator, with `gh run download`; phases 2 and 3 through H4 |
| H3 | **The lister's output.** `node apps/desktop/scripts/limits.mjs`, run from the repository's top, prints one line for each place: `<kind>`, a tab, `<path>:<line>` from the repository's top, a tab, and the place's source text with its whitespace collapsed, sorted by path and line. The kinds are `limit`, a timeout argument of a call of vitest's case or hook functions through any chain such as `.each` or `.skipIf()`, or a `testTimeout` or `hookTimeout` of the configuration; `wait`, a bound handed to `until` or `within` of `apps/desktop/test/waits.ts`, directly or through each function that hands its own parameter on as that bound; `process`, a `timeout` option of a call of `node:child_process`; `timer`, a call of `setTimeout`, `setInterval` or `AbortSignal.timeout`; `clock`, a line that reads `performance.now`, `Date.now` or `process.hrtime`, in code or in a string; and `job`, a `timeout-minutes` of `.github/workflows/check.yml`. It reads every `.ts`, `.mts`, `.mjs` and `.js` file under `apps/desktop/test` and `apps/desktop/scripts`, `apps/desktop/vitest.config.mts` and `check.yml`. | phases 2 and 3, for the class; the proofer and the inspector; each later author, by the rule `## Rule changes` adds |
| H4 | **The measured runs**, which the orchestrator takes after phase 1 and hands to phase 2's spawn: three whole runs on the owner's Mac, each from the repository's top as `OWLERY_CASE_TIMES=<file> pnpm --filter @owlery/desktop run test` at phase 1's commit while another session's agents work on the machine; and three attempts of `check` on a draft pull request of the branch into the release branch at the same commit, each attempt's H2 artifacts downloaded. The hand-over names each record's path, its machine, the commit and, for the hosted runner, the run's id and attempt. | phases 2 and 3 |
| H5 | **The sorting record** of phases 2 and 3, in each one's `trail/phases/phase-N.md` under `## What this phase found`: one table with the columns `Place`, `Kind`, `Before`, `After` and `Grounds`. `Place` is the line H3 printed at the phase's start commit, or the path and the case of a test file's text. `Kind` is one of `derived`, a figure set from its member's measured time; `layer`, removed where its layer's figure covers it; `enclosing`, set past the bounds it encloses; `result`, a bound whose running out is a result and fails nothing; `fact`, a limit that is its case's own fact; `person`, a limit of a file only a person's command runs; `state`, replaced by a wait for a state; `separation`, a bound of a speed reading; and `kept`, a place of the kinds `timer` or `clock` that sets no limit and asserts no speed. `Grounds` is one sentence naming the measured time and the run it stands on, the bounds it encloses, or why it detects no hang. | the proofer; the inspector; #1011's work item (6) |
| H6 | **The figures**, exported by `apps/desktop/scripts/state-bound.mjs`: `STATE_MS` and `ROOM`, numbers, and `CASE_MS` and `HOOK_MS`, each an object from each layer of `apps/desktop/scripts/layers.mjs#LAYERS` to milliseconds. `CASE_LIMIT_RATIO` goes (`## Removes`). | `apps/desktop/vitest.config.mts`; `apps/desktop/test/waits.ts`; the reporter's near-limit line of phase 2; phase 3, which reads `ROOM`; each reader G5 names |

## Rule changes

- change
  file: docs/testing.md
  section: Waits
  from: **Every wait of a test file or a helper goes through `apps/desktop/test/waits.ts`, whose bound for a state, 30 s, every layer takes,
  to: **Every wait of a test file or a helper goes through `apps/desktop/test/waits.ts`, whose bound for a state, `STATE_MS` of `apps/desktop/scripts/state-bound.mjs`, every layer takes,
- change
  file: docs/testing.ko.md
  section: 기다림
  from: 모든 레이어가 그 모듈이 상태에 주는 한도 30초를 쓰며,
  to: 모든 레이어가 그 모듈이 상태에 주는 한도인 `apps/desktop/scripts/state-bound.mjs`의 `STATE_MS`를 쓰며,
- change
  file: docs/testing.md
  section: Waits
  from: The case limit of every layer is twice the bound, so a wait that runs out names what it read before Vitest ends the case, and a case limit longer than that names in a comment the case's measured time or the person's run that times it.
  to: Each layer's case limit stands past the bound, as the rule below on how a limit is set derives it, so a wait that runs out names what it read before Vitest ends the case, and a case or a hook that names a limit of its own names in a comment the measured time it stands on or the person's run that times it.
- change
  file: docs/testing.ko.md
  section: 기다림
  from: 모든 레이어의 테스트 한도는 이 한도의 두 배이므로, 다 기다린 기다림은 Vitest가 테스트를 끝내기 전에 읽은 것을 말하고, 그보다 긴 테스트 한도는 그 테스트를 잰 시간이나 그 시간을 재는 사람의 실행을 주석에 적습니다.
  to: 레이어마다 테스트 한도는 아래의 한도를 정하는 규칙이 끌어내는 대로 이 한도보다 길므로, 다 기다린 기다림은 Vitest가 테스트를 끝내기 전에 읽은 것을 말하고, 자기 한도를 따로 두는 테스트나 훅은 그 한도가 기대는 잰 시간이나 그 시간을 재는 사람의 실행을 주석에 적습니다.
- add
  file: docs/testing.md
  section: Waits
  to: **A limit or a bound of the suite stops a hang and names it, and a case that did not hang passes it on the slowest run measured, with room to spare.** A case hangs where it awaits something that never comes: a state, a process's end, or an answer of the window or of the daemon. A wait of `apps/desktop/test/waits.ts` that runs out names what it waited for and the last value it read. A case that Vitest ends at its limit names each wait of that module its body still awaited, with the same two facts. A start of a process in the case's own thread blocks the thread that runs Vitest's limit, so its own timeout is the one that ends it and names its command. A bound whose running out is a result, such as a grace before a kill, a limit that is its case's own fact, and a limit of a file only a person's command runs detect no hang, and each says which in its comment. On 2026-12-08 the hosted `app` job of #1025 failed a case at its limit of 60 s with no word of what it awaited, a wait of 30 s for a stop whose own bound was 45 s, and a ratio of the page's speed, and no failed case's code had changed (issue #1026).
    check: apps/desktop/test/waits.test.ts

    **Each limit and bound of the suite is derived from measured runs, and its derivation stands beside it.** The measured runs are whole runs on the owner's Mac beside the machine's other work, and attempts of `check`'s jobs on the hosted runner, each writing the record that `OWLERY_CASE_TIMES` names (*How a run is measured*). The room is the largest ratio between the longest and the shortest time of one case across the measured runs, over the cases that took a second or more in each. The bound for a state, `STATE_MS`, is the longest time a wait that names no bound of its own took for its state to come, times the room. A layer's case limit is the longest time a case of that layer took, times the room, plus the bound, and its hook limit is the same for its hooks. A limit or a bound that encloses steps with bounds of their own stands past the sum of those bounds, so the inner bound that runs out names its step. A wait, a case or a hook that names a figure of its own stands on its own measured time the same way. A process's own timeout stands past its case's measured time times the room. A case, a hook or a wait that a measured run ended at its limit took at least that limit and enters no room: what its run named it awaiting is read, a hang is an issue of its own, and a slow run sets its figure at no less than that limit times the room. `apps/desktop/scripts/state-bound.mjs` holds the inputs of the figures, each with the run and the member that gave it, and a figure of a member's own holds its measured time in its comment.
    check: apps/desktop/test/waits.test.ts

    **A case asserts the machine's speed only as a line between two measured readings, and asserts a state where one shows its fact.** A time or a ratio a case reads of a clock, such as the page slowed by a throttle against the page at its own rate, is a reading of the machine and of its load. Its bound stands between the readings the measured runs took of the two sides, with the room on each side, and a reading that cannot leave that room is changed until it can, or its assertion goes. On the hosted runner the slowed page read 1.68 to 2.87 times its own time against a bound of 3, where the throttle asks for 6 (issue #1026).
    check: apps/desktop/test/slowed-page.test.ts

    **The places that set a limit, a bound, a timeout or a timer, and each place that reads a clock, are what `node apps/desktop/scripts/limits.mjs` prints, and every run names each case, hook and wait that comes near its figure.** Review reads each new place it prints against the rules above. After a run the reporter `apps/desktop/scripts/case-times.mjs` prints one line for each case, hook and wait whose time, times the room, passed its limit or its bound, and on GitHub one warning annotation for each, and it blocks nothing, as the budget's report blocks nothing (*The budget*). Such a line says that the figure no longer stands on the runs that measured it, and the orchestrator files an issue for it.
    check: apps/desktop/test/limits.test.ts apps/desktop/test/case-times.test.ts
- add
  file: docs/testing.ko.md
  section: 기다림
  to: **테스트 묶음의 한도는 멈춘 테스트를 멈추고 무엇에서 멈췄는지 말하며, 멈추지 않은 테스트는 잰 실행 가운데 가장 느린 실행에서도 여유를 남기고 그 한도 안에 끝납니다.** 테스트가 멈춘다는 것은 끝내 오지 않는 무언가를 기다린다는 뜻입니다. 오지 않는 상태, 끝나지 않는 프로세스, 창이나 데몬의 오지 않는 답이 그렇습니다. `apps/desktop/test/waits.ts`의 기다림은 다 되면 무엇을 기다렸는지와 마지막으로 읽은 값을 말합니다. Vitest가 한도에서 끝낸 테스트는 그 본문이 아직 기다리던 그 모듈의 기다림을 저마다 같은 두 가지와 함께 말합니다. 테스트 자신의 스레드에서 프로세스를 띄우면 Vitest의 한도가 도는 스레드가 막히므로, 그것을 끝내고 그 명령을 말하는 것은 그 프로세스 자신의 시간 제한입니다. 다 되는 것 자체가 결과인 한도, 곧 죽이기 전에 기다려 주는 시간과, 테스트 자신의 사실인 한도와, 사람의 명령만 돌리는 파일의 한도는 멈춤을 잡지 않으며, 저마다 어느 것인지 주석에 적습니다. 2026-12-08에 #1025의 호스팅 `app` 작업은 무엇을 기다렸는지 한마디도 없이 60초 한도에서 테스트 하나를, 자기 한도가 45초인 멈춤을 30초 기다린 기다림 하나를, 페이지 속도의 비율 하나를 실패시켰고, 실패한 테스트의 코드는 하나도 바뀌지 않았습니다(이슈 #1026).
    check: apps/desktop/test/waits.test.ts

    **테스트 묶음의 한도는 모두 잰 실행에서 끌어내고, 끌어낸 과정을 그 옆에 둡니다.** 잰 실행은 컴퓨터의 다른 일과 나란히 소유자의 Mac에서 돌린 전체 실행과, 호스팅 러너에서 돈 `check` 작업들의 시도이며, 저마다 `OWLERY_CASE_TIMES`가 가리키는 기록을 씁니다(*실행을 재는 법*). 여유는 잰 실행들에 걸친 한 테스트의 가장 긴 시간과 가장 짧은 시간의 비율 가운데 가장 큰 값이며, 모든 실행에서 1초 이상 걸린 테스트만 셉니다. 상태를 기다리는 한도 `STATE_MS`는 자기 한도를 따로 두지 않은 기다림이 상태가 오기까지 걸린 가장 긴 시간에 여유를 곱한 값입니다. 레이어의 테스트 한도는 그 레이어의 테스트가 걸린 가장 긴 시간에 여유를 곱하고 상태 한도를 더한 값이고, 훅 한도는 그 레이어의 훅에 대해 같습니다. 자기 한도를 가진 단계들을 감싸는 한도는 그 한도들의 합보다 길게 서므로, 다 된 안쪽 한도가 자기 단계를 말합니다. 자기 한도를 따로 두는 기다림, 테스트, 훅은 같은 방식으로 자기의 잰 시간에 기댑니다. 프로세스 자신의 시간 제한은 그 테스트의 잰 시간에 여유를 곱한 값보다 길게 섭니다. 잰 실행이 한도에서 끝낸 테스트, 훅, 기다림은 적어도 그 한도만큼 걸린 것이고 여유에는 들어가지 않습니다. 그 실행이 그것이 기다렸다고 말한 것을 읽어, 멈춤이면 따로 이슈가 되고, 느린 실행이면 그 한도에 여유를 곱한 값보다 짧지 않게 한도를 정합니다. `apps/desktop/scripts/state-bound.mjs`는 한도들의 입력을 저마다 그 값을 낸 실행과 테스트와 함께 담고, 자기 한도를 따로 둔 곳은 그 잰 시간을 주석에 적습니다.
    check: apps/desktop/test/waits.test.ts

    **테스트는 컴퓨터의 속도를 두 잰 값 사이의 선으로만 확인하고, 상태가 그 사실을 보여 주면 상태를 확인합니다.** 테스트가 시계에서 읽은 시간이나 비율, 곧 스로틀로 늦춘 페이지와 제 속도의 페이지를 견주는 값은 컴퓨터와 그 부하를 읽은 값입니다. 그 한계는 잰 실행들이 양쪽에서 읽은 값 사이에 양쪽으로 여유를 두고 서며, 그 여유를 남기지 못하는 읽기는 남길 수 있을 때까지 바꾸거나 그 확인을 없앱니다. 호스팅 러너에서 늦춘 페이지는 스로틀이 6을 요구하는데도 제 시간의 1.68배에서 2.87배로 읽혀 한계 3에 못 미쳤습니다(이슈 #1026).
    check: apps/desktop/test/slowed-page.test.ts

    **한도, 상태 한도, 시간 제한, 타이머를 두는 곳과 시계를 읽는 곳은 `node apps/desktop/scripts/limits.mjs`가 출력하는 것이고, 모든 실행은 자기 한도에 가까워진 테스트, 훅, 기다림을 말합니다.** 리뷰는 그 명령이 새로 출력하는 곳을 위 규칙에 비추어 읽습니다. 보고기 `apps/desktop/scripts/case-times.mjs`는 실행이 끝나면 걸린 시간에 여유를 곱한 값이 자기 한도를 넘은 테스트, 훅, 기다림마다 한 줄을, GitHub에서는 저마다 경고 주석 하나를 출력하며, 예산 보고처럼 아무것도 막지 않습니다(*예산*). 그런 줄은 그 한도가 그것을 잰 실행에 더는 기대지 않는다는 뜻이고, orchestrator는 그것으로 이슈를 만듭니다.
    check: apps/desktop/test/limits.test.ts apps/desktop/test/case-times.test.ts
- add
  file: docs/testing.md
  section: How a run is measured
  to: **A run that measures the limits runs beside the machine's other work on purpose, and records each case's, hook's and wait's time.** A limit holds on the slowest run a case meets, so its measured runs are taken under load, where a run that measures the suite's time is taken alone. The orchestrator makes each such run as a whole run from the repository's top, `OWLERY_CASE_TIMES=<file> pnpm --filter @owlery/desktop run test`, while another session's agents work on the machine, and the record holds the machine's cores and its 1-minute load at the run's start and at its end. The hosted runner's measured runs are the records `check` keeps (*`check` on GitHub*).
- add
  file: docs/testing.ko.md
  section: 실행을 재는 법
  to: **한도를 재는 실행은 일부러 컴퓨터의 다른 일과 나란히 돌리고, 테스트, 훅, 기다림마다 걸린 시간을 기록합니다.** 한도는 테스트가 만나는 가장 느린 실행에서도 성립해야 하므로, 테스트 묶음의 시간을 재는 실행은 혼자 돌리지만 한도를 재는 실행은 부하 아래에서 돌립니다. orchestrator는 다른 세션의 에이전트가 컴퓨터에서 일하는 동안 저장소의 맨 위에서 `OWLERY_CASE_TIMES=<file> pnpm --filter @owlery/desktop run test`로 전체 실행을 하며, 기록은 컴퓨터의 코어 수와 실행의 시작과 끝의 1분 부하를 담습니다. 호스팅 러너에서 잰 실행은 `check`가 남기는 기록입니다(*GitHub의 `check`*).
- add
  file: docs/testing.md
  section: `check` on GitHub
  to: **Each `unit` shard and the job `app` write the record of each case's, hook's and wait's time, and keep it as an artifact of the run's attempt, `case-times-unit-<shard>-<attempt>` or `case-times-app-<attempt>`, whether the job passed or failed.** Each hosted run is then a measured run of the limits (*Waits*), on the slower machine, at no cost of a run of its own.
    check: apps/desktop/test/check-workflow.test.ts
- add
  file: docs/testing.ko.md
  section: GitHub의 `check`
  to: **`unit`의 조각마다, 그리고 `app` 작업은 테스트, 훅, 기다림마다 걸린 시간의 기록을 쓰고, 작업이 통과했든 실패했든 그것을 실행 시도의 산출물 `case-times-unit-<shard>-<attempt>`나 `case-times-app-<attempt>`로 남깁니다.** 그러면 호스팅 실행마다 따로 실행을 들이지 않고도 더 느린 컴퓨터에서 한도를 잰 실행이 됩니다(*기다림*).
    check: apps/desktop/test/check-workflow.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The case limit as a fixed multiple of the bound | `apps/desktop/scripts/state-bound.mjs#CASE_LIMIT_RATIO` | Each layer's `CASE_MS` is derived (H6), by the rule the fifth operation of `## Rule changes` adds |
| Its re-export | `apps/desktop/test/waits.ts#CASE_LIMIT_RATIO` | Nothing reads it once the ratio is gone (G5) |
| The case that pins the ratio | `apps/desktop/test/waits.test.ts#gives a case of every layer twice the bound as its limit` | A pin of a derived value states the figure a second time. The case that reads each project's limit against its layer's `CASE_MS` holds what the configuration takes (A6) |
| The pins of the bound's value | `apps/desktop/test/waits.test.ts#expect(STATE_MS).toBe(30_000)` and `apps/desktop/test/built-app-presses.test.ts#expect(STATE_MS).toBe(30_000)` | The same: the cases around each line read each wait's default against `STATE_MS` itself |

Framed 2026-12-08 by framer, before the build.
