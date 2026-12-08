# Implementation Plan: the process and built-app cases move to the lightest layer that shows them

## Technical context

The tree as read at `ea53547d`.

- The test files of the layers `process` and `app` under `apps/desktop/test`, as `frame/design.md` G6, G7 and G8 sort them, but those #1020 takes (`frame/design.md` *Scope*, Out), and the helpers their moved cases call: `apps/desktop/test/launch.ts`, `memory.ts`, `korean-pane.ts` and `slowed-page.ts`.
- The units the moved cases call: `apps/desktop/scripts/tests-reading.mjs#readersReached`, `apps/desktop/scripts/test-in-electron.mjs#launcherWords`, and `apps/desktop/src/daemon/keep-awake.ts#wantsAwake` and `#holdAwakeFor`. None of them changes.
- The files work item (1), #869, #619 and #67 changed, at HEAD `49557fb5`, a merge of the release branch that holds each (`frame/design.md` G1, G6 and G7).
- `scripts/suite-reads.mjs`, where a test file's read of a path of this repository is declared, and `apps/desktop/test/process-guard.ts` and `pty-guard.ts`, the guards of the light layers.
- `docs/testing.md` and `docs/architecture.md` *Overall layout*, as `frame/design.md` *Grounding* gives their clauses.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The `process` files are weighed by time first: a file is changed where a read of its bodies finds starts whose fact is a decision from values, and left where its cases call a unit over a repository or run a command as their own fact | Most of the layer's time stays where it is: `frame/design.md` G5 expects about 91 s of 693.7 s to go. | chosen: the cases that start nothing took 2.3 s outside one file (`frame/design.md` G3), and a case that calls a unit on a world's copy stands at the lightest layer that shows a decision over a repository. A move that keeps the git processes saves nothing. The read of the bodies of the files of `frame/design.md` G6's table is #1020's (the row on it below). |
| Every `process` case whose unit has a part that decides from values gets a second, `logic` case for that part | The suite grows, each fact stands twice, and no file's time falls, because the `process` case and its world stay. | rejected |
| `tests-reading.test.ts` starts its command once for the paths its cases share, and turns the two cases on a walked folder into calls of `readersReached` (`frame/design.md` *Scope* item 2) | A shared run prints the readers of several paths together, so a reader of one path could answer for another. | chosen: each start builds the whole import graph and took about 8 s, and the starts were about 63 s of the file's 100. Acceptance row 2 holds each case to its own path, and a case keeps a run of its own where a shared run cannot. |
| Keep a start of the command for each path | The file stays at about 100 s, past its layer's budget, for one arm shown many times. | rejected |
| Turn every case of `tests-reading.test.ts` into a call of `testsReading`, and start the command nowhere | The command's reading of its words, its printing and its exit code are then tested nowhere, and `docs/testing.md` names this file in a `check:` line for the command. | rejected |
| The launcher's words become calls of `launcherWords` in a new `logic` file, `apps/desktop/test/launcher-words.test.ts`, and `launcher-list.test.ts` keeps one start for each arm | Two test files read one script. | chosen: a file holds one layer, and the cases of `launcherWords` in `launcher-list.test.ts` would run at `process` for no reason their fact gives. `suite-environment.test.ts`, the other file of that script's exports, is of the layer `process` too. |
| The calls of `launcherWords` go into `launcher-list.test.ts` | They run at a heavier layer than they need, behind the file's starts. | rejected |
| Keep the built-app files as they stand, and take out only what opens no window (`frame/design.md` *Scope* item 4) | The layer's time does not fall: `frame/design.md` G5 expects none of it to go. | chosen: the premise that keeps them is that their cases' facts go through the window, main, the daemon and git together, which G8 sorts `running system`, and that a launch is not where their time stands (`frame/design.md` G4, both read). |
| Replace the built-app cases of a view by calls of the view's functions, and keep one case for each view | The pointer, the keyboard, the focus, the layout in each theme and the daemon's answers across a restart are then shown nowhere, and the views' decisions already stand as calls in the `view-*.test.ts` files of `logic`. | rejected |
| The cases with no window leave their built-app files although they took no time there | More files, and the `check:` line that names `keep-awake.test.ts` moves. | chosen: a case in a built-app file runs only after the build and only where that layer runs, so a broken unit of `launch.ts` or `keep-awake.ts` is shown last. Work item (1)'s rule gives the `app` layer what needs the window. |
| Leave the cases with no window where they are | `test:unit` runs none of them, and the layer holds cases its rule excludes. | rejected |
| For #1020: the two groups of `daemon-restart.test.ts` that start no window move to the `pty` files of their rules, `daemon-reads-records.test.ts` and `daemon-route-commit.test.ts` | Work item (3) sorts those two files, so this work adds to files another branch changes. | chosen: each group runs two daemons in the case's process and no window, and the first file is already named by the `check:` line of the rule its group pins. #1020 takes them after work item (3) merges (`frame/design.md` *Scope*, Out), and this work item moves neither. |
| A new `pty` file for the two groups | A third file for two cases, beside the files that hold their rules' other cases. | rejected |
| The waits on a limit the product ships with stay, and the orchestrator files them | About 56 s of the built-app layer stay. | chosen: each wait is its case's fact, and a shorter one needs a way into `apps/desktop/src` to set the limit, which the cut keeps out of this item. |
| A variable of the environment that shortens the limits in a test run | The app under test is not the app that ships, and it is a change to the source. | rejected |
| For #1020: a world for each stage in the chain command's `process` files | Two cases of `chain-command-stages.test.ts` open with a clean round or an inspection the shared world could hold, about 3 s of 92.6 s, and each further world is built once a file. | rejected |
| This work item builds phase 1, the files no other open branch changed when it was framed, after work item (1)'s merge; the files #869, #67, #619 and work items (2) and (3) change or add go to #1020, as `frame/design.md` *Scope*, Out lists them | Those files keep their cases where they stand until #1020 is built, in a later release. | chosen: the owner's decision of 2026-12-07 (*Judgments of the run*). `tests-reading.test.ts` and `launcher-list.test.ts`, where most of the time is, are in phase 1, and #1020 sorts each case another branch rewrote or added at the body that merged. |
| One phase after every branch merges | The two files that hold most of the saving wait for work they do not touch. | rejected |
| Phase 1 sorts the `process` files of `frame/design.md` G6's table by the method `frame/design.md` *Scope* item 1 names, one row each, and the read of their bodies goes to #1020 | A case of those files that starts a process for a fact that is a decision from values, as G7 found in two files, stays where it stands until #1020 reads it. | chosen: the owner's decision of 2026-12-08 (*Judgments of the run*). The read's reader is work item (4)'s frame, which #1020 holds (`frame/design.md` *Scope*, Out). |
| A fix pass of this work item reads the body of each case of those files | This work item's pull request waits on a read of every body of G6's table, whose saving no measurement gives before the read. | rejected |
| The layer of a moved case whose unit turns out to start a process or to load past its layer's budget, such as a call of `launcherWords`, which loads vitest's reader (`frame/design.md` G10) | | left to the build: the proofer and the inspector stand on what the build takes, and read it in `trail/phases/phase-N.md` under `## What this phase found`, the record H1 states. The case stands at the lightest layer whose guard lets it run, and starts no launcher and no app either way. |
| How many runs of its command `tests-reading.test.ts` makes, and which paths each holds | | left to the build: no other person, program or later phase breaks on either way. Acceptance rows 2 and 3 hold the cases, and H2 gives the time. |
| The sort of a case whose body overturns its row of `frame/design.md` G6, G7 or G8 | | left to the build: the proofer and the inspector stand on what the build takes, and read it in `trail/phases/phase-N.md` under `## What this phase found`, the record H1 states. |
| A helper or an import of a file that no case reads once the cases move | | left to the build: no other person, program or later phase breaks on either way. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The `process` and built-app test files whose cases move to a lighter layer, but those #1020 takes, at a base that holds work item (1)'s squash merge: `tests-reading.test.ts`, `launcher-list.test.ts` with the new `launcher-words.test.ts`, the built-app files, and the `process` files of `frame/design.md` G6's table, one row each by the method `frame/design.md` *Scope* item 1 names, each but those of `frame/design.md` *Scope*, Out. *Scope* items 1 to 6; H1 and H2 for those files. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/<file>` for each file the phase changed and each file `node apps/desktop/scripts/tests-reading.mjs <paths>` lists for the paths it changed, in the launcher's turn; `pnpm run typecheck`. Acceptance rows 1 to 9, each on the files themselves: row 6 by each changed file run alone, row 7 by `node scripts/file-sizes-notice.mjs --grew <base>` and `test/reach-guard.test.ts`, row 8 by `git diff --stat <base> -- apps/desktop/src`. | `1de7a16c`, `9bc6fbc0` and the commit that closes the record; `trail/phases/phase-1.md` |
What the row of phase 2 delivered, as this plan was committed at `be21e527`, moved to #1020 (*Judgments of the run*, the row of 2026-12-07; `frame/design.md` *Scope*, Out).

## Overlap with the release

Read on 2026-12-08 after `git fetch --all --prune`: `gh pr list --state all` gives #1018 (work item (1)), #1019 (#869), #1022 (#619) and #1023 (#67) as merged into the release branch, and HEAD `49557fb5` holds each (executed: `git log`). Each other branch was read by `git log -1` and `git diff --name-status <merge base> <branch>`, and has no pull request (executed).

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1011, work item (1), merged as #1018 (`eb6a6eae`) | `apps/desktop/test/tests-reading.test.ts` (the paths its cases expect), `gate-reruns.test.ts`, `repository-gate.test.ts`, `layers.test.ts`, `test-failures.test.ts`, `gate-slowed.test.ts` (deleted), `gate-course.test.ts` (added), `slowed-page.ts`, and `scripts/suite-reads.mjs`. This work applies the rule its design adds and writes its H3. | #1011, work item (1), merged | Phase 1 stands on it and sorts its files at the body that merged, which is the body its branch held at `c185aadf` (`frame/design.md` G1 and G6). |
| #619, merged as #1022 (`be12e31c`) | `apps/desktop/scripts/test-in-electron.mjs`, which this work reads and does not change, and `scripts/suite-reads.mjs`, where phase 1 declares what the files it adds read. | #619, merged | Its change to the launcher keeps `launcherWords` as it was (`frame/design.md` G7), and phase 1 writes its declarations over the lines #619 wrote. |

#869 (#1019) and #67 (#1023) change no file phase 1 changes. Of the `process` and built-app files they change or add, phase 1 sorts `screenshots.test.ts`, which #67 changed, at HEAD's body, and every other one is #1020's (executed: `git diff --name-only <commit>~1 <commit> -- 'apps/desktop/test/*.test.ts'` with each file's first line). Work item (2), on `test/1011-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them`, read at `b9eec021`, and work item (3), on `test/1011-the-daemon-pty-cases-move-to-the-lightest-layer-that-shows-them`, read at `42036351`, change no file phase 1 changes; what they add to or change in this work's layers is #1020's.

Work items (4) and (6) of #1011 have no branch on 2026-12-08 (executed: `git branch -r`), and each follows this work in the order work item (1)'s `plan.md` *Alternatives considered* gives.

## Operational impact

None. The work changes test files and the declarations of `scripts/suite-reads.mjs`, and adds no dependency, variable or migration.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-07 | Which phases release 0.5.0 takes: phase 1 is built in this work item; phase 2 moves out to #1020 | "그렇게넣어" (the owner, 2026-12-07, answering the recommendation to take work item (3)'s phases 1 and 2 and work item (5)'s phase 1 in release 0.5.0 and leave the rest to the next release) | *Phases*, the sentence below its table; #1020 |
| 2026-12-08 | What the reading of the frame against the issue at the spawn proposed: 1 proposal; 0 agree, 1 agree with a change, 0 reject | The frame at `be21e527`, read against #1011's body and its four comments; the proposal was that phase 1's text be read again against what work item (1)'s merge and #619's brought, since the frame read work item (1)'s branch at `c185aadf` | `skills/implement/orchestration.md` *The frame is read against the issue at the spawn* |
| 2026-12-08 | Where the read of each case's body of the `process` files phase 1 read and left goes, after review round 1's finding 1 found *Scope* item 1 promised it and the phase read those files by title and scan: to #1020, sent to the framer as a decision | The owner's answer of 2026-12-08, "#1020으로 넘김 (Recommended)", to the orchestrator's question, which gave G3's figure (the cases of those files that start nothing took 2.3 s of the layer's 693.7 s) and that the read's reader is work item (4), which #1020 holds | `frame/design.md` *Scope* item 1, G6; `trail/rounds/round-1.md` finding 1 |
