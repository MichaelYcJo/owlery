# Implementation Plan: the cases that bound a clock reading assert the machine's speed (#1166)

## Technical context

The tree as read at `7c545e1c`.

- The members' test files under `apps/desktop/test`, which `frame/design.md` *Scope* item 1 names row by row, and the class they make (G2).
- `apps/desktop/test/recorded-times.ts`, whose `recordReading` each `bound` member keeps calling, and the reporter `apps/desktop/scripts/case-times.mjs`, which writes the calls into a run's record (G7).
- The helpers that hold a stand-in's sleep: `apps/desktop/test/chain-run.ts`, `apps/desktop/test/creation-issues-cases.ts` and `apps/desktop/test/repositories.ts` (G5).
- The product's modules that export the intervals the bounds read, under `apps/desktop/src/daemon` (G5). The work reads them and changes none.
- `apps/desktop/scripts/limits.mjs` and `apps/desktop/scripts/derive-limits.mjs`, which the work runs and does not change (G2, G4).
- `apps/desktop/package.json` and `.github/workflows/owlery-inspection.yml`, which the version move changes (G9).

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A `bound` stands at the least interval the member's other side waits, read from the product's constant or from the one name the case gives a stand-in's sleep (*Scope* item 2) | A machine slower than that whole interval fails the case, and on such a machine the two sides cannot be told apart by time at all | chosen: a slower machine only lengthens the other side, so right code crosses the bound nowhere short of it. The number is no measurement, so it does not age with the runs, and the room of G4 only tests it |
| A bound computed from the records, as the largest hosted reading times the room | The number stands on five to seven hosted readings and on a room one hook's run set (G4), and ages at the next change of the runner or of the suite's load | rejected: it is a number between the two sides again, written with more digits |
| Raise each bound past the hosted readings | A longer bound answers the symptom and stands on nothing | rejected: what produces the symptom is the form of the assertion (G1 (a)) |
| Leave each member whose bound passes the test of G4 as it stands, and change M24, M26 and M33 alone | Each other member that holds a number written between its sides keeps it, and the rule of `## Rule changes` would describe three cases | rejected as the frame's default, and offered to the owner as `frame/questions.md` Q1 |
| A `state` or an `order` the case already asserts loses its upper bound, its reading and its call (*Scope* item 3) | A state that does not turn red where the code does the other side leaves the fact unheld once the time is gone | chosen: the time then adds only a reading of the machine. The row below answers its failure scenario |
| A time goes only once a run has shown the member's state red where the code does the other side: the build changes the code under test in its worktree so that it waits the other side's interval, runs the member's case, reads the failing line for the state the row names, and puts the code back before it commits | A run for each such member costs up to the other side's interval, 30 s to 60 s where it is a stand-in's sleep | chosen: the frame read each state from the case and ran none, and contract rule 15 holds a case to a run that shows it red. Where the case stays green, or fails on another line, the member keeps its time as a `bound` of *Scope* item 2 and its row of H1 says so |
| Keep both the state and the time | Each such member still fails a slow run of right code | rejected: the state holds the fact, so the time holds the machine alone |
| M26 asserts how the count of git's starts grows with the round records (*Scope* item 4) | A read that grows slower with no further process passes it | chosen: the reading is the time of about twenty processes started one after the other (G1 (c)), and the count is the part of it the product decides |
| M26 keeps a longer bound, such as 10 s | The same assertion on a larger number | rejected: 959 ms times the room is 8219 ms (G4), and the number has no other side to stand on |
| M26's time goes and nothing takes its place | A read that starts a process more for each record of a long review is seen nowhere | rejected: the count holds it at no cost of time |
| Change the product's read of a head so that it starts fewer git processes | A change of `apps/desktop/src/daemon` under a work item of the suite, with its own cases and its built-app run, and the case would still read the machine | rejected: no result a person sees waits on the read's time, since the daemon runs one read at a time and starts the next an interval after the last (`apps/desktop/src/daemon/daemon-reads.ts`, read) |
| M24 asserts that the relay's command names its wait, with the lower bound | A relay that names the wait and takes longer for another reason passes | chosen: nothing but the relay's own wait ends the command, so its end is the state, and the command's text is where the wait is decided |
| Each `bound` member keeps its call of `recordReading`, and the reporter keeps the field | One call for each kept member stays in the suite | chosen: the premise is that a later run's record is the only place a kept bound's room shows, checked in G3, where the calls gave every column of *Scope* item 1; and `slowed-page.test.ts` records through the same call |
| Remove `recordReading` from every member, and the field from the reporter | The next change of the runner leaves no reading to test a kept bound against, and #1160's readings go with it | rejected: the row above |
| Replace every member's time by a state | The `bound` members of *Scope* item 1 have no state that shows their other side: it differs from the right side only by when the call returns | rejected: for those the interval is the fact |
| The members are dealt to phases by file | A phase holds members of every outcome | chosen: each file is edited and run, plain and slowed, by one phase |
| The members are dealt to phases by outcome | Seven files are edited by two phases, and each is run twice more | rejected: the row above |
| One pull request for the four phases | The first phases wait for the last before they merge | chosen as the default of `frame/questions.md` Q2: no phase stands on another, the whole changes test files alone, and #1156 waits for every member whichever way it is cut |
| No whole run is taken to measure before the build | A member's reading that moved since 2026-12-09 is first seen at the broad gate | chosen: G3 holds each member seven times on the Mac and five to seven times on the runner, and no bound is computed from the readings |
| Three further whole runs on the Mac and three attempts of `check`, as #1142 took | About five minutes of the owner's Mac for each run and four macOS jobs for each attempt, of the five GitHub runs at once | rejected: the runs would test bounds that stand on intervals |
| The hosted half is one run of `check` on a draft pull request at the last phase's commit | A member that fails one run in many is not seen in one | chosen: each later push to the pull request runs `check` again and keeps its record, and the daemon's part of *What the daemon could do beyond the issue* reads those |
| The version moves in the last phase, in the commit that adds `changelog.md` | The earlier phases' commits stand at the earlier version | chosen: `apps/desktop/package.json` is an input of the built-app run (G9), so the move comes once, at the end, with that run |
| The name a case gives a stand-in's sleep or a wait it hands the product, and where the name stands | None | left to the build: no other person, program or later phase reads the name, only the bound and the command that share it |
| The wait M11 hands `ensureDaemon` | A wait under the test of G4 fails a slow run | left to the build: the reader is the proofer, who holds the number to the test of G4, and reads it in the phase record of the phase that takes the member, `trail/phases/phase-1.md` under `## What this phase found` |
| The count one further round record adds to git's starts (M26), and how the stand-in notes a start | A count read wrong passes a read that grew | left to the build: the reader is the proofer, who reads the count and the red run of A5 in `trail/phases/phase-2.md` under `## What this phase found` |
| Which change of the code under test shows each `state` and `order` member red, and a member for which no change does | A member whose state was not shown keeps no hold on its fact | left to the build: the reader is the proofer, and the inspector for A4, who read each member's `Grounds` cell of H1 in the phase record of the phase that takes the member, `trail/phases/phase-N.md` under `## What this phase found` |
| A further place that states a member's bound or cites its reading, such as a comment or a case's title | A comment names a bound the case no longer holds | left to the build: the reader is the proofer, who reads each such place the phase changed in its phase record, `trail/phases/phase-N.md` under `## What this phase found`; G7's search is a sample |

## Phases

No phase stands on another, and the order is the order of the spawns. Each row's count of members is its size, and the files are those of `frame/design.md` *Scope* item 1.

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The cases on a session's processes, the hooks and the daemon's client bound a clock reading at an interval or assert a state: sixteen members in seven files, `built-app.test.ts`, `chain-run.test.ts`, `claude-adapter.test.ts`, `claude-role-launch.test.ts`, `daemon-client.test.ts`, `heavy-run-command.test.ts` and `hooks.test.ts`. *Scope* items 1 to 5 for M1, M3 to M12 and M21 to M25; H1, H2 | In `apps/desktop`: each file `node apps/desktop/scripts/tests-reading.mjs <paths>`, run from the top, prints for the phase's paths, as `node scripts/test-in-electron.mjs test/<file>`; each changed file once more as `OWLERY_TEST_SLOW=1 OWLERY_CASE_TIMES=<scratch file> node scripts/test-in-electron.mjs test/<file>`, its `readings` written beside each `bound` member's bound in the phase record (A1); `pnpm run typecheck` once. On the real path, for the issue's *Done when*: the run of each member's case in its file is the promise's own path, with the run that showed each `state` and `order` member red (A2), A6's red run, and `node apps/desktop/scripts/limits.mjs` from the top at the phase's last commit, its `clock` lines of the phase's files in the phase record (A3) | |
| 2 | nothing | The cases on the gate, on `gh`, on a repository's file and on the inspection's read do the same: nine members in five files, `gate.test.ts`, `issues.test.ts`, `pull-request.test.ts`, `repository-file.test.ts` and `inspection-state.test.ts`. *Scope* items 1 to 5 for M17 to M20 and M26 to M30; H1, H2 | As phase 1, over the phase's paths, with A5's red run | |
| 3 | nothing | The cases on git's commands in a worktree do the same: eleven members in four files, `worktree-bases.test.ts`, `worktree-repository.test.ts`, `worktree-snapshot.test.ts` and `worktree-stands.test.ts`. *Scope* items 1 to 5 for M32 to M42; H1, H2 | As phase 1, over the phase's paths | |
| 4 | nothing | The cases that start a daemon do the same, and the app's version moves to the release's: six members in six files, `chain-gate.test.ts`, `daemon-creation-issues.test.ts`, `daemon-open-pull-request.test.ts`, `daemon-repositories-panes.test.ts`, `daemon-word.test.ts` and `turn-bounds-path.test.ts`, with the helper that holds the hanging `gh`'s sleep, and the changelog fragment that carries the version move. *Scope* items 1 to 5 for M2, M13 to M16 and M31, and item 7; H1, H2, H3 | As phase 1, over the phase's paths, `apps/desktop/test/records-place-workflow.test.ts` among the files (A7); and, since the phase changes `apps/desktop/package.json`, the built-app files in one batch at its end as `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop` | |

**The runs no agent takes.** The whole suite runs at the orchestrator's first broad gate, which keeps its record under `owlery-run-times` of the clone's shared git folder, and the orchestrator reads each `bound` member's reading there against its bound by H2 (A1). The hosted half needs GitHub's macOS runner, which the build's machine lacks: the orchestrator opens the branch at phase 4's last commit as a draft pull request into the release branch, as `docs/testing.md` *`check` on GitHub* has a head read on the runner before the inspection, and reads the `case-times-*` artifacts of that run's three `unit` shards with `gh run download <run> -p 'case-times-*'`, counting a job by its own start and end. One run is taken. Its four macOS jobs stand within the five GitHub runs at once and wait where another pull request's run holds them. A job no runner took is rerun as `rerun-unstarted.yml` reruns it. A job that fails a case of no member is read against that case's issue and rerun once, and the reruns stop at two for a job. A member that fails there is a finding for a fix pass, with its reading from the record. `frame/questions.md` Q3 holds who takes this run.

The rule `frame/design.md` `## Rule changes` adds is first written into `docs/testing.md` and `docs/testing.ko.md` by the settle after the release that carries this work. Before the merge, the review round that reads `## Rule changes` holds it; the later act is that settle, and the session that settles the release takes it.

## Overlap with the release

Read on 2026-12-10 with `gh issue list --milestone "release: 0.6.1" --state all`, `gh pr list --state all` and `git ls-remote origin`.

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1156, whose branch held its `routing.md` and no frame at `65369476` on 2026-12-10 | Every test file it compares case against case, the members' files among them. It reads from this work: each member's case as this work leaves it; the rows of H1, which say for a member whose time went which assertion is now its only hold on its fact, so the sweep does not take that assertion for a duplicate of a sibling's or the case for a dead one; and the rule of `## Rule changes`, so it does not merge two cases back onto one time | #1166 | #1156's issue has its build start once every open item of the release that changes a test file has merged. This work's diff is the smaller and changes no case's subject, and a sweep run first would compare cases this work then rewrites |

## Operational impact

This pull request carries the release's version move. Phase 4, the phase whose commit adds `changelog.md`, writes it: the `version` of `apps/desktop/package.json`, and in `.github/workflows/owlery-inspection.yml` the step's name, the `--branch v<version>` clone and its `--branch release/v<version>` fallback, as H3 of `frame/design.md` states. The phase reads the number from the name of the release branch this work merges into, with `git ls-remote origin 'refs/heads/release/*'` and the `Branch` row's cut in `routing.md`; on 2026-12-10 that branch was `release/v0.6.1`.

The work changes test files and their helpers, and no file under `apps/desktop/src`. No migration, environment variable or dependency changes. A run's record of times holds no reading for a member whose time went, and no reader of the repository reads those entries (`frame/design.md` G7).

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
