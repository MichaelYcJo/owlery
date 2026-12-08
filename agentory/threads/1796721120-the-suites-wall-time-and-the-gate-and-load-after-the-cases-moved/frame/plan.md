# Implementation Plan: what sets the suite's wall time, and the gate and the load after the cases moved (#1030, #1011 work item (6))

## Technical context

The tree as read at `58eb4eb0`, with #1020's branch at `3e95a046` and #1026's at `e31be63e`.

The work builds on:
- `apps/desktop/vitest.config.mts`, whose projects take their counts at once from `apps/desktop/scripts/layers.mjs` and run in two groups (`frame/design.md` G1);
- `apps/desktop/scripts/test-times.mjs`, the reporter of each file's time, whose record H1 extends (G3, G5);
- `apps/desktop/scripts/test-in-electron.mjs`, the launcher, and `apps/desktop/scripts/suite-turn.mjs`, its slots (G3);
- `.github/workflows/check.yml`, whose `changes`, `unit` and `app` jobs H7 and H8 change, with #1026's H2 artifacts beside them (G2);
- vitest 4.1.12's grouping, ordering and reporter hooks, read in the main checkout's `apps/desktop/node_modules/vitest/dist` (G1, G4, G5);
- `apps/desktop/measurements/suite-times.md`, which H10 extends;
- the test files of *Scope* items 8 and 9 as #1020's two work items leave them (G9).

The structural assumptions stand in `frame/design.md` G1 (two groups, each held by its sum over its count), G2 (the shards held by vitest's slicing; a run's artifacts readable by a later run), and G5 (a reporter can stamp a file's start and end).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Cut case time alone, as #1030's items 2 and 3 ask | The wall time falls by each second cut divided by its group's count, as 130 s of case time gave 16 s in release 0.5.0 (G1) | rejected as the whole answer: G1 shows the wall time held by each group's sum over its count, so the counts and the hosted slicing (*Scope* items 5 and 7) are the change of what sets it. The cuts stay, where the records show weight (*Scope* item 8) |
| Choose the counts at once from runs of each group alone (*Scope* item 5, H5, H6) | A count raised beyond the machine's room lengthens every file, and a case nears a limit #1026 derived at the old count | chosen: `docs/testing.md` *The runs of a work item* already has the share changed only from runs alone, and no run chose it (G6). H6's rule takes a count only where its span beats the spread of two runs at the tree's count, and refuses a count whose records hold a cut case or a new near-limit line |
| Run the built-app group beside the first group, in a second vitest process the launcher starts | The failures' record and the times record split in two, the gate reads one; at 8 plus 3 files at once the machine runs 11 of 12 slots, and where the machine has no room the two groups only slow each other (G1) | rejected: the counts of H6 give the same lever inside one process, and H5 measures whether the machine has the room |
| Give every built-app file the first group's count, in one `groupOrder` | vitest refuses projects of one `groupOrder` with different counts, and eight built-app files at once missed the page's timers on a 10-core Mac (#118, `docs/testing.md` *The layers*) | rejected |
| The counts as functions of the machine's cores, `filesAtOnce(cores)` and `appFilesAtOnce(cores)` | A function fitted to two machines gives a third machine a count nobody measured | chosen: the hosted runner has 3 cores and the owner's Mac 12, and #1026's G2 (f) names the built-app count as read from no runner's cores. H6 fixes the 3-core values to those #1026's hosted limits stand on |
| Keep `APP_AT_ONCE` a constant | The Mac keeps 3 built-app files at once whatever its runs show, and the runner keeps a count read from no cores | rejected |
| A measuring run takes every slot (H3) | Every other session's run of the suite waits for the length of a measuring run | chosen: `CLAUDE.md` *Work items across sessions and machines* bars an agent from reading the machine's processes, so nothing else keeps a run alone, and the runs #1011 compared ran beside others at a median load of about 9 and could not tell 16 s from noise (`docs/testing.md` *How a run is measured* by `## Rule changes`) |
| The orchestrator keeps the machine alone by hand for a measuring run | The orchestrator cannot see another session's run, and a run it starts beside one measures the machine | rejected |
| A measuring run names its counts by `OWLERY_TEST_AT_ONCE` (H4) | An agent that sets it runs at counts the tree does not hold | chosen: the record names the counts each run took (H1 `atOnce`), so a run at other counts is never read as the tree's, and with no variable every run takes the tree's counts |
| Measure each candidate count at a commit that edits `layers.mjs`, in a clone | A clone holds no installed dependency (contract rule 22), and an edit in the worktree risks staying in the next commit | rejected |
| The times record in `test-times.mjs` (H1) | The reporter's record grows fields its layer table does not print | chosen: a file's start and end are its time, which is the reporter's subject, and its record already goes to `OWLERY_TEST_TIMES` |
| The times record in #1026's `case-times.mjs` | A case's limit and a file's place in the run are read by different parties, and #1026's record holds no file's span | rejected |
| The account in `test-times.mjs` itself | The reporter would hold two subjects, a file's time against its budget and a run's account across files | rejected: `agents/framer.md` *A new subject lives in a module of its own*; the account stands in `wall-time.mjs` (*Scope* item 2) |
| Deal the hosted shards by each file's time in the newest earlier run's records (*Scope* item 7, H8) | The newest run's times age: a file that grew since lands in a shard as its old time | chosen: G2's probe gives 938 s in each of three shards against vitest's 1,291 s at most. A time only weighs the deal, every file of the tree still runs once, and the next run's records replace it, so an aged time fails no run, the objection `docs/testing.md` *`check` on GitHub* holds against a stored file of durations |
| Raise the shard count and keep vitest's slices | Four slices by SHA-1 still hold up to 1,103 s (G2), and each push takes one more macOS job | rejected |
| Deal the shards by file size | Size and hosted time correlate at 0.50, and the largest of three dealt shards holds 1,172 s (G2) | rejected |
| A file of durations committed to the repository | It ages, and the run that reads it fails on itself (`docs/testing.md` *`check` on GitHub*, AgenticSeal#1486) | rejected |
| Cache vitest's own results across hosted runs, for its order | A pull request's cache is scoped to that pull request, so its first run of `check` reads none | rejected, and the order is Q2's |
| #1030's item 2, stored worlds at each stage for every chain file | After #1020 the chain's files stand in `daemon`, its second work item moves the cases sorted `after a split` to calls, and `docs/testing.md` *One world per file* already starts a chain's case from its stage's world (G9). A sweep of every file reads cases whose weight in the wall time is their time over 8 | rejected as a sweep: the files whose time weighs, those past their budget and #630's and #650's, take it in *Scope* item 8 |
| #1030's item 3 over the files #1030 names, and every file past its budget, at #1026's case times (*Scope* item 8) | A case's setup moved out of it can move a fact out with it | chosen: #1026's H1 gives each case's and hook's time, so the read stands on figures, and A10 holds each moved case to every value it asserted |
| #1030's item 4, the files ordered longest first | Its gain is the tail of a group, 8 to 13 s in each hosted shard and 40 s in the hosted `app` job, which does not hold `check` (G2) | left to Q2: H5's runs name each group's gap on the owner's Mac, and Q2's default is not built |
| Change the import | 30.9 s across 8 workers is about 4 s of the wall (G3) | rejected |
| Keep every file in the first broad gate, and every file in `check` at each push | A gate in a work item whose readers are few runs every file | chosen: the premise holds, checked in G7. The readers of the whole change were every file, or more than nine tenths of the file time, in 12 of 17 work items, and the listing missed readers before #854 and #977 |
| The first gate runs the listing's files, as later gates do | A reader the listing misses fails first on `check`, after the inspection, and sends the work item back through a round, the gate and the inspector | rejected |
| The whole run on `check` alone, the local gate running the listing | The same miss, on a hosted run that takes longer than the local one (G2) and runs only once the pull request opens | rejected |
| The gate waits for a calm machine before it runs | The owner set on 2026-12-07 that the gate records the load and waits for nothing (#1011's comment of 2026-12-07T11:42) | rejected; the gate's reading of the load stays (G8) |
| The dead, useless and duplicated cases in this work item (*Scope* item 9) | Its rounds read a sixth phase | chosen: #1011's frame at `b715cdac` gave them to work item (6), #1020's frame names them as this work's, and #1011 closes with this pull request |
| The dead cases in a work item of their own | #1011 stays open after this pull request, and a second pair of measured runs is owed after it | rejected |
| How the reporter stamps a file's start, from `onTestModuleQueued`, `onTestModuleStart` or the diagnostic's setup durations | | left to the build: phase 2 and the orchestrator read the start through H1, and phase 1's record, `trail/phases/phase-1.md` under `## What this phase found`, names the event read and what it leaves out |
| How the launcher hands the reporter its slot wait | | left to the build: the launcher and the reporter are built in one phase and read nothing else of each other, and H1 states what the record holds, so no other program or later phase breaks on either way |
| The text of the account's lines and of its step summary (H2) | | left to the build: H2 states what each line names, a person reads it, and no program parses it |
| The form in which `changes` hands each `unit` job its files, and the steps that find and download the newest run's records | | left to the build: `check.yml` is their only reader and is built in the same phase, and a rerun reads its run's own output, as A8 holds |
| How the deal weighs the first shard's typecheck | | left to the build: a weight changes only how even the shards are, which A9's reading measures, and no other program reads it |
| Where the cases of H3 and H4 stand, among `suite-turn.test.ts`, `layers.test.ts` and a file of their own | | left to the build: G11 gives the limits a file is held to, and no reader stands on the file a case stands in |
| The form of `filesAtOnce` and `appFilesAtOnce` beyond the values H6 states | | left to the build: H6 fixes each value a reader stands on, on 3 cores and on the owner's Mac |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | Every run of the suite says what set its wall time, and a run can measure alone at counts it names. *Scope* items 1 to 4; H1, H2, H3, H4. A1 to A5, A13. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/<file>` for each file `node apps/desktop/scripts/tests-reading.mjs <paths>` lists for the phase's paths, `test-times.test.ts`, `wall-time.test.ts`, `suite-turn.test.ts`, `layers.test.ts` and `launcher-list.test.ts` among them; the slowed run of each changed file of `process`, `daemon` or `pty`; `pnpm run typecheck`. On the real path, for A1 and A2: one launcher run of a `logic` file and a `process` file with `OWLERY_TEST_TIMES` set, whose output prints the account and whose record holds H1; for A4 and A5: a run with `OWLERY_TEST_ALONE=1` and one with `OWLERY_TEST_AT_ONCE=1,1` over the same two files, each named in the phase record. Then the orchestrator takes H5. | |
| 2 | H4, H5 | The suite runs as many files at once as runs on the owner's Mac showed fastest without nearing a limit, and keeps the runner's counts. *Scope* item 5; H6. A6. | In `apps/desktop`: the files `tests-reading.mjs` lists for the phase's paths, `layers.test.ts` and `suite-turn.test.ts` among them; `pnpm run typecheck`. The phase record shows H6's rule read against each run of H5, with the figures. The run on the real path, for A6, is H9's, the orchestrator's. | |
| 3 | H1 | `check` deals its shards' files by the times of its last run, so no shard holds the heaviest files by chance, and keeps each job's times. *Scope* items 6 and 7; H7, H8. A7 to A9. | In `apps/desktop`: the files `tests-reading.mjs` lists for the phase's paths, `shards.test.ts` and `check-workflow.test.ts` among them; `pnpm run typecheck`. On the real path, for A7 to A9: two runs of `check` on a draft pull request of the branch into the release branch, the first keeping H7's records and the second dealing from them, each shard's record read for each file once, and the shard count set from the deal's sums. These runs need GitHub's runner, which the build's machine lacks, so the orchestrator takes them, as `docs/testing.md` *`check` on GitHub* gives a draft. | |
| 4 | H5 | The slowest files' cases are read at their measured times, and what is setup leaves each case. *Scope* item 8; H11. A10. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/<file>` for each changed file and each file `tests-reading.mjs` lists, each file of the class alone before and after for H11; `OWLERY_BACKGROUND=1 pnpm run test:app` where a built-app file changed; the slowed run of each changed file of `process`, `daemon`, `pty` or `app`; `pnpm run typecheck`. On the real path, for A10: each file of the class run alone at the phase's last commit, under its layer's guard. | |
| 5 | nothing | The suite keeps no dead, useless or duplicated case. *Scope* item 9; H12. A11. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/<file>` for each changed file and each file `tests-reading.mjs` lists; `OWLERY_BACKGROUND=1 pnpm run test:app` where a built-app file changed; `pnpm run typecheck`; `node scripts/documents-check.mjs` at the top, for each `check:` line. On the real path, for #1011's *Done when* item on these cases: the commands of H12 run at the phase's last commit, each printing no case the record does not name. Then the orchestrator takes H9. | |
| 6 | H5, H9 | The measured runs before and after, what set each one's wall time, and #630's and #650's files stand in the measurement record. *Scope* item 10; H10. A12. | The documents' leg, `node scripts/documents-check.mjs` at the top; H10 read against the records H5 and H9 name. On the real path, for #1030's and #1011's *Done when* items on the runs: H5's and H9's runs, the orchestrator's. | |

`## Rule changes` of `frame/design.md` is a promise a later act first applies. Before the merge, the round that reads those operations holds it, with the framer's run of the plugin's `rule_changes.py` over them in G12's placing (26 operations parsed, each applied in order after #1020's 38 to the document its `file:` names, at `58eb4eb0`). The settle after the release that carries this work writes them, and the settling session takes that act. `CLAUDE.md`'s sentence on the slots is outside the policy root and changes in phase 1.

## Overlap with the release

Read on 2026-12-08 with `git fetch origin`, `git log` of each branch and `gh pr list --state all`.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1020's first work item, `test/1020-the-daemon-layer-the-decision-splits-and-the-cases-left-after-0-5-0` at `3e95a046` | `apps/desktop/scripts/layers.mjs` (its layer `daemon` and the docstring of `filesAtOnce`), `apps/desktop/vitest.config.mts` (the project `daemon`), `apps/desktop/scripts/suite-turn.mjs` (its layers that take a slot), `apps/desktop/scripts/test-in-electron.mjs` (the world store of its H5, if its phase 5 builds it), `.github/workflows/check.yml` (comments and the `unit` step's name), `CLAUDE.md`'s sentence on the slots, `docs/testing.md` *The layers*, *The budget*, *The runs of a work item* and *`check` on GitHub*, and the test files whose cases it moves or removes (its H3) | #1020 | The owner's order of 2026-12-08 puts it first. This work's runs measure the layers and the files #1020 leaves, and each `from` of `## Rule changes` quotes the text as #1020's operations leave it (G12). |
| #1020's second work item, the split of decisions from effects, not framed | the test files whose cases it moves to calls, which *Scope* items 8 and 9 read | #1020's second work item | The owner's order puts it first, and the cases *Scope* item 8 reads should be the ones left after it. |
| #1026, `test/1026-the-case-limit-and-wait-bound-are-numbers-that-looked-right` at `e31be63e` | `apps/desktop/vitest.config.mts` (its limits and its reporter `case-times.mjs`), `.github/workflows/check.yml` (its H2 artifacts, beside which H7 keeps this work's), `docs/testing.md` *How a run is measured* and *`check` on GitHub*, each by an `add` whose text this work's operations do not quote; it reads the counts H6 sets, and this work reads its H1 records and its near-limit lines | #1026 | The owner's order puts it first. H5 needs its records to read each case's time (*Scope* item 8) and its near-limit lines (H6), and its limits stand on the counts this work keeps on 3 cores (G6). Its `frame/questions.md` Q1 gives this work the count of built-app files on the runner, which `frame/questions.md` Q1 here holds. |

#1029 merged into the release branch at `fdd48cd3` as #1042, before this branch was cut, and meets none of this work.

## Operational impact

- Two variables a run that measures sets, `OWLERY_TEST_ALONE` and `OWLERY_TEST_AT_ONCE` (H3, H4). A run that sets neither runs as before, but for the counts H6 chose.
- The `changes` job of `check.yml` reads the artifacts of an earlier run, so the workflow's token needs `actions: read` there.
- No dependency and no migration.
- The pull request closes #1030 and #1011, and #630 and #650 where H10's section shows their *Done when* items met.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
