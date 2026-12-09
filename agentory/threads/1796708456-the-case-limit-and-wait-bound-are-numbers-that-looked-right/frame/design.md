# Design: the suite's case limits and wait bounds, set from what a hang is (#1026)

## Grounding

The tree as read at `1d049cea`, the commit the branch was cut from. #1020's branch was read at `ca559c08`.

The fold of 2026-12-09 read the tree at `485c8c7d`, this branch's merge of the release branch at #1076's merge, #1030's branch at `76e8d503`, and the hosted runs it names. Each row it wrote or changed names that commit or that run.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *Waits* | Every wait goes through `apps/desktop/test/waits.ts` under one bound for a state, a longer bound names in a comment why it is longer, and the case limit of every layer is twice that bound. The operations of `## Rule changes` add the bounds of the steps a wait, a hook or a case encloses to the reasons a longer one names, and *Scope* items 1 to 4 stand on them. The rule of the same section that opens **A wait of `apps/desktop/test/waits.ts` reads nothing** names `apps/desktop/test/running-case.test.ts` as its check, so A21 keeps asserting what it asserts. |
| `docs/testing.md` *The runs of a work item* | A phase runs the files it changed and their readers, a changed file of the layer `app` once slowed, and no agent runs the whole suite. `frame/plan.md` *Phases* stands on it. |
| `docs/testing.md` *`check` on GitHub* | The hosted runner is the slower machine, and the `app` job of a pull request's `check` runs the built-app files on it. A12 is read there. |
| `CLAUDE.md` *Framing and research* | What produces the symptom is named before the fix (G2, G12), the part headed *What the daemon could do beyond the issue* stands below, and no other product is named. A number set from runs names the limits outside the repository that bound it: part 1 sets none, and *#1026's later parts* names them for part 3. |
| `CLAUDE.md` *Work items across sessions and machines*, the paragraph opening **A unit of work stays small enough** | A part that can merge first merges first, so #1026 is cut where it stands (`frame/plan.md` *Alternatives considered*, the row on the cut). |
| `CLAUDE.md` *Work items across sessions and machines* | A frame reads another work's branch with `git show`, and the build takes that work by merging the base. |

The clauses #1026's later parts stand on are those of this table at `cbdbca1d`.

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

This work item, #1026's first part, changes (b) for each bound of a fixture run of `apps/desktop/test/fixture-projects.ts` (G12, G15). #1026's later parts change (a), (c), (d), (e) and the rest of (b) (*#1026's later parts*). For (f), the runner's speed and the other sessions' work stand outside the repository, and #1030 sets the count of built-app files at once from the machine's cores (G13).

**G3. Vitest does not end a case blocked in a synchronous start of a process (executed).** In a scratch folder, vitest 4.1.12 of this worktree ran a file with a case of limit 1000 ms that calls `spawnSync("/bin/sleep", ["4"])` and a case of limit 1000 ms that awaits a timer of 4 s. The second failed at 1002 ms. The first failed at 4009 ms, once the start had returned. A start in the case's own thread blocks the thread that runs Vitest's limit, so only the start's own timeout ends it. The probe ran in the plain Node of the worktree and not in Electron's, whose event loop runs a synchronous call the same way (read: `docs/testing.md` *The layers* runs every layer in Electron's Node). This is the structural assumption of *Scope* item 3, and a hook is a function Vitest runs under its limit the same way.

**G4. The class, and the command that finds it (executed).** The issue's "122 places" is a count of a search no record holds. A probe lister under the framer's scratch folder parsed each `.ts`, `.mts`, `.mjs` and `.js` file under `apps/desktop/test` and `apps/desktop/scripts`, outside `fixtures/`, and `apps/desktop/vitest.config.mts`, with the TypeScript parser of this worktree, at `1d049cea`. It printed 105 timeout arguments of calls of vitest's case and hook functions (42 `beforeAll`, 34 `afterAll`, 3 `afterEach`, 24 `it`, 2 `describe`), 4 `testTimeout` properties of the configuration, 21 `timeout` properties outside those calls, 28 `ms` properties, and 30 parameters whose name ends in `ms` with a default. These counts are of the probe at that commit. At `485c8c7d` the same probe printed the same counts, but for 5 `testTimeout` properties, the project `daemon` among them. A spelling search is a sample of this class, since a bound reaches a wait through helpers whose names say nothing of it: `daemon-run.ts`, `chain-run.ts`, `accounts-cases.ts` and `built-app.ts` hand their own parameter on as a wait's bound. The parse is the method that makes the class whole for code, and H3 of the frame at `cbdbca1d` is the lister #1026's part 2 commits. Two parts no parse of code reaches are listed by text: `git grep -l -E "[\"'\`]// layer: " -- apps/desktop/test` names 11 files at `1d049cea` and 12 at `485c8c7d` that hold a test file's text in a string, the A21 fixture among them; and `git grep -l -E 'performance\.now\(|Date\.now\(|process\.hrtime' -- apps/desktop/test` names 61 files at `1d049cea` and 62 at `485c8c7d` that read a clock, in code or in a page's expression. `.github/workflows/check.yml` holds six `timeout-minutes` at both commits (`grep -c`).

**G5. The places that state the figures (executed).** `git grep -n -E 'STATE_MS|CASE_MS|CASE_LIMIT_RATIO|state-bound'` outside `agentory/` names `apps/desktop/scripts/state-bound.mjs`, `apps/desktop/vitest.config.mts`, and under `apps/desktop/test` the files `waits.ts`, `waits.test.ts`, `built-app.ts`, `built-app-presses.test.ts`, `built-app-navigation.test.ts`, `chain-run.ts`, `chain-run.test.ts`, `daemon-run.ts`, `accounts-cases.ts`, `launch.ts`, `launch.test.ts`, `menu-dialogs.test.ts`, `daemon-creation.test.ts`, `worktree-bases.test.ts`, `daemon-restart.test.ts`, `korean-input.test.ts`, `korean-pane.test.ts`, `pane-first-start.test.ts`, `pane-memory.test.ts`, `pane-menu.test.ts`, `pane-session.test.ts`, `pane-tabs.test.ts`, `pty.test.ts`, `role-bundle-app.test.ts`, `role-session.test.ts`, `screenshots-app.ts`, `terminal-basics.test.ts`, `terminal-pane.ts`, `work-item-form.test.ts`, `memory.ts` and `archive-earlier-daemon.test.ts`. At `485c8c7d` it names these and `chain-run-bounds.test.ts`, `daemon-reads-records.test.ts`, `daemon-route-commit.test.ts` and `waits-calls.test.ts`. `git grep -n -i -E 'twice the bound|CASE_LIMIT_RATIO|toBe\(30_000\)'` adds `docs/testing.md` *Waits*, and `docs/testing.ko.md` *기다림* states the same in Korean. At `485c8c7d` the pin `expect(STATE_MS).toBe(30_000)` stands in `built-app-presses.test.ts` and `waits-calls.test.ts`, and no longer in `waits.test.ts`. `CASE_LIMIT_RATIO` stands in `state-bound.mjs`, in the re-export of `waits.ts` and in `waits.test.ts` alone, at both commits. The comments that state "twice the bound" stand in `waits.ts` and `vitest.config.mts`.

**G6. Vitest's reporter reads each case's and each hook's time (executed).** The reporter types of vitest 4.1.12 hold `onTestCaseReady`, `onTestCaseResult`, `onHookStart` and `onHookEnd`, and a case's `meta()`; the runner's `Test` holds its `timeout`. The worktree holds vitest 4.1.12 at `485c8c7d` too (`apps/desktop/node_modules/vitest/package.json`).

**G7. A case's mark ends at its limit (read).** `apps/desktop/test/running-case.ts` wraps the function that `@vitest/runner`'s `getFn` returns, which is the function under the case's limit, and sets the mark ended once it settles, which it does at the limit (its docstring, and `running-case-mark.test.ts`). The mark is therefore where a case's pending waits can be read once Vitest ends it.

**G8. What #1020 left (executed).** At `ca559c08`, #1020's H1 added a layer `daemon` between `process` and `pty`, which takes the case limit of every layer, and its *Scope* items 3 and 5 moved cases between files and layers. #1020 merged into the release branch as pull request #1049, and #1043 as #1076 (`gh pr list --state all`, read on 2026-12-09). At `485c8c7d`, `LAYERS` of `apps/desktop/scripts/layers.mjs` holds `logic`, `process`, `daemon`, `pty` and `app`, and `apps/desktop/vitest.config.mts` gives each its project under `CASE_MS`.

**G9. What a check of the tree holds each phase's commit to (read and executed).** `scripts/file-sizes.mjs` names a file under `apps/desktop/src` or `apps/desktop/test` past 800 lines and refuses one past 1,000. At `485c8c7d`, `wc -l` gives `apps/desktop/test/built-app.ts` 771 lines, `fixture-projects.ts` 48, `running-case.test.ts` 112, `running-case-projects.test.ts` 91, `waits.test.ts` 80, `waits.ts` 101, `running-case.ts` 55, `case-mark.ts` 21, `check-workflow.test.ts` 186 and `slowed-page.test.ts` 119. `scripts/gate-course.mjs` reads each path under `apps/desktop/scripts/` as the suite's harness, so a change of one runs every test file at the gate; part 1 changes no such path. `apps/desktop/test/citations.test.ts` holds each comment that cites a unit to where the unit stands, and `apps/desktop/test/reach-guard.test.ts` with `scripts/suite-reads.mjs` holds each case that reaches a path of the repository to a declaration.

**G10. The policy root holds no index, and each document has a Korean edition (executed: `ls docs agentory`, at `1d049cea` and at `485c8c7d`).** Each `file:` of `## Rule changes` is the document's path, and each operation on `docs/testing.md` carries one on `docs/testing.ko.md`. `agentory/follow-up.md` does not stand.

**G11. #1009 (executed: `gh issue view 1009`).** Its case of `tests-reading.test.ts` runs the listing under process timeouts of 60 s, which G4's `timeout` properties hold, so it is a member of the class. The issue was open at `1d049cea` and read closed on 2026-12-09.

**G12. A21 failed on the hosted runner where its wait ran out inside the stop it waited on (executed).** `gh run view 48175900508 --attempt 1 --log-failed` (#1077's `app` job), and `gh run view 48193551548 --attempt 1 --log-failed` and `--attempt 2` (#1076's), read on 2026-12-09. In each, the fixture file `test/ended.test.ts` of `apps/desktop/test/running-case.test.ts` took 33.2 s to 33.8 s. Its cases "ends at its limit with its calls still to make" and "starts the app past its limit" ended at their limits of 1000 ms and 200 ms, which the outer case asserts. Its case "waits for the late start" ran out its wait of `STATE_MS` at 29998 ms to 30004 ms. The notes it printed hold "late start: started" and no "late start: stopped", so in each the late start had returned and its stop had not ended. The stop's own bound is `STOP_MS`, 45 s (G2 (b)), whose `APP_END_MS` of 30 s stands on the main process of a started app getting little CPU under load (`apps/desktop/test/built-app.ts`, the comment of `APP_END_MS`, #444). #1026's comment of 2026-12-09 (read) adds a failure of A21 in #1056's broad gate on the owner's Mac at a 1-minute load of 17.84. What produces the failure stands in the repository: the wait's bound is shorter than the bounds of the start and the stop it waits on, and the repository's own run adds the load that lengthens the stop. No run shows whether a stop would have ended within its own bound.

**G13. What #1030 records and sets (executed: `git show origin/test/1030-…:<path>` at `76e8d503`).** `apps/desktop/scripts/test-times.mjs` writes, to the file `OWLERY_TEST_TIMES` names, each file's time, start and end, the layers, the groups of the run, `cores`, `atOnce`, `alone` and `slotWaitMs`. It records no time of a case, a hook or a wait, and no load of the machine, so it records nothing phase 1 of the frame at `cbdbca1d` needed beyond the cores. `.github/workflows/check.yml` keeps that file as the artifact `test-times-unit-<shard>-<attempt>` or `test-times-app-<attempt>`, and `apps/desktop/scripts/shards.mjs` deals a later run's shards from the first file whose name ends in `.json` that it finds in each artifact it downloads. `appFilesAtOnce` of `apps/desktop/scripts/layers.mjs` gives the built-app files at once from the cores: 3 on the hosted runner's 3 cores, and 6 on the owner's Mac of 12. #1030's `frame/questions.md` Q1 asks the owner whether the hosted runner takes 2, and was open at `76e8d503`.

**G14. R11 is no member of the class (read, and executed: `gh issue view 1062`).** `apps/desktop/test/suite-turn.test.ts`'s case R11 asserts that one of two runs marks its start after the other, where both runs free the launcher's turn before they start vitest, so the scheduler decides the order (#1062's body; #1030's `gaps.md` *Not done* at `76e8d503`). It sets no limit, bound or timeout and asserts no time read of a clock. #1062 is its issue, in milestone 10.

**G15. The fixture runs, and the bounds each encloses (executed and read).** `git grep -l runUnderProjects -- apps/desktop/test` at `485c8c7d` names `running-case.test.ts`, `running-case-projects.test.ts` and `waits.test.ts`. Each runs its fixture through `runUnderProjects` of `apps/desktop/test/fixture-projects.ts` inside a `beforeAll`. That function starts vitest with `spawnSync` under a timeout of 60 s, a synchronous start (G3), and gives back the exit status, stdout and stderr alone, so nothing it gives back names the timeout that ended a run (read). Phase 1's probe ran a fixture whose case never settles under a run timeout of 8 s: the run returned after 8017 ms with `status` 143, `signal` null and `error.code` `ETIMEDOUT`, since vitest handles the `SIGTERM` itself and exits, so such a run reads `exit 143` (executed, `trail/phases/phase-1.md` *What this phase found*). The fixtures of `running-case-projects.test.ts` and `waits.test.ts` run cases under their layer's `CASE_MS` and under limits of their own of 300 ms, and their callers' hooks name 90 s. A21's fixture runs a start hook of 60 s around a `BuiltApp.start` with the main process's inspector, which waits up to `STATE_MS` for each of two debugging targets (`built-app.ts`, the function `listed`). It then runs a case cut at 1 s whose body runs on for up to about 22 s, a case that waits `STATE_MS`, a case cut at 200 ms whose body starts and stops the late app, the case that waits `STATE_MS` for that stop under `CASE_MS`, and a stop hook of `STOP_MS`. Its caller's hook names 120 s. So in a fixture run the bounds that stand short of what they enclose are A21's start hook, its wait for the late start, that case's limit, the fixture run's timeout of each caller, and the callers' hooks around it.

`git grep -l runUnderProjects` lists the runs of `fixture-projects.ts` alone, and is no list of every vitest a test file starts. `git grep -n -E "\[VITEST" -- apps/desktop/test` at `e23e0e95` lists each one (executed): the run of `fixture-projects.ts`; in `layers.test.ts` and in `slowed-process.test.ts`, a `spawnSync` of vitest under a fixed `timeout: 60_000` of its own; and in `reach-guard.test.ts`, a `spawn` that Vitest's limit ends. Part 1 leaves those three files (*Scope*, Out).

## Scope

#1026 asks that each limit, bound and timeout the suite sets stand on a measurement or a derivation written beside it, and that `docs/testing.md` state how a limit is set and what it detects. This work item is its first part: it sets each bound of a fixture run of `fixture-projects.ts` past the bounds it encloses, A21's among them, by a derivation from bounds the tree already states and on no measured run, and it states that rule. #1026's later parts build the record of each case's time, derive the figures from measured runs, read the class member by member and fix the cases that assert the machine's speed (*#1026's later parts*).

In:

1. **The wait for the late start stands past the bounds of the start and the stop it waits on, and its case's limit stands past that wait (A12).** In A21's fixture text, in `apps/desktop/test/running-case.test.ts`, the bound is computed from the start's wait for its window, `STATE_MS`, and the stop's `STOP_MS`.
2. **The fixture's start hook stands past the bounds of the start it awaits (A13).** In the same text, computed from the start's two waits for a debugging target, each `STATE_MS`.
3. **Each fixture run's timeout stands past the limits of the hooks and cases its fixture runs in turn, and each caller's hook stands past that timeout (A13).** The members are the three callers G15 names, and `apps/desktop/test/fixture-projects.ts`, whose `runUnderProjects` runs them.
4. **A fixture run that its timeout ended says so and names the timeout (A14)**, in what `runUnderProjects` gives back.
5. **The policy names the bounds a step encloses as a reason for a longer bound or limit, and states the rule that sets them**, by `## Rule changes`, which the settle writes.

Each bound of items 1 to 3 stands past the sum of what it encloses by `MARGIN_MS` of `fixture-projects.ts`, 10 s, added once at each level. A bound equal to the sum would run out together with the last inner bound, and the steps no bound holds, such as a process's start and Vitest's collection of a file, would end the outer bound first. The 10 s are the margin `STOP_MS` of `built-app.ts` gives a stop past its own bounds. No run measured the margin, and part 3, which derives figures from measured runs, may replace it.

Out:

- **#1026's later parts.** The record of each case's, hook's and wait's time, the lister of the class, the figures derived from measured runs, each other member of the class, the configuration's hook limit (G2 (c)), the naming of a case Vitest ends at its limit, and the cases that assert the machine's speed. They are cut from this work item (`frame/plan.md` *Alternatives considered*, the row on the cut) and listed under *#1026's later parts*.
- **The other members of G2 (b) outside a fixture run, the complete-quit case of `daemon-restart.test.ts` among them.** Part 3's class read lists every member by the lister, and the runs G12 read failed none of them.
- **The vitest runs a test file starts outside `fixture-projects.ts` (G15).** `layers.test.ts` and `slowed-process.test.ts` each keep a fixed timeout of 60 s, and `reach-guard.test.ts` starts its run with `spawn`. *Scope* item 3 and the operations of `## Rule changes` name the fixture runs of `fixture-projects.ts`, and part 3's class read takes the three files.
- **R11 of `suite-turn.test.ts` (G14).** It asserts an order and holds no limit, and #1062 is its issue.
- **The calls of `BuiltApp.start` after its wait for a debugging target, which have no bound of their own** (`built-app.ts`). The bounds of *Scope* items 1 and 2 enclose the bounds the start has, and a start that hangs in such a call is named by the wait or the hook around it.
- **The count of built-app files at once (G13).** #1030 sets it, and the bounds this work sets stand past the stop's own bound at any count.

## #1026's later parts

`frame/design.md` and `frame/plan.md` as committed at `cbdbca1d` hold the rest of #1026. Each later part is a work item and a pull request of its own, which the orchestrator opens, and its frame starts from that text, folded by the lines below. Part 1 is this work item.

- **Part 2: every run can record how long each case, hook and wait took, a case Vitest ends at its limit names the waits it still awaited, each hosted job keeps that record, and one command lists every place that sets a limit.** *Scope* items 1 to 5 at `cbdbca1d`, with H1 to H3, A1 to A5, its `frame/questions.md` Q3 and its phase 1. It changes `check.yml` jobs that #1030 changes, so it builds once #1030 has merged. It folds:
  - H1 holds no field that #1030's record of the same run holds, the machine's cores and the counts at once among them, and a reader pairs the two records of one run (G13).
  - H2 keeps an artifact of its own, since #1030's deal reads the first `.json` file of each artifact it downloads (G13). Each job sets both variables.
- **Part 3: each case limit, hook limit, wait bound and timeout is set from measured runs or removed, every run names one that comes near its figure, and each case that asserts the machine's speed sets its bound between measured readings.** *Scope* items 6 to 11 at `cbdbca1d`, with H4 to H6, A6 to A11, its `## Rule changes`, its `## Removes`, its `frame/questions.md` Q2 and Q3, and its phases 2 and 3. It stands on part 2's record and on H4's measured runs. It folds:
  - The bounds part 1 set are members of the kind `enclosing`, and its rule's second paragraph states the enclosing rule no second time, since part 1's operation states it. Part 1's margin of 10 s past each sum stands on no run (*Scope*), and part 3 reads it with the figures.
  - The vitest runs of `layers.test.ts`, `slowed-process.test.ts` and `reach-guard.test.ts` are members of the class that part 1 leaves (G15).
  - Its operations that change sentences of *Waits* quote them as part 1's operations leave them.
  - Its `## Removes` row of the bound's pins names `waits-calls.test.ts` and `built-app-presses.test.ts` (G5), and the readers of `CASE_MS` are G5's list at `485c8c7d`.
  - The figures are derived at the counts of built-app files at once that #1030 sets (G13), so `frame/questions.md` Q1 at `cbdbca1d` leaves #1026.
  - The limits outside the repository that bound a figure set from runs stand beside the rule that sets it: GitHub's hosted runner, which took a file about 1.9 times as long as the Mac (G2 (f)) and has 3 cores (G13); GitHub's five macOS jobs at once, of which each attempt of `check` takes four, the three `unit` shards and `app` (read: `check.yml` at `76e8d503`), so H4's hosted attempts wait for runners while another pull request's `check` runs; the repository's retention of artifacts, 90 days (executed: `gh api repos/{owner}/{repo}/actions/permissions/artifact-and-log-retention`, 2026-12-09), within which a measured run's records are read; and the owner's Mac's 12 cores, where the other sessions' work beside a run is ordered by the launcher's slots only for the suite's own runs.

## What the daemon could do beyond the issue

- **Keep every run's record across work items.** The daemon sees each broad gate and each `check` on the machine. Kept, the records of each case's time over a whole release would re-derive the figures from every run rather than from the few runs #1026's part 3 takes, and would show a figure drifting before it fails.
- **Tell a hang from a slow run at a hosted failure.** The daemon could read a failed case's notes and named waits beside its times in earlier records, and say on the pull request whether a case cut at its limit once took seconds, as the complete quit of G1 did, or whether a wait ran out inside a step whose own bound had not, as A21's did in G12.
- **Name what ran beside a measured run.** The daemon knows each session it runs, so a measured run's record could carry which sessions worked beside it, where a run's record carries at most the load.

## User scenarios & acceptance *(mandatory)*

The rows A1 to A11 are #1026's later parts' and stand in this file at `cbdbca1d`.

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| A12. A late start and stop on a slow run | Given A21's fixture on a run where the late start's stop takes up to its own bound `STOP_MS`, then "waits for the late start" waits it out, the fixture notes "late start: stopped", and A21 passes. Given a stop that does not end, the stop's own bound ends it. Given a start that does not return, the wait runs out naming the late start's stop and the notes it read, before the case's limit and before the fixture run's timeout. | the runs of `running-case.test.ts` in `frame/plan.md` *Phases*, and phase 1's run of A21's fixture slowed; the `app` job of the pull request's `check` on the hosted runner |
| A13. A fixture run's bounds nest | Given each caller G15 names, then the limits of its fixture's hooks and cases, the fixture run's timeout and the caller's hook each stand past what they enclose, and each is computed from the bounds it encloses, with a comment naming them. | review, against G15's list; the runs of the three files |
| A14. A fixture run its timeout ended | Given a fixture whose run outlasts its timeout, then what `runUnderProjects` gives back names that the timeout ended the run, and the timeout, beside what the run printed. | a case that runs a fixture under a timeout it outlasts, seen red with the naming removed |

## Data & interfaces

This work item leaves no handover: no later phase, program or person reads what its build writes beyond the cases it changes. H1 to H6 are #1026's later parts' and stand in this file at `cbdbca1d`.

## Rule changes

- change
  file: docs/testing.md
  section: Waits
  from: or, where no measured time is the wait's fact, the interval of the daemon's own that the wait spans.
  to: or, where no measured time is the wait's fact, the interval of the daemon's own that the wait spans, or, where the state comes only after steps that have bounds of their own, those bounds, as the rule below on a bound that encloses others states.
- change
  file: docs/testing.ko.md
  section: 기다림
  from: 또는 잰 시간이 아니라 데몬 자신의 간격이 사실인 기다림이면 그 기다림이 걸치는 그 간격을 주석에 적을 때만 씁니다.
  to: 또는 잰 시간이 아니라 데몬 자신의 간격이 사실인 기다림이면 그 기다림이 걸치는 그 간격, 또는 자기 한도를 가진 단계들이 끝난 뒤에야 오는 상태라면 아래의 다른 한도를 감싸는 한도의 규칙대로 그 단계들의 한도를 주석에 적을 때만 씁니다.
- change
  file: docs/testing.md
  section: Waits
  from: and a case limit longer than that names in a comment the case's measured time or the person's run that times it.
  to: and a case limit or a hook limit longer than that names in a comment the case's measured time, the person's run that times it, or the bounds of the steps it encloses.
- change
  file: docs/testing.ko.md
  section: 기다림
  from: 그보다 긴 테스트 한도는 그 테스트를 잰 시간이나 그 시간을 재는 사람의 실행을 주석에 적습니다.
  to: 그보다 긴 테스트 한도나 훅 한도는 그 테스트를 잰 시간, 그 시간을 재는 사람의 실행, 또는 그것이 감싸는 단계들의 한도를 주석에 적습니다.
- add
  file: docs/testing.md
  section: Waits
  to: **A limit, a bound or a timeout that encloses steps with bounds of their own stands past the sum of those bounds and is computed from them, so the inner bound that runs out names its step.** A wait for a state that comes only after a start and a stop of the built app encloses the start's wait for its window and the stop's own bound. A fixture run of `apps/desktop/test/fixture-projects.ts` encloses the limits of the hooks and cases its fixture runs in turn, and the hook that starts the run encloses the run's timeout. A bound shorter than what it encloses ends a step that has not hung, and names the wrong step. Vitest does not end a hook or a case whose own thread waits on a process it started, so that process's timeout ends it, and the run that timeout ended says so and names the timeout. Between 2026-12-08 and 2026-12-09 the hosted `app` job failed `apps/desktop/test/running-case.test.ts` in four attempts, where its fixture waited 30 s for a late start and its stop, and the stop's own bound was 45 s (issue #1026).
- add
  file: docs/testing.ko.md
  section: 기다림
  to: **자기 한도를 가진 단계들을 감싸는 한도, 상태 한도, 시간 제한은 그 한도들의 합보다 길게 서고 그 한도들에서 계산하므로, 다 된 안쪽 한도가 자기 단계를 말합니다.** 빌드한 앱을 띄우고 멈춘 뒤에야 오는 상태를 기다리는 기다림은 그 띄우기가 창을 기다리는 한도와 그 멈춤 자신의 한도를 감쌉니다. `apps/desktop/test/fixture-projects.ts`의 픽스처 실행은 그 픽스처가 차례로 돌리는 훅과 테스트의 한도를 감싸고, 그 실행을 띄우는 훅은 그 실행의 시간 제한을 감쌉니다. 감싸는 것보다 짧은 한도는 멈추지 않은 단계를 끝내고 엉뚱한 단계를 말합니다. Vitest는 자기 스레드가 자기가 띄운 프로세스를 기다리는 훅이나 테스트를 끝내지 못하므로, 그것을 끝내는 것은 그 프로세스의 시간 제한이고, 그 시간 제한이 끝낸 실행은 그렇다고 말하며 그 시간 제한을 댑니다. 2026-12-08부터 2026-12-09 사이에 호스팅 `app` 작업은 `apps/desktop/test/running-case.test.ts`를 네 번의 시도에서 실패시켰는데, 그 픽스처는 늦게 띄운 앱과 그 멈춤을 30초 기다렸고 그 멈춤 자신의 한도는 45초였습니다(이슈 #1026).

## Removes

- nothing
  why: the work sets bounds and limits in place and states their rule, and takes out no unit, case, copy or rule sentence

Framed 2026-12-08 by framer, before the build.
