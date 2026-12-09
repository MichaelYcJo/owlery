# Implementation Plan: #1142, the suite's limits and bounds set from measured runs

## Technical context

The tree as read at `e5322c0b`, and for the owner's narrowing at `935d018a`.

The work builds on:
- `apps/desktop/scripts/state-bound.mjs` and `apps/desktop/vitest.config.mts`, whose bound and limits stand as written (`frame/design.md` G12).
- `apps/desktop/scripts/case-times.mjs` and `apps/desktop/test/recorded-times.ts`, #1141's record and the means a case records a reading by (H1).
- `apps/desktop/scripts/test-times.mjs`, #1030's record of each file's time, which the list of what ran slower reads beside H1.
- `apps/desktop/scripts/limits.mjs` with `apps/desktop/test/limits.test.ts`, #1141's lister (H3, G2).
- `apps/desktop/scripts/derive-limits.mjs`, phase 1's command (H7).
- `apps/desktop/scripts/shards.mjs`, whose reading of earlier runs' artifacts the hosted list follows (G13).
- `scripts/gate.mjs` and `scripts/gate-course.mjs`, the broad gate, which keeps no record of its runs' times (G13).
- `.github/workflows/check.yml` with `apps/desktop/test/check-workflow.test.ts`, which gains the job `slowdowns`.
- `docs/testing.md` and `docs/testing.ko.md`, which `frame/design.md` `## Rule changes` amends.

The structural assumptions each stand in a row of `frame/design.md` *Grounding*: that the record holds each case's body time and #1030's each file's time (G3, H1); that a run's times after a failure of its file read the failure (G4); that earlier hosted runs' artifacts are read with `gh` from a job that holds `actions: read`, and that no run of the gate leaves its times for the next (G13); and that the lister runs from the repository's top only where the dependencies are installed (G2).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| Keep each limit, bound and timeout as written, on the grounds that the measured runs show each above the longest time measured under it | A run slower than any measured passes a limit and fails a case that did not hang | chosen: the owner's narrowing of 2026-12-09 (`frame/design.md` G12). The longest case under the 60 s limit took 30.7 s and the longest wait under the 30 s bound 17.5 s in G3's records, and the hosted failures of that day were a hang and a speed ratio, not a limit. The list of *Scope* item 5 names a member drifting toward its limit before it passes it |
| Derive each limit from measured runs as the longest time times the room, as the frame before the narrowing planned | Every limit rises: `STATE_MS` to 82 s, the `app` layer's case limit to 227 s, so each hang costs minutes (G12) | rejected: the owner's narrowing; a hang costs more and no failure of the records was a limit's |
| Raise the limits of the cases that failed hosted runs | What produces the failures stays, and a hang costs more | rejected: a longer limit answers a symptom (`CLAUDE.md` *Framing and research*); G4's failures were hangs, which #879 holds |
| Rerun a failed hosted job, or retry a failed case | What produces the failure stays, and a hang is rerun as often as a slow run | rejected: a rerun answers a symptom |
| Each run names each file and case that ran slower than its usual time by more than its machine's share, and fails nothing | A slowdown inside the share passes unnamed, and a named one stays a line until someone files it | chosen: the owner's second words ask for it, and *The budget* of `docs/testing.md` already reports a time and blocks nothing, since a time is not the same twice |
| The list fails the run or the job | A loaded machine fails work that changed nothing, as the limits did | rejected: the issue's symptom again, on another number |
| The share is each machine's room less one, read by `derive-limits.mjs` over that machine's H4 records | A member slower than usual by less than the widest spread measured passes unnamed | chosen: a member past it ran slower than any member did in runs that passed, so the list names a change and not the machine's noise; over G3's records the share is 49 % on the Mac and 370 % on the hosted runner, where a case that passed took 4.70 times its median (G5) |
| One share for both machines | The Mac's 49 % names members on the hosted runner in every run, and the hosted 370 % hides on the Mac a slowdown seven times its spread | rejected: the two machines' spreads differ by a factor of seven (G5) |
| A fixed share, such as 50 % | A number that looked right, which the hosted runner's spread passes in runs that passed | rejected: the issue's defect again |
| A member's usual time is the median of its times over the earlier records of its machine in which its file failed nothing, compared only where three records or more hold it and it is a second or more | A member new to the suite, or under a second, is never compared | chosen: the median is not pulled by one hang's time as a mean is (G4), a run after a failure reads the failure, and the room is read over the same members |
| The usual time stored in a file of the repository beside the tree | It ages, and each change of a case's time asks for an edit of the file | rejected: `docs/testing.md` *`check` on GitHub* keeps no stored duration (G13), and the earlier runs' records give the same median from runs |
| On the hosted runner, one job `slowdowns` on `ubuntu-latest` after `unit` and `app`, holding `actions: read`, reads this run's and the newest earlier runs' artifacts as `shards.mjs` reads them | One job more in each run of `check` for a code change | chosen: one summary for the run, and the `unit` and `app` jobs keep their permissions (G13) |
| A step in each `unit` shard and in `app` | Four summaries of one run, each job given `actions: read`, and a shard's files differ from run to run by the deal | rejected: the row above |
| On the owner's Mac, the broad gate keeps its newest eight runs' records in the clone's shared git folder and reads them (H9) | The records of all the clone's worktrees mix, and a gate that runs a few files gives few times | chosen: the machine's usual time is the machine's, whatever work item ran; the folder stands outside every working tree and is no file of the repository |
| The daemon's store of records, as #1040 asks | The gate has no earlier record until the daemon is built | rejected for this work: #1040 stands in milestone 10; it reads H9 when it is built |
| A workflow that files an issue for each member named | It needs a token that writes issues and a policy of what is filed and when it is closed | rejected: the daemon files them (#1040), and an agent posts nothing |
| The near-limit line of the frame before the narrowing | No derived figure stands to come near | rejected: the list names a member's drift against its own usual time |
| `derive-limits.mjs` stays whole | Its lines of a derived limit have no reader that sets a limit | chosen: phase 2 reads each machine's room from it for the share and the longest times for A6, #1166 reads its room for the speed class's bounds, and its lines of a derived limit are G12's grounds; a later work that sets a limit from runs reads them again |
| Remove from `derive-limits.mjs` the lines of a derived limit | G12's grounds can no longer be read again from H4's records | rejected: the row above |
| The room is the largest ratio of one member's longest time to its median on one machine, over members of a median of a second or more, with each file left out of a run where it failed | One member's spread widens the share | chosen: on G3's records it gives 4.70 on the hosted runner and 1.49 on the Mac (G5) |
| The room as the largest ratio of the longest to the shortest time | A run's times after a failure enter it, and the share grows by 14.87 on the hosted records (G5) | rejected: G4 shows those times read the failure |
| A failure of a measured run is read as a hang or a slow run, at the time the member ran to in that run, by whether it passed within that time over the room in each other run of its machine that did not fail it, and in one at least | A hang that passed slowly in another run reads as a slow run | chosen: G4's four failures of `pane-links.test.ts` each read as a hang against the fourteen runs that passed them (`derive-limits.mjs` at `2cdf573b`); a run that failed the member too counts toward neither reading |
| The measured runs are three whole runs on the Mac under its ordinary load and at least eight hosted attempts at phase 1's last commit (H4) | A spread the runs did not meet passes the share | chosen: the hosted runner's spread is the wider, so it takes more runs; the runs give the share, A6's longest times and #1166's readings |
| Measure the spread alone on the Mac | A share set on a calm machine names members in every gate under other sessions' work | rejected: the spread a case meets is the loaded machine's |
| The lister lists the app's options by a kind of its own, `option`, resolved by the checker to a declaration under `apps/desktop/src` (H3) | Each change of the lister runs every test file at the gate (G8) | chosen: a spelling search misses an option handed through a variable or a spread (G2), and review reads each place the lister prints |
| A kind for every property whose name ends in `Ms` | It lists the fields of the suite's own records, such as `budgetMs` and `longestMs` | rejected: #1141's frame weighed it so |
| Each case of the speed class records its readings in phase 1, before the measured runs, and #1166 sets its bound from H4's readings | Its file grows by a call for each reading | chosen: a bound between readings needs both machines' readings, which only a run after the call records |
| Raise the bound of `pane-links.test.ts`'s waits | Each hang of the two cases costs longer and names nothing new | rejected: the cases hung (G4), and #879 holds them |
| Set the count of built-app files at once from the runner in this work | The times the list compares move with the count | rejected: #1030 set it from the machine's cores (G1) |
| The form of each line `derive-limits.mjs` prints | None: H7 states what it prints | left to the build: the reader is phase 2, which reads the lines as phase 1 writes them in `trail/phases/phase-1.md` under `## What this phase found`, and the proofer |
| Whether `slowdowns.mjs` shares `shards.mjs`'s reading of earlier runs or reads them itself, and the units inside it | None: H8 and A15 state what the job writes | left to the build: no other person, program or later phase reads the path, only H8 |
| Where each machine's share names its runs in `slowdowns.mjs` | None: the share names its runs as the rule states | left to the build: no other person, program or later phase reads where in the module it stands |
| Which cases of the speed class G2's search missed, and which it counted and are none | A member the search missed records no reading in H4's runs | left to the build: the reader is the proofer, who reads the cases phase 1 names in `trail/phases/phase-1.md` under `## What this phase found` as given a reading against each `clock` line `limits.mjs` prints at phase 1's last commit |

## Phases

The measured runs (H4) and the build waited for #1045's squash merge, which the build took by merging the base before phase 1 (`frame/design.md` G10). Phase 3 of the frame as committed at `4c7fadf9`, the cases that assert the machine's speed, is #1166 since the cut of 2026-12-09 (`frame/questions.md` Q1), and it reads phase 1's readings in H4's records. Phase 2 is the list of what ran slower than usual since the owner's narrowing of 2026-12-09 (`frame/design.md` G12), and sets no limit.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | One command derives the limits from the records of runs, each case that asserts the machine's speed records what it read, and the lister also lists the options a case hands the app, the daemon among it. *Scope* items 1, 2 and 3; H3, H7 | In `apps/desktop`: each file `node apps/desktop/scripts/tests-reading.mjs <paths>`, run from the top, prints for the phase's paths, as `node scripts/test-in-electron.mjs test/<file>`, among them `derive-limits.test.ts`, `limits.test.ts` and each changed file of the speed class; a built-app file among them with `OWLERY_BACKGROUND=1`; each changed file of `process`, `pty` or `app` once with `OWLERY_TEST_SLOW=1`; one case alone as `node scripts/test-in-electron.mjs test/<file> --testNamePattern=<its title>`; `pnpm run typecheck`. On the real path: `node apps/desktop/scripts/derive-limits.mjs` from the top over G3's records, its output in the phase record (A12); `node apps/desktop/scripts/limits.mjs` from the top, its `option` lines in the phase record (A13); `OWLERY_CASE_TIMES=<scratch file> node scripts/test-in-electron.mjs test/<file>` over one file of the speed class of each layer it changes, its `readings` read (A14). Then the orchestrator takes H4, whose hosted half needs GitHub's runner, which the build's machine lacks | `3e52fe10` |
| 2 | H1, H4, H7 | Each run names each test file and each case that ran slower than its usual time by more than its machine's share, on the hosted runner in the job `slowdowns`'s summary and on the owner's Mac after the broad gate, and fails nothing; the suite's limits stay, with the longest times the measured runs took written beside them. *Scope* items 4, 5 and 8; H8, H9 | In `apps/desktop`: each file `node apps/desktop/scripts/tests-reading.mjs <paths>`, run from the top, prints for the phase's paths, as `node scripts/test-in-electron.mjs test/<file>`, among them `slowdowns.test.ts`, `check-workflow.test.ts` and the gate's test files the listing names for `scripts/gate.mjs`; one case alone as `node scripts/test-in-electron.mjs test/<file> --testNamePattern=<its title>`; `pnpm run typecheck`. On the real path: `node apps/desktop/scripts/derive-limits.mjs` from the top over each machine's H4 records apart, its `ROOM` setting that machine's share and its longest times written beside each limit in the phase record (A6); `node apps/desktop/scripts/slowdowns.mjs` from the top over H4's records, each record in turn as the current run against the others of its machine, its lists in the phase record, and once with G4's failing hosted record of `pane-links.test.ts` as the current run (A16). A15 needs GitHub's runner, which the build's machine lacks, so the orchestrator reads the job `slowdowns`'s summary on the pull request's `check`. A17 and A8 need the broad gate, which no agent runs (contract rule 2), so the orchestrator runs `node scripts/gate.mjs` and reads its list, the records it kept and the records of the pull request's `check` | `41947500` |

The rules `frame/design.md` `## Rule changes` adds are first written into `docs/testing.md` and `docs/testing.ko.md` by the settle after the release that carries this work. Before the merge, the review round that reads `## Rule changes` holds them; the later act is that settle, and the session that settles the release takes it.

## Overlap with the release

Read on 2026-12-09 with `git fetch --all --prune`, `gh pr list --state all`, the open issues of the release's milestone, and #1045's branch at `39f2bf28`.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1045, branch `test/1045-the-slowest-cases-carry-their-setup-and-dead-and-duplicated-cases-stand` at `39f2bf28`, in review with no pull request | The test files of its class, whose case time it moves into `beforeAll` hooks, and whose limits it leaves as written (its A5); this work's measured runs read the times it moved | #1045 | A time read before #1045's moves would be read against times it changes (`frame/design.md` G10). The build merged the base holding #1045's squash merge before phase 1 (`trail/phases/phase-1.md`) |
| #1166, phase 3 of this frame as committed at `4c7fadf9`, cut on 2026-12-09 and filed in the release with no branch | The cases of the speed class, which this work's phase 1 gives a recorded reading, and the paragraph of `docs/testing.md` *Waits* on a speed, which stands after this work's paragraphs | this work | #1166 sets each bound from the readings H4's runs record at this work's phase 1, and its paragraph of the policy follows this work's in the settle's merge order |
| #1156, an issue with no branch: #1045's sweep of dead and duplicated cases | Every test file it reads, among them the cases this work's phase 1 gave a reading | this work | #1045's frame has the sweep start once every open item of the release that changes a test file has merged; a case it removes leaves the earlier records' usual times with no member to compare |

#1160 merged as #1161 and #1141 as #1147 before this frame, and this branch holds both; this work takes `slowed-page.test.ts` no further (`frame/design.md` *Scope*, Out). The release's other open issues are merged into the release branch and close with it.

## Operational impact

- No new variable or dependency: the gate names `OWLERY_TEST_TIMES` and `OWLERY_CASE_TIMES` for its own runs, which #1030 and #1141 read, and the lister's new kind reads code with `typescript`, which `apps/desktop/package.json` already holds.
- The broad gate writes each run's records to the folder `owlery-run-times` of the clone's shared git folder and keeps the newest eight runs' there (H9).
- `check.yml` gains the job `slowdowns`, on `ubuntu-latest`, with `actions: read`, for each run of a code change.
- Every gate and every hosted run prints or writes the list of what ran slower than usual (H8); no list changes an exit.
- No limit, bound or timeout of the suite changes.
- This pull request does not carry the release's version move.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-09 | What did the reading of the frame against #1142 propose? 0 proposals; 0 agree, 0 agree with a change, 0 reject. `frame/questions.md` Q1 stands at its default, **Cut**: phases 1 and 2 build here and close #1142, whose body is narrowed so; phase 3, the speed class, is filed as #1166 in release 0.6.0. Q2 stands at its default: the orchestrator takes H4's Mac runs and the hosted attempts on a draft pull request. The lines for #879 are posted, and the hosted start load is filed as #1165. The build waits for #1045 to merge | The frame at `4c7fadf9`, read against #1142's *Done when*: G1 names what produces the guessed limits in the repository, G2 counts the lister's class by outcome, G5 derives the room from recorded runs of both machines, and the owner's direction of 2026-12-08 to merge work with many phases in parts is Q1's default; #1166 is a cut of an issue the release holds | `CLAUDE.md` *Framing and research*, and the plugin's `skills/implement/orchestration.md` *Under agentic*, AgenticSeal 0.52.0 |
