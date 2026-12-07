# Implementation Plan: the process and built-app cases move to the lightest layer that shows them

## Technical context

The tree as read at `ea53547d`.

- The test files of the layers `process` and `app` under `apps/desktop/test`, as `frame/design.md` G6, G7 and G8 sort them, and the helpers their cases call: `apps/desktop/test/launch.ts`, `memory.ts`, `korean-pane.ts`, `screenshots.ts`, `slowed-page.ts`, `chain-run.ts` and `chain-command-run.ts`.
- The units the moved cases call: `apps/desktop/scripts/tests-reading.mjs#readersReached`, `apps/desktop/scripts/test-in-electron.mjs#launcherWords`, `apps/desktop/src/daemon/keep-awake.ts#wantsAwake` and `#holdAwakeFor`, and `apps/desktop/src/daemon/chain/finding-chains.ts#chainsOf`. None of them changes.
- `scripts/suite-reads.mjs`, where a test file's read of a path of this repository is declared, and `apps/desktop/test/process-guard.ts` and `pty-guard.ts`, the guards of the light layers.
- `docs/testing.md` and `docs/architecture.md` *Overall layout*, as `frame/design.md` *Grounding* gives their clauses.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| The `process` files are weighed by time first: a file is changed where a read of its bodies finds starts whose fact is a decision from values, and left where its cases call a unit over a repository or run a command as their own fact | Most of the layer's time stays where it is: `frame/design.md` G5 expects about 91 s of 693.7 s to go. | chosen: the cases that start nothing took 2.3 s outside one file (`frame/design.md` G3), and a case that calls a unit on a world's copy stands at the lightest layer that shows a decision over a repository. A move that keeps the git processes saves nothing. |
| Every `process` case whose unit has a part that decides from values gets a second, `logic` case for that part | The suite grows, each fact stands twice, and no file's time falls, because the `process` case and its world stay. | rejected |
| `tests-reading.test.ts` starts its command once for the paths its cases share, and turns the two cases on a walked folder into calls of `readersReached` (`frame/design.md` *Scope* item 2) | A shared run prints the readers of several paths together, so a reader of one path could answer for another. | chosen: each start builds the whole import graph and took about 8 s, and the starts were about 63 s of the file's 100. Acceptance row 2 holds each case to its own path, and a case keeps a run of its own where a shared run cannot. |
| Keep a start of the command for each path | The file stays at about 100 s, past its layer's budget, for one arm shown many times. | rejected |
| Turn every case of `tests-reading.test.ts` into a call of `testsReading`, and start the command nowhere | The command's reading of its words, its printing and its exit code are then tested nowhere, and `docs/testing.md` names this file in a `check:` line for the command. | rejected |
| The launcher's words become calls of `launcherWords` in a new `logic` file, `apps/desktop/test/launcher-words.test.ts`, and `launcher-list.test.ts` keeps one start for each arm | Two test files read one script. | chosen: a file holds one layer, and the cases of `launcherWords` in `launcher-list.test.ts` would run at `process` for no reason their fact gives. `suite-environment.test.ts`, the other file of that script's exports, is of the layer `process` too. |
| The calls of `launcherWords` go into `launcher-list.test.ts` | They run at a heavier layer than they need, behind the file's starts. | rejected |
| Keep the built-app files as they stand, and take out only what opens no window (`frame/design.md` *Scope* item 5) | The layer's time barely falls: `frame/design.md` G5 expects 3.8 s. | chosen: the premise that keeps them is that their cases' facts go through the window, main, the daemon and git together, which G8 sorts `running system`, and that a launch is not where their time stands (`frame/design.md` G4, both read). |
| Replace the built-app cases of a view by calls of the view's functions, and keep one case for each view | The pointer, the keyboard, the focus, the layout in each theme and the daemon's answers across a restart are then shown nowhere, and the views' decisions already stand as calls in the `view-*.test.ts` files of `logic`. | rejected |
| The cases with no window leave their built-app files although they took no time there | More files, and two `check:` lines move. | chosen: a case in a built-app file runs only after the build and only where that layer runs, so a broken unit of `launch.ts` or `keep-awake.ts` is shown last. Work item (1)'s rule gives the `app` layer what needs the window. |
| Leave the cases with no window where they are | `test:unit` runs none of them, and the layer holds cases its rule excludes. | rejected |
| The two groups of `daemon-restart.test.ts` that start no window move to the `pty` files of their rules, `daemon-reads-records.test.ts` and `daemon-route-commit.test.ts` | Work item (3) sorts those two files, so this work adds to files another branch changes. | chosen: each group runs two daemons in the case's process and no window, and the first file is already named by the `check:` line of the rule its group pins. Phase 2 takes them after work item (3) merges. |
| A new `pty` file for the two groups | A third file for two cases, beside the files that hold their rules' other cases. | rejected |
| The waits on a limit the product ships with stay, and the orchestrator files them | About 56 s of the built-app layer stay. | chosen: each wait is its case's fact, and a shorter one needs a way into `apps/desktop/src` to set the limit, which the cut keeps out of this item. |
| A variable of the environment that shortens the limits in a test run | The app under test is not the app that ships, and it is a change to the source. | rejected |
| A world for each stage in the chain command's `process` files | Two cases of `chain-command-stages.test.ts` open with a clean round or an inspection the shared world could hold, about 3 s of 92.6 s, and each further world is built once a file. | rejected |
| Phase 1 takes the files no other open branch changes, after work item (1)'s merge; phase 2 takes the rest after #869, #67, #619 and work items (2) and (3) merge, by merging the base | Phase 2 waits on other work items, and the pull request waits with it. | chosen: `tests-reading.test.ts` and `launcher-list.test.ts`, where most of the time is, are in phase 1, and phase 2 sorts each case another branch rewrites or adds at the body that merges (*Overlap with the release*). |
| One phase after every branch merges | The two files that hold most of the saving wait for work they do not touch. | rejected |
| The layer of a moved case whose unit turns out to start a process or to load past its layer's budget, such as a call of `launcherWords`, which loads vitest's reader (`frame/design.md` G10), or a unit of `screenshots.ts` | | left to the build: the proofer and the inspector stand on what the build takes, and read it in `trail/phases/phase-N.md` under `## What this phase found`, the record H1 states. The case stands at the lightest layer whose guard lets it run, and starts no launcher and no app either way. |
| How many runs of its command `tests-reading.test.ts` makes, and which paths each holds | | left to the build: no other person, program or later phase breaks on either way. Acceptance rows 2 and 3 hold the cases, and H2 gives the time. |
| The sort of a case whose body overturns its row of `frame/design.md` G6, G7 or G8 | | left to the build: the proofer and the inspector stand on what the build takes, and read it in `trail/phases/phase-N.md` under `## What this phase found`, the record H1 states. |
| A helper or an import of a file that no case reads once the cases move | | left to the build: no other person, program or later phase breaks on either way; the lint refuses an unused name. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The files no other open branch changes, at a base that holds work item (1)'s squash merge: `tests-reading.test.ts`, `launcher-list.test.ts` with the new `launcher-words.test.ts`, the built-app files but those of phase 2, and the `process` files of `frame/design.md` G6's table but those of phase 2. *Scope* items 1, 2, 3, 5 but its parts on `screenshot-command.test.ts` and `daemon-restart.test.ts`, 6 and 7; H1 and H2 for those files. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/<file>` for each file the phase changed and each file `node apps/desktop/scripts/tests-reading.mjs <paths>` lists for the paths it changed, in the launcher's turn; `pnpm run typecheck`. Acceptance rows 1 to 9, each on the files themselves: row 6 by each changed file run alone, row 7 by `node scripts/file-sizes-notice.mjs --grew <base>` and `test/reach-guard.test.ts`, row 8 by `git diff --stat <base> -- apps/desktop/src`. | |
| 2 | H1 | The files #869, #67, #619 or work item (2) or (3) changes or adds, at the head that holds each after its squash merge into `release/v0.5.0`, taken by merging the base: `chain-command-stages.test.ts` (*Scope* item 4), `chain-command.test.ts`, `chain-command-comments.test.ts`, `chain-command-inspection-reads.test.ts`, `record-blocks.test.ts`, `role-bundle.test.ts`, `pull-request.test.ts`, `suite-turn.test.ts`, `screenshot-command.test.ts`, `open-pull-request-view.test.ts`, `open-pull-request-way-back-view.test.ts`, `records-dialog.test.ts`, `daemon-restart.test.ts` with `daemon-reads-records.test.ts` and `daemon-route-commit.test.ts`, and each `process` or built-app test file those branches add. Each case another branch rewrote or added is sorted at its merged body. *Scope* items 1, 4, 5, 6 and 7; H1 and H2 for those files. | The same commands as phase 1, over the files phase 2 changed. | |

## Overlap with the release

Each branch was read on 2026-12-07 after `git fetch --all --prune`, by `git log -1` and `git diff --name-status <merge base> <branch>`, and none has a pull request (executed: `gh pr list --state open`).

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1011, work item (1), on `test/1011-the-suite-tests-nearly-everything-through-a-running-daemon-or-app`, read at `c185aadf` | `apps/desktop/test/tests-reading.test.ts` (the paths its cases expect), `chain-command-stages.test.ts`, `gate-reruns.test.ts`, `repository-gate.test.ts`, `suite-turn.test.ts`, `layers.test.ts`, `test-failures.test.ts`, `gate-slowed.test.ts` (deleted), `gate-course.test.ts` (added), `slowed-page.ts`, `slowed-process.ts`, and `scripts/suite-reads.mjs`. This work applies the rule its design adds and writes its H3. | #1011, work item (1) | `routing.md` has this work's build follow that merge, its gate passed at `3ca2f544`, and phase 1 reads its files at the merged body. |
| #1011, work item (2), on `test/1011-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them`, read at `1c2d80d9` | No test file of this work's layers as they stand. Its frame adds `process` and `logic` files for the chain's stage functions, which phase 2 sorts once they stand. | #1011, work item (2) | It was framed first and moves cases into this work's layers; a file it adds is sorted at its merged body. |
| #1011, work item (3), on `test/1011-the-daemon-pty-cases-move-to-the-lightest-layer-that-shows-them`, read at `a248be1a`, with no frame committed | `apps/desktop/test/daemon-reads-records.test.ts` and `daemon-route-commit.test.ts`, which it sorts and which take the two groups of `daemon-restart.test.ts`. | #1011, work item (3) | It sorts the two files' own cases; phase 2 adds the groups after it, by merging the base. |
| #869, on `feat/869-a-fix-pass-writes-its-close-blocks-into-the-round-record-by-hand`, read at `50567f78` | `apps/desktop/test/chain-command-stages.test.ts`, `chain-command.test.ts`, `chain-command-comments.test.ts`, `chain-command-inspection-reads.test.ts`, `chain-command-cases.ts`, `record-blocks.test.ts`, `role-bundle.test.ts`, and `record-closes.test.ts` (added). | #869 | It is ahead in its rounds, and it rewrites cases of the files phase 2 sorts. |
| #67, on `feat/67-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed`, read at `6e284cc9` | `apps/desktop/test/pull-request.test.ts`, `open-pull-request-view.test.ts`, `open-pull-request-way-back-view.test.ts`, `records-dialog.test.ts`, `screenshot-command.test.ts`, `screenshots.ts` and its fellows, `chain-run.ts`, and the built-app and `process` files it adds for the merge of a pull request. | #67 | It is ahead in its rounds; phase 2 sorts its new built-app files and changes the layer of `screenshot-command.test.ts` at the merged body. |
| #619, on `fix/619-a-new-worktrees-install-leaves-electron-unable-to-start`, read at `ade0309b` | `apps/desktop/scripts/test-in-electron.mjs`, which this work reads and does not change, `apps/desktop/test/suite-turn.test.ts`, `installed-electron.test.ts` (added) and `scripts/suite-reads.mjs`. | #619 | Its change to the launcher keeps `launcherWords` (`frame/design.md` G7). Both add a line to `scripts/suite-reads.mjs`, and whichever merges second takes the other by merging the base. Phase 2 sorts its new file. |

Work items (4) and (6) of #1011 have no branch on 2026-12-07 (executed: `git branch -r`), and each follows this work in the order work item (1)'s `plan.md` *Alternatives considered* gives.

## Operational impact

None. The work changes test files and the declarations of `scripts/suite-reads.mjs`, and adds no dependency, variable or migration.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| | | | |
