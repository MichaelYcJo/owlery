# Implementation Plan: the suite's case limits and wait bounds, set from what a hang is (#1026)

## Technical context

The tree as read at `1d049cea`.

The work builds on:
- `apps/desktop/scripts/state-bound.mjs`, the bound and the case limit (`frame/design.md` G2 (a), G5).
- `apps/desktop/vitest.config.mts`, whose projects take each layer's limit and name the reporters (G2 (c), G6).
- `apps/desktop/test/waits.ts`, `apps/desktop/test/case-mark.ts` and `apps/desktop/test/running-case.ts`, the waits and the mark of the running case (G7).
- `apps/desktop/scripts/test-times.mjs`, the reporter of file times, which this work leaves to its subject (the row below on the reporter).
- `.github/workflows/check.yml` with `apps/desktop/test/check-workflow.test.ts` (G9).
- `apps/desktop/test/slowed-page.test.ts` and `apps/desktop/test/slowed-page.ts` (G2 (e)).
- `apps/desktop/test/built-app.ts`, whose `APP_END_MS`, `KILLED_MS` and `STOP_MS` are members of the class (G2 (b)).
- `apps/desktop/scripts/layers.mjs`, whose `LAYERS` #1020 extends (G8).
- `docs/testing.md` and `docs/testing.ko.md`, which `frame/design.md` `## Rule changes` amends.

The structural assumptions each stand in a row of `frame/design.md` *Grounding*: that Vitest's reporter reads each case's and hook's time and a case's meta (G6), that a case's mark ends at its limit (G7), that Vitest does not end a case blocked in a synchronous start (G3), and that a parse of the code lists the class where a spelling search samples it (G4).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Derive each figure from measured runs on both machines, with the room the runs show, by the rule `frame/design.md` `## Rule changes` adds to *Waits* | The runs this work takes are three on each machine, so a slower run than any of them can still pass a figure; A9's line names such a case at the first run it meets | chosen: the issue asks for numbers that stand on a measurement read in whole runs on both machines, and a figure derived by a stated rule can be derived again from later runs, where a number that looked right cannot |
| Keep 30 s and 60 s, and raise the limits of the cases #1025 failed | What produces the delay (`frame/design.md` G2) stays: the next slow case fails at a number set the same way, and the complete quit, which once took 3951 ms, still fails naming nothing | rejected: a longer limit answers a symptom, and G2 (a) to (e) stand in the repository |
| One generous limit for every case, such as ten minutes | A number chosen to look safe is the issue's defect again, and a daemon that died costs every case of its file the whole limit | rejected: the first row |
| One detector, the case limit, with no bound of a wait shorter than it | A hang at a wait costs the whole case limit where today it costs the bound, and a file whose daemon died pays that limit at each case | rejected: a wait's bound stops a hang where it stands and names it at the least cost, and the case limit backs up each await that is no wait |
| A case Vitest ends at its limit names the waits its body still awaited (*Scope* item 2) | A pending call that is no wait of `waits.ts`, such as a call to the debugging port, is still named by nothing | chosen: the complete quit of G1 failed at its limit naming nothing, and whether it hung or ran slow is unreadable without it (G2 (d)) |
| Every run records its times through a reporter, and each hosted job keeps its record (H1, H2) | Each run writes one more file where the variable is set, and each hosted job keeps one more artifact | chosen: the figures need each case's, hook's and wait's time, which no run records (G2 (a)), and a record of every run lets A9 name a figure that drifts |
| Measure once with runs of their own, and keep the figures alone | No later run can show that a figure no longer covers its member, so the figures age as 30 s and 60 s did | rejected: the row above |
| The record's reporter stands in a module of its own, `apps/desktop/scripts/case-times.mjs` | A second reporter beside `test-times.mjs` reads the same run | chosen: `test-times.mjs` answers for each file's time against its layer's budget, and the record answers for each case's, hook's and wait's time against its limit, which is another subject (`docs/architecture.md` *Overall layout*) |
| Grow `apps/desktop/scripts/test-times.mjs` to write the record | The budget's reporter holds two subjects | rejected: the row above |
| The lister is committed as `apps/desktop/scripts/limits.mjs`, with its cases in `apps/desktop/test/limits.test.ts` | Each change of it runs every test file at the gate, since a path under `apps/desktop/scripts/` is the suite's harness (G9) | chosen: the inspector rebuilds the class at a phase's start commit, and the rule `## Rule changes` adds sends each later author and the proofer to its output. The case's file is named because the rule's `check:` line names it |
| The class's method stated in the frame and run from a probe in the framer's scratch folder | No later party can rebuild the class, and the inspector cannot hold H5 to it | rejected: the row above |
| The reporter's cases stand in `apps/desktop/test/case-times.test.ts` | None: the module is new | chosen: the rule's `check:` line names that file |
| The figures' inputs and their derivation stand in `apps/desktop/scripts/state-bound.mjs`, each input with the run and the member that gave it | The module's comments grow with each run's line | chosen: each measured value then stands in one place, beside the figure it gives, as the issue asks |
| A measurements document under `apps/desktop/measurements/` holds the runs, and the module holds the figures | Each measured value stands in the document and again as the module's input, and one is changed without the other | rejected: the row above |
| The room is the largest ratio between one case's longest and shortest time across the runs, over the cases of a second or more in each | A case of a second can show a wide ratio on one run's scheduling, which widens every figure | chosen: the room is what the runs show, as the issue asks, and a case under a second spends its time in a process's start and the scheduler's turns, which says nothing of a hang's room |
| A fixed factor, such as twice the longest time | A factor nobody measured is the issue's defect again | rejected: the row above |
| A member a run cut at its limit enters the room with its cut time | The complete quit cut at 60 s against its 3951 ms of another run gives a room of fifteen, and every figure grows fifteenfold on what may be a hang | rejected: a cut member is read at what its run named it awaiting, by the rule `## Rule changes` adds, and `frame/questions.md` Q2 holds the one G1 names |
| A synchronous start of a process keeps a timeout of its own | A start whose timeout is past what it needs keeps its thread for that long | chosen: no limit of Vitest ends a case blocked in it (G3) |
| A watchdog in the reporter that ends a run whose case stays past its limit, for a synchronous start with no timeout | A mechanism no recorded hang called for, in a work item that already adds two | rejected: no record holds such a hang; the orchestrator files it as an issue (`frame/design.md` *Scope*, Out) |
| Read the count of built-app files at once from the hosted runner's cores in this work | What produces part of the hosted delay is the repository's own run: three built-app files at once on a runner whose cores no run read (G2 (f)). The figures this work derives hold at the count the suite runs, and stay too long by what the count adds | rejected for this work: the count sets `check`'s wall time against its target of 6 min 30 s (`docs/testing.md` *The budget*), and #1011's work item (6) with #1030, which follows this work in the release, measures what sets the run's wall time. H1 gives it the runner's cores and each built-app file's time. `frame/questions.md` Q1 offers the owner to take the count in here |
| `slowed-page.test.ts` reads each rate's loop as the shortest of several runs taken in turn, before the measured runs | Its case takes longer by the added loops | chosen: load on the machine only lengthens a loop, so the shortest of several runs reads the throttle and not the load, and the measured runs then measure the reading that stays (G2 (e)) |
| Lower the ratio's bound under the hosted readings | A bound placed under 1.68 is a number that looked right again, and the next run's load reads lower | rejected: the row above |
| The measured runs are three on each machine (H4) | A spread three runs did not meet passes a figure | chosen: the three attempts of #1025 each failed in other cases (G1), so fewer runs would miss the spread, and each Mac run holds the machine for a whole run's length |
| One run on each machine | The spread is unread | rejected: the row above |
| The pending waits stand on the case's mark of `apps/desktop/test/case-mark.ts`, which `waits.ts` adds to and `running-case.ts` reads | The mark holds one more field | chosen: the mark is the one state that knows which body made a call and that Vitest ended it (G7) |
| A module of its own for the pending waits | It would read the same store as the mark, so two modules would share one state | rejected: the row above |
| How each wait reaches the record, through the case's meta or another path | None: the record's form is H1, which the reporter writes | left to the build: no other person, program or later phase reads the path, only H1 |
| How the reporter times a hook | None: H1 states what it records | left to the build: no other person, program or later phase reads the method, only H1 |
| How the lister resolves a function that hands its own parameter on as a wait's bound | A helper the method misses leaves a member out of the class | left to the build: the reader is the inspector, who holds H5 to H3's output at the phase's start; the crafter names in `trail/phases/phase-1.md` under `## What this phase found` each helper the lister follows, and where it stops |
| Where each figure's comment cites its run | None: each comment names its run and member as the rule states | left to the build: no other person, program or later phase reads where in the comment it stands |

## Phases

One pull request carries the three phases. The orchestrator may cut phase 1 into a pull request of its own: it would merge first, and every hosted run of the release's other pull requests would then add to the measured runs, at the cost of a second review chain.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Every run of the suite can record how long each case, hook and wait took, a case cut at its limit says what it was still waiting for, each hosted job keeps that record, and one command lists every place that sets a limit. *Scope* items 1 to 5; H1, H2, H3 | The files `node apps/desktop/scripts/tests-reading.mjs <paths>` prints for the phase's paths, each as `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, among them `case-times.test.ts`, `limits.test.ts`, `waits.test.ts`, `check-workflow.test.ts`; `slowed-page.test.ts` with `OWLERY_BACKGROUND=1`, and once slowed as `docs/testing.md` *The runs of a work item* states; `pnpm run typecheck` in `apps/desktop`. On the real path: `OWLERY_CASE_TIMES=<scratch file> node scripts/test-in-electron.mjs` over one file of `process` and one built-app file in `apps/desktop`, its record read for A2; `node apps/desktop/scripts/limits.mjs` from the repository's top, its output in the phase record for A5. The hosted record of A4 needs GitHub's runner, so the orchestrator takes it on H4's draft pull request | |
| 2 | H1, H3, H4 | Each case limit, hook limit, wait bound and timeout of the suite is set from the measured runs or removed, and every run names a case, hook or wait that comes near its figure. *Scope* items 6, 7, 9 and 10; H5, H6 | The files `tests-reading.mjs` prints for the phase's paths, each under its layer's command as in phase 1, the built-app files among them with `OWLERY_BACKGROUND=1 pnpm run test:app` where the phase changes what the built app is built from; each changed file of `process`, `pty` or `app` once slowed; `pnpm run typecheck`. On the real path, for *Done when* 1: `node apps/desktop/scripts/limits.mjs` at the phase's last commit, each line of the kinds the phase takes having its H5 row. *Done when* 3 needs the whole suite, which no agent runs (contract rule 2): the orchestrator's broad gate with `OWLERY_CASE_TIMES` set, beside other sessions' agents, and the pull request's hosted `app` job, whose records show A8 | |
| 3 | H1, H3, H4, H6 | Each case that asserts the machine's speed sets its bound between the measured readings of both sides, or asserts a state in place of the speed. *Scope* item 8; H5 | Each changed file under its layer's command as in phase 1, slowed once where it is of `process`, `pty` or `app`; `pnpm run typecheck`. On the real path: `limits.mjs` at the phase's last commit, each `clock` line having its H5 row; A10 on the hosted runner, which the orchestrator reads in the pull request's `check` | |

*Done when* 2, that `docs/testing.md` states how a limit is set and what it detects, is first applied by the settle after the release that carries this work. Before the merge, the review round that reads `frame/design.md` `## Rule changes` holds it; the later act is that settle, and the session that settles the release takes it.

## Overlap with the release

Read on 2026-12-08: #1020's frame at `ca559c08` on its branch, #1029's branch at `523a5a5a`, and the issues #1011 and #1030.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1020, the layer `daemon` and the cases left after 0.5.0 | `apps/desktop/vitest.config.mts` (a project `daemon`, which takes the case limit), `apps/desktop/scripts/layers.mjs#LAYERS`, `.github/workflows/check.yml` (comments and a step name), `docs/testing.md` *`check` on GitHub*, and the test files whose cases it moves, `daemon-restart.test.ts` among them (`frame/design.md` G8) | #1020 | The owner's order of 2026-12-08 puts #1020 first. This work's measured runs and its class read the layers and the files #1020 leaves, so a run taken before #1020 merges measures cases in layers they leave. The build merges the base once #1020 merges and reads again `LAYERS`, the projects and H3's output (`frame/design.md` *Scope*). Where #1020's second work item also precedes, by its `frame/questions.md` Q1, the build waits for it the same way |
| #1011's work item (6) with #1030, the dead cases and what sets the wall time | the test files whose cases it removes, and the whole run's times it measures; it reads H1 and H2 for each case's time and the runner's cores | this work | The owner's order of 2026-12-08 puts this work before it, and its runs after are read once this work's figures stand. A case it removes leaves the class, which its own read of H3 shows |

#1029's branch changes `frame-batch.test.ts`, `role-bundle-frame.test.ts`, `role-bundle-review.test.ts` and `role-bundle-shared-skills.test.ts` under `apps/desktop/test` (executed: `git diff --stat 1d049cea origin/chore/1029-… -- apps/desktop/test apps/desktop/scripts apps/desktop/vitest.config.mts docs/testing.md .github`), none of which the probe lister of G4 lists, and it carries the version move, which this work does not make; it meets none of this work.

## Operational impact

- A new variable, `OWLERY_CASE_TIMES`: where it names a file, a run of the suite writes H1 there. Where it is absent, a run writes nothing more.
- `check.yml`'s `unit` and `app` jobs each keep one more artifact for each attempt (H2), under the repository's retention of artifacts.
- No new dependency: the lister reads code with `typescript`, which `apps/desktop/package.json` already holds.
- This pull request does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-08 | What did the reading of the frame against #1026 propose? 0 proposals; 0 agree, 0 agree with a change, 0 reject | The frame at `cbdbca1d`, read against the issue's three *Done when* items: the classification of phase 2 holds the first, the fifth operation of `## Rule changes` the second, and A8 holds the third's instances, the cases #1025's attempts failed, on both machines | the plugin's `skills/implement/orchestration.md` *The frame is read against the issue at the spawn*, AgenticSeal 0.52.0 |
| 2026-12-08 | Is phase 1 cut into a pull request of its own that merges first, as `frame/plan.md` *Alternatives considered* weighs? No: the work stays one pull request | A pull request of phase 1 alone would merge before #1020, against the order the owner set on 2026-12-08, "1020 나누고 다 끝난후에 1026을 하면되지않을까?"; the build starts once both of #1020's work items have merged | the plugin's `skills/implement/orchestration.md` *Under agentic*, the paragraph opening **An issue's parts may be routed as separate work items**, AgenticSeal 0.52.0 |
