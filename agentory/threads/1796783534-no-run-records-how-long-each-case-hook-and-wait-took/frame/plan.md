# Implementation Plan: no run records how long each case, hook and wait took (#1141)

## Technical context

The tree as read at `a514c1d1`.

The work builds on:
- `apps/desktop/scripts/test-times.mjs`, #1030's reporter of file times, whose record and artifacts this work keeps apart from its own (`frame/design.md` G1, G2).
- `apps/desktop/scripts/shards.mjs`, whose deal downloads the times artifacts by name (G2).
- `apps/desktop/vitest.config.mts`, which names the reporters and loads `running-case.ts` as a setup file of every project (G9).
- `apps/desktop/test/waits.ts`, `apps/desktop/test/case-mark.ts` and `apps/desktop/test/running-case.ts`, the waits and the mark of the running case (G5).
- `apps/desktop/test/fixture-projects.ts` and `apps/desktop/test/waits.test.ts`, which #1026's part 1 changes (G7, G8).
- `apps/desktop/test/slowed-page.test.ts`, the member of *Scope* item 5.
- `.github/workflows/check.yml` with `apps/desktop/test/check-workflow.test.ts` (G2, G10).
- `docs/testing.md` and `docs/testing.ko.md`, which `frame/design.md` `## Rule changes` amends.

The structural assumptions each stand in a row of `frame/design.md` *Grounding*: that the deal downloads the times artifacts alone, by their name (G2); that Vitest's reporter reads a case's time and limit and a hook kind's start and end, and no hook's limit (G3); that a stack line read in a case names the source's line (G4); that a case's mark ends at its limit (G5); that a parse of the code lists the class where a spelling search samples it (G6); and that a vitest run a case starts inherits the run's variables (G8).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Record each case's, hook's and wait's time in every run that names a file, and keep each hosted job's record (H1, H2) | Each such run writes one more file, and each hosted job keeps one more artifact | chosen: no run records a time finer than a file's (`frame/design.md` G1), so no limit can be derived from a run, and #1142 derives each from this record |
| Set the limits now from the hosted failures #1026 read, with no record | What produces the guess stays: the next limit is set the same way, and a case cut at it still names nothing | rejected: a limit set before a record stands is the issue's defect again, and #1142 sets them from the record |
| The reporter stands in a module of its own, `apps/desktop/scripts/case-times.mjs` | A second reporter reads the same run beside `test-times.mjs` | chosen: `test-times.mjs` answers for each file's time against its layer's budget and for the run's wall time, and this record answers for each case's, hook's and wait's time against its limit, another subject (`docs/architecture.md` *Overall layout*) |
| Grow `test-times.mjs` to write the record into #1030's file | The deal downloads each shard's whole record at every `check`, and the budget's reporter holds two subjects | rejected: the row above |
| H1 holds no field of #1030's record, and a reader pairs the two by each case's file and by the artifacts' common suffix | A reader that wants a case's layer opens two files | chosen: the fold of #1026's later parts at `723e01d9` asks it, and a field held twice is one a later change of either record makes disagree |
| H2 keeps an artifact of its own, `case-times-<job>-<attempt>` | None found: the deal downloads only artifacts named `test-times-unit-<shard>-<attempt>` (G2) | chosen: the fold asks it |
| Put `case-times.json` inside #1030's times artifact | The deal reads the first `.json` entry of the artifact's folder (G2), so in one run it reads the case record, finds no `files`, and deals no shard by times | rejected: the row above |
| A case's pending waits stand on its mark in `case-mark.ts`, which `waits.ts` adds to and `running-case.ts` reads | The mark holds one more field | chosen: the mark is the one state that knows which body made a call and that Vitest ended it (G5) |
| A module of its own for the pending waits | It would read the store of the marks, so two modules would share one state | rejected: the row above |
| What a test file's process hands the record, each call of a wait and each reading, stands in a module of its own, `apps/desktop/test/recorded-times.ts` | One more module that `waits.ts` imports | chosen: `waits.ts` answers for how a case waits, and handing times to the run's record is another subject, one `slowed-page.test.ts` calls too |
| Grow `waits.ts` to hand the record each call and each reading | A case that records a reading imports the waits for it, and the waits hold two subjects | rejected: the row above |
| A cut case's pending waits stand in the record too, as `cases[].awaiting` of H1 | The record holds a little of what the failure prints | chosen: #1142 reads what a cut case awaited to tell a hang from a slow run, and a record is a file it reads where a job's log is text a person reads |
| A cut case's waits in its failure alone | #1142 reads each hosted job's log by hand for each cut case | rejected: the row above |
| Time each hook on the reporter's clock, once for each kind on each suite, case or file, with no limit (G3) | A hook's time is read to within about 100 ms, and two hooks of one kind on one suite are read as one | chosen: Vitest reports no finer time and no hook's limit (G3); 100 ms is a hundredth of Vitest's default hook limit, and H3 prints each hook's limit where it is written |
| A setup file that wraps vitest's hook functions to time each hook in its own process | Every hook of every file registers through a wrapper of the suite's, a mechanism no record of a defect asks for | rejected: the row above |
| The record is written at the run's end, as #1030's is | A run killed before its end, as by a job's `timeout-minutes`, keeps no record | chosen: the case limit ends every case but one blocked in a synchronous start (#1026's G3 at `cbdbca1d`), no record holds such a hang, and the job's log names the case that ran |
| The record is written as the run goes | Each case's end writes to the file, and the record becomes a stream a reader joins | rejected: the row above |
| The lister is committed as `apps/desktop/scripts/limits.mjs`, with its cases in `apps/desktop/test/limits.test.ts` | Each change of it runs every test file at the gate, since a path under `apps/desktop/scripts/` is the suite's harness (G10) | chosen: the issue asks for one command, and #1142, the proofer and the inspector rebuild the class from it at any commit |
| The class's method stated in the frame and run from a probe in a scratch folder | No later party can rebuild the class | rejected: the row above |
| H3 adds the kinds `figure` and `text` to the six of #1026's H3 at `cbdbca1d` | The output grows by the constants and the lines of fixture text, some of which set no limit | chosen: the issue asks that one command list every place, and the constants and the fixture texts set limits (G6), part 1's among them (G7) |
| H3 with the six kinds, and the fixture texts listed by a `git grep` beside it | Two commands list the class, and a reader that runs one misses the other's places | rejected: the row above |
| This work gives `recorded-times.ts` a reading, and takes one member, `slowed-page.test.ts` | #1142 adds the call to each other member it keeps before its measured runs | chosen: #1142 reads each case that asserts a time and may replace its assertion with a state, so a call added here to such a case would be written twice; the slowed page's readings fail hosted runs now (#1142's comment of 2026-12-09), and every hosted run records them from this work's merge |
| Every case that asserts a bound on a clock reading records it here, as *Scope* item 5 at `cbdbca1d` reads | Many test files change twice, here and in #1142 | rejected: the row above |
| Change how `slowed-page.test.ts` reads its loops here, as phase 1 at `cbdbca1d` does | The speed case's reading and its bound change in two pull requests, and #1142's scope holds each case that asserts the machine's speed | rejected: #1142 changes the reading before its measured runs, which is all #1026's row asked of the order |
| The phases run the lister first, the record second and the hosted record third | The record waits for #1026's part 1 to merge (*Overlap with the release*) | chosen: the lister stands on no other work, so it builds while part 1 merges, and the hosted record stands on H1 |
| How each wait and each reading reaches the reporter from a test file's process | None: H1 and A3 state the result | left to the build: no other person, program or later phase reads the path, only H1 |
| How the reporter tells a case or a hook that Vitest ended at its limit from one that failed | None: H1 states the states | left to the build: no other person, program or later phase reads the method, only H1's `state` |
| How the lister follows a function that hands its own parameter on as a wait's bound, and how it finds a limit inside a literal that holds a test file's text | A helper or a text the method misses leaves a place out of the class | left to the build: the reader is the inspector, who holds the class of H3 against G6; the crafter names in `trail/phases/phase-1.md` under `## What this phase found` each helper the lister follows, where it stops, and the forms of text it matches |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | One command lists every place in the suite that sets a limit, a bound, a timeout or a timer, or reads a clock. *Scope* item 4; H3 | The files `node apps/desktop/scripts/tests-reading.mjs <paths>` prints for the phase's paths, each as `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, `limits.test.ts` among them; `pnpm run typecheck` in `apps/desktop`. On the real path, for *Done when* 3: `node apps/desktop/scripts/limits.mjs` from the repository's top at the phase's last commit, its count of each kind written in the phase record and read against G6 | `dcaa9801` |
| 2 | nothing | Every run of the suite can write how long each case, hook and wait took, and a case cut at its limit names the waits it still awaited. *Scope* items 1, 2 and 5; H1. It builds once #1026's part 1 has merged into the release branch, after a merge of the base (*Overlap with the release*) | The files `tests-reading.mjs` prints for the phase's paths, each under its layer's command as in phase 1, among them `case-times.test.ts`, `waits.test.ts`, `waits-calls.test.ts`, `running-case.test.ts`, `running-case-mark.test.ts` and `slowed-page.test.ts`, the built-app files with `OWLERY_BACKGROUND=1`, and each changed file of `process`, `pty` or `app` once slowed, as `docs/testing.md` *The runs of a work item* states; `pnpm run typecheck`. On the real path, for *Done when* 1: `OWLERY_CASE_TIMES=<scratch file> OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/waits.test.ts test/slowed-page.test.ts` in `apps/desktop`, its record read for A2 and A3 in the phase record, and the failure the fixture of `waits.test.ts` prints for its cut case read for A1 | |
| 3 | H1 | Each hosted job of `check` keeps that record as an artifact of its own. *Scope* item 3; H2 | `node scripts/test-in-electron.mjs test/check-workflow.test.ts` in `apps/desktop`. On the real path, for *Done when* 2: a run of `check` needs GitHub's runner, so the orchestrator takes it on a draft pull request of the branch into the release branch (`frame/questions.md` Q1): it downloads `case-times-unit-<shard>-<attempt>` and `case-times-app-<attempt>` of one attempt with `gh run download`, reads H1 in each, and reads in the next run's `changes` log that the deal read `test-times-*` artifacts | |

## Overlap with the release

Read on 2026-12-09: #1026's branch at `992edc04`, #1142's issue and comments, and the open pull requests and remote branches of the release, each diffed against its merge base with the release branch for the paths this work changes (`git diff --name-only`).

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1026's part 1, on `test/1026-the-case-limit-and-wait-bound-are-numbers-that-looked-right` | `apps/desktop/test/waits.test.ts`, whose fixture case phase 2 extends; `runUnderProjects` of `apps/desktop/test/fixture-projects.ts`, whose arguments part 1 changes and which phase 2's case calls; and part 1's rule that a fixture run's timeout stands past what its fixture runs, which phase 2's case follows (`frame/design.md` G7). `running-case.test.ts`, which part 1 changes, reads `running-case.ts`, which phase 2 changes | #1026 | On 2026-12-09 part 1 had recorded its broad gate, and its change is the smaller. Phase 2 builds once it has squash-merged, merging the base first, so its case is written to part 1's `runUnderProjects` and its rule once. Phase 1 changes none of these files and builds before |
| #1142, part 3 of #1026 | It reads H1 for its figures and its measured runs, and H3 for its class, and its `## Rule changes` at `cbdbca1d` states what this work's operations state | #1141 | #1142 stands on this work, as both issues order. Where this frame departs from #1026's frame at `cbdbca1d`, *Alternatives considered* above names it |

#1077 and #1078, the release's open pull requests, and the branches of #1059 and #1060 add and move cases under `apps/desktop/test`, which the lister and the record read at each run and which no check of this work holds. None of them changes a path this work changes (executed: `git diff --name-only` against each merge base, for `.github`, `apps/desktop/scripts`, `apps/desktop/vitest.config.mts`, `waits.ts`, `case-mark.ts`, `running-case.ts`, `waits.test.ts`, `fixture-projects.ts`, `check-workflow.test.ts`, `slowed-page.test.ts` and `docs/testing.md`), so none meets this work.

## Operational impact

- A new variable, `OWLERY_CASE_TIMES`: where it names a file, a run of the suite writes H1 there. Where it is absent, a run writes nothing more.
- `check.yml`'s `unit` and `app` jobs each keep one more artifact for each attempt (H2), under the repository's retention of artifacts.
- No new dependency: the lister reads code with `typescript`, which `apps/desktop/package.json` already holds.
- This pull request does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-09 | What did the reading of the frame against #1141 propose? 0 proposals; 0 agree, 0 agree with a change, 0 reject. `frame/questions.md` Q1 stands at its default: the orchestrator opens the branch as a draft pull request after phase 3 and downloads H2's artifacts of one attempt. Of *What the daemon could do beyond the issue*, none is taken here: the first three bullets are noted on #1040, which asks for them, and the fourth is filed as #1144. The lines the frame hands #1142 are posted on #1142 | The frame at `eb693c32`, read against #1141's three *Done when* items and *Scope*: G1 names what produces the guessed limits in the repository, phases 1 and 3 stand on nothing this release has not merged, and phase 2 waits on #1026's part 1 by *Overlap with the release* | `CLAUDE.md` *Framing and research*, and the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.52.0 |
