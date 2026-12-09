# Implementation Plan: #1142, the suite's limits and bounds set from measured runs

## Technical context

The tree as read at `e5322c0b`.

The work builds on:
- `apps/desktop/scripts/state-bound.mjs`, the bound and the case limit (`frame/design.md` G1 (a), G9).
- `apps/desktop/vitest.config.mts`, whose projects take each layer's case limit and set no hook limit (G7).
- `apps/desktop/scripts/case-times.mjs` and `apps/desktop/test/recorded-times.ts`, #1141's record and the means a case records a reading by (H1).
- `apps/desktop/scripts/limits.mjs` with `apps/desktop/test/limits.test.ts`, #1141's lister (H3, G2).
- `apps/desktop/scripts/layers.mjs`, whose `LAYERS` the figures are keyed by and whose first-line reading the derivation shares (H6, H7).
- `apps/desktop/test/fixture-projects.ts`, whose `MARGIN_MS` and `VITEST_HOOK_MS` part 1's enclosing bounds read (G1 (b), G6, G9).
- `apps/desktop/test/waits.ts`, `apps/desktop/test/built-app.ts` and the other readers of the figures that G9 names.
- `.github/workflows/check.yml` with `apps/desktop/test/check-workflow.test.ts`, for the jobs' timeouts (G8).
- `docs/testing.md` and `docs/testing.ko.md`, which `frame/design.md` `## Rule changes` amends.

The structural assumptions each stand in a row of `frame/design.md` *Grounding*: that the record holds each case's body time, each hook's time and each wait site's longest time, with no hook's limit (G3, G7); that a run's times after a failure of its file read the failure (G4); that Vitest ends a cut case's worker within the margin (G6); and that the lister runs from the repository's top only where the dependencies are installed (G2).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Derive each figure from measured runs on both machines by one command, `derive-limits.mjs`, under the rule `frame/design.md` `## Rule changes` adds | A run slower than any measured one can still pass a figure; the line of *Scope* item 6 names such a member at the first run it meets | chosen: the issue asks for numbers that stand on measured runs, and a figure a command derives can be derived again from later runs by anyone, where a number that looked right cannot (G1 (a)) |
| Keep 30 s and 60 s and raise the limits of the cases that failed hosted runs | What produces the failures stays: the next slow case fails at a number set the same way | rejected: a longer limit answers a symptom (`CLAUDE.md` *Framing and research*), and G1 (a) and (b) stand in the repository |
| Rerun a failed hosted job, or retry a failed case | What produces the failure stays, each rerun costs the job's minutes, and a hang is rerun as often as a slow run | rejected: a rerun answers a symptom, and G4 shows that the records tell a hang from a slow run, which a rerun never reads |
| One generous limit for every case, such as ten minutes | A hang costs every case of its file the whole limit, and a number chosen to look safe is the issue's defect again | rejected: the first row |
| Derive the figures by hand in the phase record from the records | No later party can derive them again, and the next measured runs repeat the work | rejected: the first row; the command is a subject of its own, so it stands in a module of its own (*Scope* item 1) |
| The room is the largest ratio of one member's longest time to its median on one machine, over members of a median of a second or more, with each file left out of a run where it failed | One member's spread widens every figure | chosen: on G3's records it gives 4.70 on the hosted runner and 1.49 on the Mac (G5), the spread a member shows between a typical and its worst run, and a member under a second spends its time in starts and the scheduler's turns |
| The room as the largest ratio of the longest to the shortest time, as #1026's frame at `cbdbca1d` stated it | A run's times after a failure of its file enter the room, and every figure grows by 14.87 on the hosted records (G5) | rejected: G4 shows that the 36 s of the case after `pane-links.test.ts`'s failed case read the failure |
| A fixed factor, such as twice the longest time | A factor nobody measured is the issue's defect again | rejected: the room is read from runs |
| A member's figure is its longest time times the room | The figures are longer than the median times the room would give | chosen: a member whose median is under a second takes no part in the room, so its median times the room can fall under its own longest time, and the room measures how far a member's worst run passes its typical one |
| A member's figure is its median times the room | A member of a median under a second and a long tail fails a run as slow as one already measured | rejected: the row above |
| A case limit and a hook limit for each layer | Five numbers where one stood | chosen: on the hosted runner the longest `logic` case took 2.3 s and the longest `app` case under the layer's limit 31 s (G3), so one limit makes a hang in `logic` cost what a slow run in `app` needs |
| One bound for a state across the layers | A wait in a layer that needs less takes the longest layer's bound | chosen: the longest waits stand in helpers that files of several layers call, as `built-app.ts` and `chain-run.ts` (G3), and `docs/testing.md` *Waits* gives every layer one bound |
| A failure of a measured run is read as a hang or a slow run before any figure, at the time the member ran to in that run, by whether it passed within that time over the room in each other run of its machine that did not fail it, and in one at least | A hang that passed slowly in another run reads as a slow run, and its figure grows | chosen: G4's four failures of `pane-links.test.ts` each read as a hang against the fourteen runs that passed them (`derive-limits.mjs` at `2cdf573b`), and the complete quit cut at 60 s took 2.3 s to 5.7 s in twenty runs. A run that failed the member too counts toward neither reading, since two hangs of one case would otherwise each read the other as a run where the state never came |
| A failed or cut member enters the room with its time | `pane-links.test.ts`'s hang gives a room of fifteen, and every figure grows fifteenfold on a hang (G5) | rejected: the row above |
| The measured runs are three whole runs on the Mac under its ordinary load and at least eight hosted attempts of each job, at phase 1's last commit after #1045's merge (H4) | A spread the runs did not meet passes a figure | chosen: the Mac's spread stayed at 1.49 or under in four runs, and the hosted runner's reached 4.70 in sixteen (G5), so the slower and wider machine takes more runs; #1161's run gave eight `app` attempts in one run, and a run at the commit the figures apply to reads the times #1045 moved (G10) |
| Take #1045's measured runs and the hosted records of the release's other pull requests as the measured runs | Their heads lack this work's phase 1 and #1045's moves stand at another commit, so a case's time is read against code that changes | rejected: the row above; those records chose the rule (G3) and give no figure |
| Measure the limits alone on the Mac, as a run that measures the suite's time is taken | A figure set on a calm machine fails the broad gate under other sessions' work, as A21 failed at a load of 17.84 (#1026's G12) | rejected: a limit holds on the slowest run a case meets |
| The lister lists the app's options by a kind of its own, `option`, resolved by the checker to a declaration under `apps/desktop/src` (H3) | Each change of the lister runs every test file at the gate (G8) | chosen: the inspector rebuilds the class at a phase's start commit, and a spelling search misses an option handed through a variable or a spread (G2) |
| A kind for every property whose name ends in `Ms` | It lists the fields of the suite's own records, such as `budgetMs` and `longestMs` | rejected: #1141's frame weighed it so; the declaration's place separates the app's options from the records' fields |
| The app's options listed by a command named in the phase record alone | No later party rebuilds the list, and the inspector cannot hold H5 to it | rejected: as #1026's frame at `cbdbca1d` rejected the class's method from a probe |
| The line near a figure prints in every run, whether or not `OWLERY_CASE_TIMES` names a file | A run prints more lines | chosen: the issue asks that every run names a limit that comes near its figure, and the broad gate sets no `OWLERY_CASE_TIMES` |
| Read a hook's own limit in its process, by wrapping vitest's hook functions, so the line covers it | Every hook's registration changes for a line no recorded failure asked for | rejected: a hook that names its own limit names its figure in its comment and stands in the lister's output (`frame/design.md` *Scope*, Out) |
| Each case of the speed class records its readings in phase 1, before the measured runs, and #1166 sets its bound from H4's readings | Its file grows by a call for each reading, and a case #1166 turns to a state drops its call again | chosen: a bound between readings needs the readings of both machines, which only a run after the call records, and H4's runs are the ones #1166 reads |
| Raise the bound of `pane-links.test.ts`'s waits | Each hang of the two cases costs longer and names nothing new | rejected: the cases hung (G4), and #879 holds them |
| Set the count of built-app files at once from the runner in this work | The figures would be read at a count this work moves | rejected: #1030 set it from the machine's cores (G1), and the figures are derived at the count the suite runs |
| `MARGIN_MS` derived from the measured time of the steps no bound holds in a fixture run | The margin is read from few runs of fixture runs | chosen: part 1 set it on no run, and the comment of 2026-12-09T02:50 on #1142 hands it to this work; G6 shows its part from a worker's end |
| How the steps no bound holds in a fixture run are timed, and how much of each `RUN_MS` they take | None: the derivation states what the margin covers | left to the build: the reader is the proofer, who reads `MARGIN_MS` against the times phase 2 writes in `trail/phases/phase-2.md` under `## What this phase found`, the run under Electron's Node that G6 did not take among them |
| The form of each line `derive-limits.mjs` prints | None: H7 states what it prints | left to the build: the readers are phase 2, which reads the lines as phase 1 writes them in `trail/phases/phase-1.md` under `## What this phase found`, and the proofer |
| How `case-times.mjs` reaches `ROOM` and each layer's figures for its line | None: A9 states the line | left to the build: no other person, program or later phase reads the path, only the line |
| Where each figure's comment cites its run | None: each comment names its run and member as the rule states | left to the build: no other person, program or later phase reads where in the comment it stands |
| Which cases of the speed class G2's search missed, and which it counted and are none | A member the search missed records no reading in H4's runs | left to the build: the reader is the proofer, who reads the cases phase 1 names in `trail/phases/phase-1.md` under `## What this phase found` as given a reading against each `clock` line `limits.mjs` prints at phase 1's last commit |

## Phases

The measured runs (H4) and the build wait for #1045's squash merge, which the build takes by merging the base before phase 1 (`frame/design.md` G10). Phase 3 of the frame as committed at `4c7fadf9`, the cases that assert the machine's speed, is #1166 since the cut of 2026-12-09 (`frame/questions.md` Q1), and it reads phase 1's readings in H4's records.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | One command derives the limits from the records of runs, each case that asserts the machine's speed records what it read, and the lister also lists the options a case hands the app, the daemon among it. *Scope* items 1, 2 and 3; H3, H7 | In `apps/desktop`: each file `node apps/desktop/scripts/tests-reading.mjs <paths>`, run from the top, prints for the phase's paths, as `node scripts/test-in-electron.mjs test/<file>`, among them `derive-limits.test.ts`, `limits.test.ts` and each changed file of the speed class; a built-app file among them with `OWLERY_BACKGROUND=1`; each changed file of `process`, `pty` or `app` once with `OWLERY_TEST_SLOW=1`; one case alone as `node scripts/test-in-electron.mjs test/<file> --testNamePattern=<its title>`; `pnpm run typecheck`. On the real path: `node apps/desktop/scripts/derive-limits.mjs` from the top over G3's records, its output in the phase record (A12); `node apps/desktop/scripts/limits.mjs` from the top, its `option` lines in the phase record (A13); `OWLERY_CASE_TIMES=<scratch file> node scripts/test-in-electron.mjs test/<file>` over one file of the speed class of each layer it changes, its `readings` read (A14). Then the orchestrator takes H4, whose hosted half needs GitHub's runner, which the build's machine lacks | `3e52fe10` |
| 2 | H3, H4, H7 | Each case limit, hook limit, wait bound and timeout of the suite is set from the measured runs or stands with its grounds, and every run names one that comes near its figure. *Scope* items 4, 5, 6 and 8; H5, H6 | As phase 1, over the phase's paths, with the built-app files in one batch as `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` where the phase changes what the built app is built from, and `check-workflow.test.ts` for `check.yml`. On the real path: for *Done when* 1, `derive-limits.mjs` over H4's records printing the values `state-bound.mjs` holds (A6), and `limits.mjs` at the phase's last commit, each of its lines of the phase's kinds having its H5 row (A7); for *Done when* 2, the case of `case-times.test.ts` over a fixture run under the configuration's projects (A9). *Done when* 1 on a slow run that did not hang (A8) needs the whole suite, which no agent runs (contract rule 2), and the hosted runner: the orchestrator's broad gate with `OWLERY_CASE_TIMES` set beside other sessions' agents, and the pull request's hosted `unit` shards and `app` job, whose records it reads | |

The rules `frame/design.md` `## Rule changes` adds are first written into `docs/testing.md` and `docs/testing.ko.md` by the settle after the release that carries this work. Before the merge, the review round that reads `## Rule changes` holds them; the later act is that settle, and the session that settles the release takes it.

## Overlap with the release

Read on 2026-12-09 with `git fetch --all --prune`, `gh pr list --state all`, the open issues of the release's milestone, and #1045's branch at `39f2bf28`.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1045, branch `test/1045-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand` at `39f2bf28`, in review with no pull request | The test files of its class, whose case time it moves into `beforeAll` hooks, and whose limits it leaves as written (its A5); this work sets those limits and reads the hooks' times | #1045 | A figure read before #1045's moves would be read against times it changes (`frame/design.md` G10). The build merges the base once #1045 merges, before phase 1, and phase 2 reads the lister at its own start |
| #1166, phase 3 of this frame as committed at `4c7fadf9`, cut on 2026-12-09 and filed in the release with no branch | The cases of the speed class, which this work's phase 1 gives a recorded reading, and the paragraph of `docs/testing.md` *Waits* on a speed, which stands after this work's paragraphs | this work | #1166 sets each bound from the readings H4's runs record at this work's phase 1, and its paragraph of the policy follows this work's in the settle's merge order |
| #1156, an issue with no branch: #1045's sweep of dead and duplicated cases | Every test file it reads, among them the members of this work's class | this work | #1045's frame has the sweep start once every open item of the release that changes a test file has merged; a case it removes leaves this work's class, which its own read of the lister shows |

#1160 merged as #1161 and #1141 as #1147 before this frame, and this branch holds both; this work takes `slowed-page.test.ts` no further (`frame/design.md` *Scope*, Out). The release's other open issues are merged into the release branch and close with it.

## Operational impact

- No new variable or dependency: the derivation reads #1141's records, and the lister's new kind reads code with `typescript`, which `apps/desktop/package.json` already holds.
- Each layer takes a case limit and a hook limit of its own, so a hang costs its layer's limit, which rises in a layer whose slow runs need more and falls where they need less.
- `check.yml`'s jobs and steps take timeouts derived from their hosted times.
- Every run prints a line for each case, hook and wait near its figure, and on GitHub one warning annotation for each; no line changes a run's exit.
- This pull request does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-09 | What did the reading of the frame against #1142 propose? 0 proposals; 0 agree, 0 agree with a change, 0 reject. `frame/questions.md` Q1 stands at its default, **Cut**: phases 1 and 2 build here and close #1142, whose body is narrowed so; phase 3, the speed class, is filed as #1166 in release 0.6.0. Q2 stands at its default: the orchestrator takes H4's Mac runs and the hosted attempts on a draft pull request. The lines for #879 are posted, and the hosted start load is filed as #1165. The build waits for #1045 to merge | The frame at `4c7fadf9`, read against #1142's *Done when*: G1 names what produces the guessed limits in the repository, G2 counts the lister's class by outcome, G5 derives the room from recorded runs of both machines, and the owner's direction of 2026-12-08 to merge work with many phases in parts is Q1's default; #1166 is a cut of an issue the release holds | `CLAUDE.md` *Framing and research*, and the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.52.0 |
