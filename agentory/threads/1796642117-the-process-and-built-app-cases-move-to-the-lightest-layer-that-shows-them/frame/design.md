# Design: the process and built-app cases move to the lightest layer that shows them

## Grounding

The tree as read at `ea53547d`.

| Policy clause | What it fixes for this work |
|---|---|
| `docs/testing.md` *The layers*, with the first pair of operations of `## Rule changes` in work item (1)'s design (G1) | A behaviour is tested at the lightest layer that can show it, once. A decision made from values is a case of `logic`, a decision made over a repository is a case of `process` on a world's copy, and the `app` layer holds what needs the built app's window. *Scope* items 2 to 5 stand on it. |
| `docs/testing.md` *A case that only reads an input is a call* | A subject keeps one case end to end for each arm, the input taken and the input refused, and each other input is a call. *Scope* items 2 and 3 keep a start of the command for each arm and turn the other starts into calls. |
| `docs/testing.md` *The budget* | A `logic` file's budget is 5 s, a `process` or `pty` file's 60 s and a built-app file's 100 s, and no file is split to pass its budget (acceptance row 6). |
| `docs/testing.md` *How a run is measured* and *The runs of a work item* | A file alone is measured with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, and a run that can hold a `pty` or built-app file takes its turn in the launcher. A phase runs the files it changed and those `node apps/desktop/scripts/tests-reading.mjs <paths>` lists, and `pnpm run typecheck`. H2 and each phase's *Verified by* cell stand on it. |
| `docs/architecture.md` *Overall layout*, with `scripts/file-sizes.mjs` | A test file stands along the source file its cases read, and a file under `apps/desktop/test` passes no 1,000 lines. *Scope* items 3 and 4 place the new files. |
| The `check:` lines of `docs/*.md` | A file a `check:` line names is pinned (G1's G12). This work removes no pinned file, and where a rule's cases leave a pinned file or stand in a new one, `## Rule changes` moves the line. |
| `CLAUDE.md` *Work items across sessions and machines* | A frame may read work that has not merged with `git show origin/<branch>:<path>`, and a build takes that work only by merging the base after its squash merge. Phase 1's base stands on it (`plan.md` *Overlap with the release*). |

The policy root has no index: `docs/README.md` does not stand (executed: `ls docs/`). Each policy document was read directly.

**G1. Work item (1)'s frame is this work's ground (read).** Its design was read at `f132e369` on `origin/test/1011-the-suite-tests-nearly-everything-through-a-running-daemon-or-app`, whose head on 2026-12-07 is `c185aadf` (executed: `git log -1`). That work merged into the release branch as `eb6a6eae` (#1018), which HEAD `49557fb5` holds. On 2026-12-08 `git diff c185aadf eb6a6eae -- apps/desktop/scripts apps/desktop/test scripts docs/testing.md docs/testing.ko.md` and `git diff f132e369 49557fb5 -- agentory/threads/1796625299-the-suite-tests-nearly-everything-through-a-running-daemon-or-app/frame/design.md` print nothing (executed), so the files it changed and the rows of its design this one cites stand at HEAD as this frame read them on its branch. This design cites its rows by their numbers: its G1 (the times of #977's broad gate at `be1a7b69`), its G8 (the three sorts), its G12 (the methods for pinned, dead, useless and duplicated cases) and its H3 (the form of a sorting record). `git diff 4d092f20 ea53547d -- apps/desktop/test apps/desktop/src apps/desktop/scripts scripts` prints nothing (executed), so the test files that run timed are the ones this tree holds.

**G2. The two layers' files and times (executed).** In the kept output of that run, the files whose first line is `// layer: process` took 693.7 s as the sum of their lines, and the built-app files 474.8 s (executed: `awk` over the reporter's lines of the kept output). G6 gives each `process` file's time and G5 each time this work changes. Three built-app files run only under a variable of their own and have no time: `screenshots.test.ts`, `role-session.test.ts` and `pane-session.test.ts`.

**G3. Where the `process` layer's time stands (executed and read).** A scan of what each case starts, made for work item (1)'s frame, flags each case that starts a child process, a daemon, a pane or an app through the functions its body names. In the `process` layer, the cases the scan flags as starting nothing took 20.1 s of the 693.7 s, and 17.8 s of those are `launcher-list.test.ts`, which starts the launcher through a helper the scan does not follow (executed: `awk` over the scan's rows joined to G2's times). So outside that file the cases that start nothing took 2.3 s, and no move of such cases to `logic` saves a second in any file (G6's second column). What is left to find is a case that starts a process although its fact is a decision from values, which only a read of the body shows. That read of the files of G6's table is #1020's (*Scope*, Out). The bodies read whole found it in two files, `tests-reading.test.ts` and `launcher-list.test.ts` (G7), and found one duplicate in `chain-command-stages.test.ts`, a file #1020 takes (*Scope*, Out).

**G4. Where the built-app layer's time stands (executed and read).** A launch of the built app takes 688 ms at the median (read: `apps/desktop/measurements/built-app-launch.md`), and `apps/desktop/measurements/suite-times.md` *Each file, and where its time goes* gives each file's build as 0.17 to 0.23 s and its start as 0.32 to 0.40 s, about 8 s across the layer. The layer's time stands in cases that go through the window, the daemon and git, and in waits on limits the product ships with. The cases that take longest in G2's run: the reloads of `built-app-navigation.test.ts` (39.3 s, the regression of #636, whose time is its fact); the two cases of `work-item-form-choice.test.ts` that create while the base's fetch is under way (24.3 s together) and the one of `work-item-form.test.ts` (10.3 s), each waiting the 10 s the daemon gives a remote; and the case of `daemon-restart.test.ts` that a daemon never answers (21.2 s), which waits the window's `ANSWER_WAIT_MS` twice. `ANSWER_WAIT_MS` is a constant of `apps/desktop/src/renderer/view/connection.ts` (read), and no variable of the environment sets a limit: the names `process.env.OWLERY_*` under `apps/desktop/src` are `OWLERY_RUN_DIR`, `OWLERY_DEBUG_HOOKS` and `OWLERY_PTY` (executed: `git grep -ho 'process\.env\.OWLERY_[A-Z_]*' -- apps/desktop/src`). The cases with no window that stand in built-app files took no time that the reporter's lines show, except the two groups of `daemon-restart.test.ts` that run two daemons in the case's process (2.9 s and 0.9 s).

**G5. The time each changed file is expected to take (executed).** Each figure is the file's time in G2 less the times of the starts or cases G7 and G8 take out, read from the case times of the same run. A time under 300 ms counts as 0. No file was run alone for this frame, and H2 is the measurement.

| File | Layer | G2, s | Out, s | Expected, s | Ratio |
|---|---|---|---|---|---|
| `tests-reading.test.ts` | process | 100.0 | 63 | 37 | 0.37 |
| `launcher-list.test.ts` | process | 17.8 | 15.0 | 2.8 | 0.16 |

| Layer | G2, s | Expected, s | What changes it |
|---|---|---|---|
| `process` | 693.7 | 616 | The files above. Every other file keeps its time (G6). |
| `app` | 474.8 | 474.8 | Nothing: the cases with no window that leave their files took no time. |
| `logic` | - | under 1 more | The calls that replace the starts, and the cases with no window. |

The rows of `chain-command-stages.test.ts` and `daemon-restart.test.ts`, files #1020 takes (*Scope*, Out), stand in this table as it was committed at `be21e527`.

`tests-reading.test.ts` starts its command over this repository once for each path a case asks about, and each start builds the import graph and took 7.6 to 8.6 s in G2's run. The figure 37 s is three starts, the three cases over a tree of their own (10.8 s) and the calls. `launcher-list.test.ts` keeps one start for each arm and the run in Electron (1.9 s).

**G6. The `process` files left where they stand (executed and read).** A file whose whole time in G2 is under a second is left unread, because no sort of it saves a second: `accepted-inspectors`, `built-app`, `claude-conversations`, `claude-launch`, `claude-roles`, `claude-stage-agents`, `claude-streams`, `decision-record-text`, `documents-check`, `earlier-musts`, `gh-stand-in`, `hotfix-prefix`, `inspector-repository`, `layers`, `links`, `machine-du`, `markdown-walk`, `package`, `paths`, `publish-mark`, `record-blocks`, `record-writer`, `records-place-config`, `remove-folder`, `repositories-file`, `repository-file`, `role-bundle`, `round-record`, `routing-declaration`, `shared-search`, `shared-users`, `stand-ins` and `workflow-repository`, each `apps/desktop/test/<name>.test.ts`, 9.6 s together. Of them, work item (1) rewrote `layers.test.ts`, and #869 changed `record-blocks.test.ts` and `role-bundle.test.ts`, which #1020 takes. The table gives every other `process` file but the three of G7. Its third column is the time of the cases the scan of G3 flags as starting nothing, the most a move of those cases to `logic` could save. Its fourth column says how far this frame read the file: `titles and head` is each case's title with the file's imports and setup, `what each case starts` is the scan alone, and `not read` is a file whose body another work item replaced. Phase 1 sorts the files of this table but those #1020 takes by the method *Scope* item 1 names, and its record (H1) stands over the table. The read of their bodies is #1020's (*Scope*, Out). The `process` files #1020 takes that stand in no row are `installed-electron.test.ts`, which #619 added, and those work item (2) adds.

| File | G2, s | Of it, cases that start nothing, s | Read by | Sort of its cases, and grounds |
|---|---|---|---|---|
| `chain-command-workflows.test.ts` | 38.6 | 0.0 | titles and head | Each case calls a unit over a repository, on a world's copy or a repository of the case's own, in the case's process: `function now`, where it stands. |
| `inspection-state.test.ts` | 27.3 | 0.0 | titles and head | Each case calls a unit over a repository, on a world's copy or a repository of the case's own, in the case's process: `function now`, where it stands. |
| `gate-reruns.test.ts` | 22.6 | 0.0 | not read | Work item (1) rewrote it (#1018); phase 1 sorts it at that body. |
| `chain-command-comments.test.ts` | 21.6 | 0.0 | titles and head | Each case calls a unit over a repository, on a world's copy or a repository of the case's own, in the case's process: `function now`, where it stands. #869 changed it; #1020 reads it. |
| `worktree-stands.test.ts` | 17.0 | 0.0 | titles and head | Each case calls a unit over a repository, on a world's copy or a repository of the case's own, in the case's process: `function now`, where it stands. Three cases of about 4.1 s each measure the commit unit's limit and its grace on purpose. |
| `suite-turn.test.ts` | 16.4 | 0.0 | not read | Work item (1) rewrote it and #619 changed it; #1020 sorts it. |
| `worktree-setup.test.ts` | 16.1 | 0.0 | titles and head | Each case calls a unit over a repository, on a world's copy or a repository of the case's own, in the case's process: `function now`, where it stands. The case that lists 500 of the paths it copied makes 1,002 clones to show a cap inside `apps/desktop/src/daemon/worktree-setup.ts#copyIncluded` (11.2 s): `after a split`, the list's cap from its copying. |
| `inspection-sheet-records.test.ts` | 14.9 | 0.0 | titles and head | Each case calls a unit over a repository, on a world's copy or a repository of the case's own, in the case's process: `function now`, where it stands. |
| `gate-slowed.test.ts` | 14.0 | 0.0 | not read | Work item (1) deleted it, and its cases stand in `gate-course.test.ts`, which phase 1 sorts and for which G2 has no time. |
| `repository-gate.test.ts` | 13.3 | 0.0 | not read | Work item (1) rewrote it (#1018); phase 1 sorts it at that body. |
| `pr-check-shots.test.ts` | 12.2 | 0.0 | titles and head | Each case runs a command, a script or the pull request check's Python over a tree of its own, as its own fact: `running system`, where it stands. |
| `chain-command-setup.test.ts` | 12.1 | 0.0 | titles and head | Each case calls a unit over a repository, on a world's copy or a repository of the case's own, in the case's process: `function now`, where it stands. |
| `worktree-archive.test.ts` | 11.5 | 0.0 | titles and head | Each case calls a unit over a repository, on a world's copy or a repository of the case's own, in the case's process: `function now`, where it stands. |
| `worktrees.test.ts` | 11.1 | 0.0 | titles and head | Each case calls a unit over a repository, on a world's copy or a repository of the case's own, in the case's process: `function now`, where it stands. |
| `chain-command.test.ts` | 10.7 | 0.0 | titles and head | Each case calls a unit over a repository, on a world's copy or a repository of the case's own, in the case's process: `function now`, where it stands. #869 changed it; #1020 reads it. |
| `records-migration.test.ts` | 10.6 | 0.0 | titles and head | Each case calls a unit over a repository, on a world's copy or a repository of the case's own, in the case's process: `function now`, where it stands. |
| `chain-command-inspection-reads.test.ts` | 9.9 | 0.0 | titles and head | Each case calls a unit over a repository, on a world's copy or a repository of the case's own, in the case's process: `function now`, where it stands. #869 changed it; #1020 reads it. |
| `records-place.test.ts` | 9.7 | 0.0 | titles and head | Each case calls a unit over a repository, on a world's copy or a repository of the case's own, in the case's process: `function now`, where it stands. Its cases of a limit hold that the setup is rolled back, and the time is their fact. |
| `slowed-process.test.ts` | 9.3 | 0.0 | titles and head | The harness's own cases: three runs of vitest in the file's `beforeAll`, which the cases read. `running system`, where it stands. |
| `rerun-unstarted.test.ts` | 8.9 | 0.0 | titles and head | Each case runs a command, a script or the pull request check's Python over a tree of its own, as its own fact: `running system`, where it stands. |
| `pull-request.test.ts` | 8.7 | 0.0 | titles and head | Each case calls a unit over a repository, on a world's copy or a repository of the case's own, in the case's process: `function now`, where it stands. The case of a `gh` ended by a signal waits the 2 s after which it is killed, on purpose. #67 changed it; #1020 reads it. |
| `branch-since-base.test.ts` | 8.6 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `worktree-bases.test.ts` | 8.6 | 0.0 | titles and head | Each case calls a unit over a repository, on a world's copy or a repository of the case's own, in the case's process: `function now`, where it stands. One case waits a limit on purpose. |
| `pr-check-hotfix.test.ts` | 8.5 | 0.0 | titles and head | Each case runs a command, a script or the pull request check's Python over a tree of its own, as its own fact: `running system`, where it stands. |
| `commit-reads.test.ts` | 7.7 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `hand-commit.test.ts` | 6.4 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `small-change.test.ts` | 6.4 | 0.0 | titles and head | Each case runs a command, a script or the pull request check's Python over a tree of its own, as its own fact: `running system`, where it stands. |
| `gate-checks.test.ts` | 6.3 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `claude-adapter.test.ts` | 5.9 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `worktree-snapshot.test.ts` | 5.7 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `records-place-checkout.test.ts` | 5.5 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `records-place-paths.test.ts` | 5.4 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `daemon-client.test.ts` | 5.4 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `agenticseal-changes.test.ts` | 5.4 | 0.0 | titles and head | Each case runs a command, a script or the pull request check's Python over a tree of its own, as its own fact: `running system`, where it stands. |
| `waits.test.ts` | 5.1 | 1.8 | what each case starts | The suite's own waits; the cases that start nothing measure time on purpose. |
| `hand-push.test.ts` | 5.0 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `diff-reads.test.ts` | 4.5 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `records-place-workflow.test.ts` | 4.4 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `settle.test.ts` | 4.2 | 0.0 | titles and head | Each case runs a command, a script or the pull request check's Python over a tree of its own, as its own fact: `running system`, where it stands. |
| `shot-links.test.ts` | 3.9 | 0.0 | titles and head | Each case runs a command, a script or the pull request check's Python over a tree of its own, as its own fact: `running system`, where it stands. |
| `chain-run.test.ts` | 3.7 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `worktree-loss.test.ts` | 3.5 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `source-reads.test.ts` | 3.4 | 0.5 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `worktree-repository.test.ts` | 3.3 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `index-acts.test.ts` | 3.2 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `claude-role-launch.test.ts` | 2.6 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `issues.test.ts` | 2.5 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `hooks.test.ts` | 2.4 | 0.0 | titles and head | Each case calls a unit over a repository, on a world's copy or a repository of the case's own, in the case's process: `function now`, where it stands. One case waits a limit on purpose. |
| `round-commits.test.ts` | 2.3 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `file-sizes-notice.test.ts` | 2.2 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `github-search.test.ts` | 2.1 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `decision-record.test.ts` | 2.0 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `test-failures.test.ts` | 1.9 | 0.0 | not read | Work item (1) rewrote it (#1018); phase 1 sorts it at that body. |
| `workflow-choice.test.ts` | 1.5 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `chain-command-own-ends.test.ts` | 1.5 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `merge-resolution.test.ts` | 1.5 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `pane-chain.test.ts` | 1.3 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `reach-guard.test.ts` | 1.2 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `worlds.test.ts` | 1.0 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |
| `suite-environment.test.ts` | 1.0 | 0.0 | what each case starts | Sorted from what each case starts and from its name; the cases that start nothing take the time of the second column. |

**G7. The sort of the three `process` files whose cases this frame moves or removes, case by case (read).** Each table has the form of H3 of work item (1)'s design. The three files were read whole, `chain-command-stages.test.ts` by each title and the bodies that left a sort open. Phase 1 changes `tests-reading.test.ts` and `launcher-list.test.ts`; `chain-command-stages.test.ts` is #1020's (*Scope*, Out), and its table and its third bullet below are #1020's grounds. A row `running system` that names a unit is a case that stays as an arm end to end while its other inputs become calls of that unit.

- `apps/desktop/test/tests-reading.test.ts` holds the case #1009 names, the one on the bound of a file's size. Its fact and that of the case on the citations is what `apps/desktop/scripts/tests-reading.mjs#readersReached` returns for a path under a place of `WALK_READERS` in `scripts/suite-reads.mjs`. The file already reads `readersReached` in a process of its own with no vitest loaded, for `apps/desktop/src/shared/protocol.ts`. The cases that read this repository through the command can read runs of it that the file makes once.
- `apps/desktop/scripts/test-in-electron.mjs#launcherWords` takes the launcher's words and returns the words it hands vitest, or null where they name no file and hold no `--all`. It is exported, and its body at HEAD `49557fb5`, after work item (1)'s and #619's merges, is the body it had at `ea53547d` (executed on 2026-12-08: `git show <commit>:apps/desktop/scripts/test-in-electron.mjs`, the function cut out with `awk` and hashed with `shasum`, the same hash at both). #619 put a check of the installed Electron (`apps/desktop/scripts/installed-electron.mjs#electronProblem`) before it in the script's `main`, and the launcher now imports that module, which imports `node:fs` and `node:path` alone (read). No test file names `launcherWords` (executed at `49557fb5`: `git grep -n launcherWords -- apps scripts`, which prints the unit and its one caller in the same file).
- For #1020: in `apps/desktop/test/chain-command-stages.test.ts`, read at `ea53547d` and since changed by work item (1) and #869, each case calls `apps/desktop/src/daemon/chain-command.ts#chainCommand` in its own process on a copy of the file's world, which is where a decision over a repository stands. One case is a duplicate by G1's G12: the case that prints `chains` as an empty list feeds the command four standings, and `apps/desktop/test/chain-finding-chains.test.ts`, a `logic` file, holds each as a call of `chainsOf`. The command's printing of `chains` stays in the case that prints each open finding at a chain's third finding.

`apps/desktop/test/tests-reading.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| lists from this repository's top each test file whose imports | running system | process | - | The command over this repository, end to end. It reads the one run of the command the file makes for the cases' paths together. |
| names for a path of this repository the readers of each place | running system | process | - | The command over this repository, end to end. It reads the one run of the command the file makes for the cases' paths together. |
| names the case of the bound on a file's size for a file under | function now | process | `apps/desktop/scripts/tests-reading.mjs#readersReached` | Its fact is what `readersReached` returns for a path under a place of `WALK_READERS`. It becomes a call in the one process that already reads `readersReached`, and one path under a walked folder joins the shared run of the command. |
| names the case of the citations for a path under a folder of | function now | process | `apps/desktop/scripts/tests-reading.mjs#readersReached` | Its fact is what `readersReached` returns for a path under a place of `WALK_READERS`. It becomes a call in the one process that already reads `readersReached`, and one path under a walked folder joins the shared run of the command. |
| loads no test module while it lists and writes no file in the | function now | process | `apps/desktop/scripts/tests-reading.mjs#testsReading` | A call over a tree of the case's own already. |
| names a declared module's readers for a module its imports | function now | process | `apps/desktop/scripts/tests-reading.mjs#testsReading` | A call over a tree of the case's own already. |
| names every built-app file for a window module only the app's | running system | process | - | The command over this repository, end to end. It reads the one run of the command the file makes for the cases' paths together. |
| reaches the built-app files from each entry | function now | process | `apps/desktop/scripts/tests-reading.mjs#builtAppReading` | A call in a process of its own already. |
| names every file of a project for a path that is one of its | function now | process | `apps/desktop/scripts/tests-reading.mjs#testsReading` | A call over a tree of the case's own already. |
| names every file of the layers process and pty, and no | running system | process | - | The command over this repository; its paths name no built-app file, so its run stays apart. |

`apps/desktop/test/launcher-list.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs nothing, takes no turn and exits 1 with one line that says | running system | process | `apps/desktop/scripts/test-in-electron.mjs#launcherWords` | One start stays as the arm refused; each other list of words becomes a call in `launcher-words.test.ts`. |
| gives vitest its words with `--all` taken out, where they hold | running system | process | `apps/desktop/scripts/test-in-electron.mjs#launcherWords` | One start stays as the arm taken; each other row becomes a call in `launcher-words.test.ts`. |
| runs the file it is given, every file where it is given | running system | process | - | The launcher in Electron with vitest over a tree of the case's own. |
| runs every file of its layers for the scripts `test`, | function now | logic | `apps/desktop/scripts/test-in-electron.mjs#launcherWords` | The words of each script of `package.json` are values; it moves to `launcher-words.test.ts`. |

`apps/desktop/test/chain-command-stages.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| runs a chain to an inspection in the order `owed` names: it | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| prints the inspection on a commit of the work item's records | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| prints as `agent` the bundle's stage agent of the stage's pair, | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| prints the stage agent of the judgment's pair at `route`, as | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| ends refused, with the sentence that names the workflow file, | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| hands a stage on the nearest end of the person's range from | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| names in a stage's prompt the worktree it is run in, by the top | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| writes the pull request body's inspection section and the | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| hands a pane's fix pass the prompt that names the heavy runs | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| prints at `owed` for a fix pass each open finding at a chain's | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| prints `chains` as an empty list at `owed` for a fix pass where | function now | removed | `apps/desktop/src/daemon/chain/finding-chains.ts#chainsOf` | `chain-finding-chains.test.ts` holds each of its inputs as a call of `chainsOf`, and the command's arm stays in the case that prints each open finding at a chain's third finding. |
| records a fix pass's close blocks with the pass's session in | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| prints `inspection` after a fix pass small by count, with no | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| stops at the ceiling of rounds where a round leaves a finding | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| refuses a fix pass the ceiling stops, with its sentence and | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| stops at the daemon's ceiling of rounds where the command's | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| refuses what the daemon's chain refuses, each with its sentence | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| refuses a broad gate that fails, with the gate's sentence and | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| gives the broad gate's command `OWLERY_GATE_NOTES`, a file that | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| asks the daemon for a turn on the machine before it runs the | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| tells the daemon on the turn socket the stage `owed` hands, | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| tells no stage where `OWLERY_PANE_ID` holds no whole number, | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| prints what it prints with no daemon where the turn socket | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| names the signal that ended a broad gate's command and the time | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| runs a broad gate that failed while the machine was over its | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| follows the inspection alone that `OWLERY_ROUTE` names: `owed` | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| runs a work item whose workflow names the skeleton | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| hands the judgment of a route left to the orchestrator to the | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| hands the judgment of the route of a work item made from an | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| hands the judgment of a route left to the orchestrator, under | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| writes, with the judgment `route` commits for a work item made | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| gives the judgment of the route of a work item made from an | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| gives the judgment of the route the record of the models with | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| commits a judgment of direct on a built branch with the step of | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| records a judgment of the whole Owl Chain made with nothing | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| prints the step `frame` where the routing names a framer and | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |
| prints the step `unplanned` where the routing names a crafter | function now | process | `apps/desktop/src/daemon/chain-command.ts#chainCommand` | A call in the case's process on a copy of the file's world, where it stands. |

**G8. The sort of the built-app files, case by case (read).** Each table has the form of H3. These files were read whole: `work-item-form-choice.test.ts`, `built-app-navigation.test.ts`, `daemon-restart.test.ts`, `launch.test.ts`, `memory.test.ts`, `korean-input.test.ts`, `screenshot-command.test.ts`, `keep-awake.test.ts`, `slowed-page.test.ts` and `running-case.test.ts`, the last four by their groups and the units each case calls. `approval-line.test.ts`, `line-comments-view.test.ts` and `new-inspection-view.test.ts` were read by their setup and their longest cases. Every other file was sorted by each case's title, the file's group and its imports, and its rows give the file's ground. Phase 1 reads each case again at its own head by the method *Scope* item 1 names for its file, and its record (H1) stands over this sort where a body overturns a row. The read of the bodies of the built-app files whose cases all stay as this sort gives is #1020's (*Scope*, Out). The tables of `daemon-restart.test.ts`, `open-pull-request-view.test.ts`, `open-pull-request-way-back-view.test.ts`, `records-dialog.test.ts` and `screenshot-command.test.ts` are #1020's grounds (*Scope*, Out), and phase 1 moves none of their cases. `merge-pull-request-view.test.ts` and `merge-pull-request-way-back-view.test.ts`, which #67 added, have no table here and are #1020's too.

A row `function now` in `logic` or `process` is a case that calls a unit and opens no window, and it leaves the built-app file. A row `running system` in `process` or `pty` is a case that runs a program or a daemon and opens no window, and it leaves too. A row `after a split` stays until work item (4) splits its unit.

`apps/desktop/test/adoptions-dialog.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| lists the source given by its file address with each workflow | running system | app | - | The dialog through the window, the daemon and a repository's shared workflows. |
| shows a newer version of the module once the source commits a | running system | app | - | The dialog through the window, the daemon and a repository's shared workflows. |
| lists the repository's own files under the address another | running system | app | - | The dialog through the window, the daemon and a repository's shared workflows. |

`apps/desktop/test/approval-line.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| draws one section headed "Approval line" in the view\'s right | running system | app | - | The approval line through the window, a daemon, a second client and the records git holds, with its layout in each theme and appearance. |
| keeps the section and each place within its column, and the | running system | app | - | The approval line through the window, a daemon, a second client and the records git holds, with its layout in each theme and appearance. |
| draws, for a work item whose committed routing takes no | running system | app | - | The approval line through the window, a daemon, a second client and the records git holds, with its layout in each theme and appearance. |
| draws no approval section in the view or in the preview of a | running system | app | - | The approval line through the window, a daemon, a second client and the records git holds, with its layout in each theme and appearance. |
| lights the inspection where the inspection holds at the | running system | app | - | The approval line through the window, a daemon, a second client and the records git holds, with its layout in each theme and appearance. |
| parts the inspection in two once a commit lands after it, on | running system | app | - | The approval line through the window, a daemon, a second client and the records git holds, with its layout in each theme and appearance. |
| draws, on the row of a commit with two marks, the commit's | running system | app | - | The approval line through the window, a daemon, a second client and the records git holds, with its layout in each theme and appearance. |
| makes each place of the view that has started a button and no | running system | app | - | The approval line through the window, a daemon, a second client and the records git holds, with its layout in each theme and appearance. |
| says at the view's foot the sentence of the chain the daemon | running system | app | - | The approval line through the window, a daemon, a second client and the records git holds, with its layout in each theme and appearance. |
| holds no "Ask" section in the view, and no list above the | running system | app | - | The approval line through the window, a daemon, a second client and the records git holds, with its layout in each theme and appearance. |
| marks the proofer's place working with the note Round 1 and the | running system | app | - | The approval line through the window, a daemon, a second client and the records git holds, with its layout in each theme and appearance. |

`apps/desktop/test/archive-dialogs.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| removes the folder at Archive, keeping the untracked file and | running system | app | - | The archive through the window's dialogs, the daemon and the folder it removes. |

`apps/desktop/test/archive-earlier-daemon.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| archives with the folder kept at the menu's Archive where the | running system | app | - | The window against a stand-in for a daemon of an earlier build. |

`apps/desktop/test/built-app-gh.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| reaches the suite's stand-in, which refuses the call, says so | running system | app | - | The harness's own case: the `gh` a built-app case's daemon calls. |
| reaches the suite's stand-in through the app's own PATH where | running system | app | - | The harness's own case: the `gh` a built-app case's daemon calls. |
| reaches the case's own stand-in where the case names one, and | running system | app | - | The harness's own case: the `gh` a built-app case's daemon calls. |

`apps/desktop/test/built-app-navigation.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| reloads a page that is slow, again and again, and no call fails | running system | app | - | The harness's own case against a page that navigates. The case of the page reloaded again and again is the regression of #636, and its time is its fact. |
| fails the call that meets a navigation no case asked for, and | running system | app | - | The harness's own case against a page that navigates. The case of the page reloaded again and again is the regression of #636, and its time is its fact. |
| says in a failed wait and in a failed evaluate that the page | running system | app | - | The harness's own case against a page that navigates. The case of the page reloaded again and again is the regression of #636, and its time is its fact. |
| says nothing of a new page in a failed wait or a failed | running system | app | - | The harness's own case against a page that navigates. The case of the page reloaded again and again is the regression of #636, and its time is its fact. |

`apps/desktop/test/built-app-presses.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| clicks an element drawn after the press was asked for, once it | running system | app | - | The harness's own case: a press sent to a real page. |
| clicks an element that stood with no box, once it has one (A1) | running system | app | - | The harness's own case: a press sent to a real page. |
| clicks an element that moves for a few frames once it holds | running system | app | - | The harness's own case: a press sent to a real page. |
| clicks a disabled element once it is enabled (A1) | running system | app | - | The harness's own case: a press sent to a real page. |
| clicks an element under an aria-disabled="true" once the mark | running system | app | - | The harness's own case: a press sent to a real page. |
| clicks an element another covered, once it is uncovered (A1) | running system | app | - | The harness's own case: a press sent to a real page. |
| presses the point of its element the case names, and waits | running system | app | - | The harness's own case: a press sent to a real page. |
| keeps a press that lands on another element from every listener | running system | app | - | The harness's own case: a press sent to a real page. |
| fails a press that lands on another element at each try, naming | running system | app | - | The harness's own case: a press sent to a real page. |
| sends a press whose pointerdown lands on an element that holds | running system | app | - | The harness's own case: a press sent to a real page. |
| presses the right button and holds the modifier keys where the | running system | app | - | The harness's own case: a press sent to a real page. |
| fails a press that never can, naming the selector and each | running system | app | - | The harness's own case: a press sent to a real page. |
| sends a key and typed text only once the element named holds | running system | app | - | The harness's own case: a press sent to a real page. |
| sends a key down as keyDown where it types text, as rawKeyDown | running system | app | - | The harness's own case: a press sent to a real page. |
| refuses an Input method through cdp before anything is sent, | running system | app | - | The harness's own case: a press sent to a real page. |
| names in a failed wait where the last click's release landed, | running system | app | - | The harness's own case: a press sent to a real page. |
| waits ${String(STATE_MS / 1000)} s for a state, for a press and | running system | app | - | The harness's own case: a press sent to a real page. |
| waits ${String(STATE_MS / 1000)} s for a reloaded page to show | running system | app | - | The harness's own case: a press sent to a real page. |

`apps/desktop/test/daemon-restart.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| says in the status line that a daemon whose daemon.json holds | running system | app | - | The menu, main, the daemon's process and the window across a restart or a quit. |
| replaces at the window's load, without a question, a daemon | running system | app | - | The menu, main, the daemon's process and the window across a restart or a quit. |
| leaves the daemon and its sessions running at a plain Quit, and | running system | app | - | The menu, main, the daemon's process and the window across a restart or a quit. |
| asks before "Quit Owlery Completely…" ends anything, and at | running system | app | - | The menu, main, the daemon's process and the window across a restart or a quit. |
| ends within 15 seconds a press of the refresh button that a | running system | app | - | The arm end to end of a request a daemon of an earlier build never answers, against a stand-in daemon. It waits out the window's `ANSWER_WAIT_MS` and then that span again, which is its fact; `view-connection.test.ts` holds the wait as a call of `answerWaits`. |
| holds one line of a daemon that %s stopped, with its process | running system | app | - | It starts `dist/daemon.js`, which only the built-app layer builds. |
| holds one line, written by the daemon that starts on the | running system | app | - | It starts `dist/daemon.js`, which only the built-app layer builds. |
| holds no such line where the daemon starts on a run folder | running system | app | - | It starts `dist/daemon.js`, which only the built-app layer builds. |
| holds one line of a daemon that SIGTERM reached as its | running system | app | - | It starts `dist/daemon.js`, which only the built-app layer builds. |
| sends, from a second daemon started on the same run folder, the | running system | pty | - | Two daemons in the case's process on one run folder (`chain-run.ts#standing`), and no window. It moves to `daemon-reads-records.test.ts`. |
| keeps the change a working session held at the close, and the | running system | pty | - | Two daemons in the case's process on one run folder (`chain-run.ts#standing`), and no window. It moves to `daemon-route-commit.test.ts`. |

`apps/desktop/test/decisions-and-questions.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| opens on the summary with the lists that changed since the look | running system | app | - | The decisions and the questions through the window and the daemon. |
| says the present of each line of the summary: the inspection | running system | app | - | The decisions and the questions through the window and the daemon. |
| keeps the decision mark whole on the issue's line while the | running system | app | - | The decisions and the questions through the window and the daemon. |
| counts a step left for the person first on its work item's | running system | app | - | The decisions and the questions through the window and the daemon. |
| shows in a work item's view, from the routing its branch | running system | app | - | The decisions and the questions through the window and the daemon. |

`apps/desktop/test/diff-view.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| holds nothing and asks nothing until its tab is in front, then | running system | app | - | The Changes tab through the window, the daemon and a worktree's git. |
| opens a commit pressed in the view's commits against its first | running system | app | - | The Changes tab through the window, the daemon and a worktree's git. |
| opens a finding's place, by pointer and by keyboard, at the | running system | app | - | The Changes tab through the window, the daemon and a worktree's git. |
| asks for the lines of the files near the screen alone among | running system | app | - | The Changes tab through the window, the daemon and a worktree's git. |
| reads its source again when the branch's head moves and at a | running system | app | - | The Changes tab through the window, the daemon and a worktree's git. |
| opens the worktree's file of a file too large to draw in the | running system | app | - | The Changes tab through the window, the daemon and a worktree's git. |
| says the daemon's refusal of a work item whose worktree is gone | running system | app | - | The Changes tab through the window, the daemon and a worktree's git. |

`apps/desktop/test/find-bar.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| finds a line past the first screen at Command+F, selects the | running system | app | - | A terminal pane in the window: keys, focus and what the pane draws. |
| goes to the next older match at Enter and back at Shift+Enter | running system | app | - | A terminal pane in the window: keys, focus and what the pane draws. |
| counts the matches the pane printed after the search at each | running system | app | - | A terminal pane in the window: keys, focus and what the pane draws. |
| counts one spelling with "Match case", searches no pattern that | running system | app | - | A terminal pane in the window: keys, focus and what the pane draws. |
| closes at Escape in its field with its marks and its selection, | running system | app | - | A terminal pane in the window: keys, focus and what the pane draws. |
| leaves with its pane and keeps nothing typed in it, opens from | running system | app | - | A terminal pane in the window: keys, focus and what the pane draws. |

`apps/desktop/test/gate-line-view.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| names the check that runs, with its command and Stop, says | running system | app | - | The gate's line through the window, the daemon and a gate that runs. |

`apps/desktop/test/hand-git-view.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| stages one hunk of two by pointer, so the changes not staged | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |
| unstages a hunk by pointer and a file by keyboard from the | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |
| says in the bar why a hunk the file no longer holds was not | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |
| gives the keyboard, after a hunk pressed by keyboard left the | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |
| draws a refusal of git's own as git printed it, a pair of | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |
| says the window's sentence where the daemon does not know the | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |
| commits what is staged with the message typed when ⌘↩ is | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |
| lapses a cleared inspection with a commit by hand, which the | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |
| keeps what was typed, the keyboard and the caret in the message | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |
| draws a hook's refusal as git printed it, a pair of backticks | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |
| says the window's sentence in the bar where the daemon does not | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |
| reads the index once the daemon has answered a stage, where the | running system | app | - | The staging controls and the commit bar through the window, the daemon and the worktree's git. |

`apps/desktop/test/inspection-sheet-view.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| puts the cleared, the lapsed and the plain work item's lines | running system | app | - | The inspection sheet through the window, the daemon and the records git holds. |
| opens a cleared work item to its back, with the inspection's | running system | app | - | The inspection sheet through the window, the daemon and the records git holds. |
| draws under each stage line a second row of what it read, its | running system | app | - | The inspection sheet through the window, the daemon and the records git holds. |
| opens the view of a work item whose sidebar line is pressed, | running system | app | - | The inspection sheet through the window, the daemon and the records git holds. |
| scrolls the sheet's tab of a view entered into the strip's | running system | app | - | The inspection sheet through the window, the daemon and the records git holds. |
| shows above the record of an inspection that cleared after a | running system | app | - | The inspection sheet through the window, the daemon and the records git holds. |

`apps/desktop/test/keep-awake.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| holds nothing under `working` for a headless session that waits | function now | logic | `apps/desktop/src/daemon/keep-awake.ts#wantsAwake` | A decision from the sessions' states. |
| runs one `/usr/bin/caffeinate -i -w` for the process it is | function now | process | `apps/desktop/src/daemon/keep-awake.ts#holdAwakeFor` | A call that starts `caffeinate` or its stand-in, with no daemon and no app. |
| holds the display too, with `-d`, where it is asked to, and | function now | process | `apps/desktop/src/daemon/keep-awake.ts#holdAwakeFor`, `apps/desktop/src/daemon/keep-awake.ts#wakeDisplayFor` | A call that starts `caffeinate` or its stand-in, with no daemon and no app. |
| reports the hold lost, once, when the process it watches ends, | function now | process | `apps/desktop/src/daemon/keep-awake.ts#holdAwakeFor` | A call that starts `caffeinate` or its stand-in, with no daemon and no app. |
| reports the hold lost, once, where the program cannot start, | function now | process | `apps/desktop/src/daemon/keep-awake.ts#holdAwakeFor` | A call that starts `caffeinate` or its stand-in, with no daemon and no app. |
| offers the three choices in the sidebar's foot, shows the | running system | app | - | The choice through the sidebar, the daemon and the hold. |

`apps/desktop/test/korean-input.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| exits at once and writes nothing where its input is no terminal | running system | process | - | It runs the receiver, a program, with no app. |
| opens one pane through the form, of the shell kind | running system | app | - | Korean typed into a pane of the window. |
| stays in the background: no Dock icon, and no focus of the | running system | app | - | Korean typed into a pane of the window. |
| gives the new pane the keyboard, which the case never does | running system | app | - | Korean typed into a pane of the window. |
| shows the syllable being composed until it is committed | running system | app | - | Korean typed into a pane of the window. |
| hands the pane's process $text as typed | running system | app | - | Korean typed into a pane of the window. |
| replays what the recorder noted of a line to the line's bytes | running system | app | - | Korean typed into a pane of the window. |
| names a composition that something outside the window ended, | running system | app | - | Korean typed into a pane of the window. |
| does not take a composition the window's own code ended for one | running system | app | - | Korean typed into a pane of the window. |
| stops the app, the daemon and the receiver, and removes its | running system | app | - | Korean typed into a pane of the window. |
| turns each recorded event into the step of its row | function now | logic | `apps/desktop/test/korean-pane.ts#stepsOf` | A value in, a value out, with no app. |
| takes no inserted text inside a composition for a committed one | function now | logic | `apps/desktop/test/korean-pane.ts#stepsOf` | A value in, a value out, with no app. |
| takes the text a plain key inserts for that key's own | function now | logic | `apps/desktop/test/korean-pane.ts#stepsOf` | A value in, a value out, with no app. |
| drops a release whose press the record does not hold, and | function now | logic | `apps/desktop/test/korean-pane.ts#stepsOf` | A value in, a value out, with no app. |
| adds Enter to an assumed line, and replays a typed line as it | function now | logic | `apps/desktop/test/korean-pane.ts#withEnter` | A value in, a value out, with no app. |
| shows a line a second time where its bytes differed, and never | function now | logic | `apps/desktop/test/korean-pane.ts#typedTwice` | A value in, a value out, with no app. |
| gives a line the recorded steps where their replay agreed, and | function now | logic | `apps/desktop/test/korean-pane.ts#fixtureAfter`, `apps/desktop/test/korean-pane.ts#readFixture` | A value in, a value out, with no app. |
| writes the fixture in the form it stands in | function now | logic | `apps/desktop/test/korean-pane.ts#fixtureAfter`, `apps/desktop/test/korean-pane.ts#formatFixture`, `apps/desktop/test/korean-pane.ts#readFixture` | A value in, a value out, with no app. |
| prints a verdict for each line, and FAILED for a line typed | function now | logic | `apps/desktop/test/korean-pane.ts#verdicts` | A value in, a value out, with no app. |
| names the line, its keys and its place in the bar | function now | logic | `apps/desktop/test/korean-pane.ts#barText` | A value in, a value out, with no app. |
| reads the versions a typed run is recorded with | function now | logic | `apps/desktop/test/korean-pane.ts#versions` | A value in, a value out, with no app. |
| reads a typed line once its Enter arrived, and what there is | running system | process | - | It starts processes and no app. |
| ends processes at once, one that its parent has not read yet | running system | process | - | It starts processes and no app. |
| receives every line a person types as typed, and records what | running system | app | - | A person's typed run; it runs only under its variable. |

`apps/desktop/test/launch.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| gives the middle value of an odd count, and the lowest and the | function now | logic | `apps/desktop/test/launch.ts#spread` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| gives the mean of the two middle values of an even count | function now | logic | `apps/desktop/test/launch.ts#spread` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| measures ten launches and ten resets where the environment | function now | logic | `apps/desktop/test/launch.ts#runsOf` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| measures the count of launches and of resets the environment | function now | logic | `apps/desktop/test/launch.ts#runsOf` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| refuses a count that is no whole number above zero, and names | function now | logic | `apps/desktop/test/launch.ts#runsOf` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| passes a reset after which a new daemon runs with the value the | function now | logic | `apps/desktop/test/launch.ts#judged` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| reads the value the reset set where it stands last in the | function now | logic | `apps/desktop/test/launch.ts#judged` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| fails a reset after which the run folder names the daemon from | function now | logic | `apps/desktop/test/launch.ts#judged` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| fails a reset after which the run folder names no daemon | function now | logic | `apps/desktop/test/launch.ts#judged` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| fails a reset whose daemon's environment lacks the value the | function now | logic | `apps/desktop/test/launch.ts#judged` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| does not take a longer value that begins with the one the reset | function now | logic | `apps/desktop/test/launch.ts#judged` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| fails a reset after which the run folder still holds the file | function now | logic | `apps/desktop/test/launch.ts#judged` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| names every reading that failed | function now | logic | `apps/desktop/test/launch.ts#judged` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| saves the median of a launch's sum without its build, less the | function now | logic | `apps/desktop/test/launch.ts#saving` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| prints each part of a launch and the launch's sum, with the | function now | logic | `apps/desktop/test/launch.ts#tables` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| prints each part of a reset and the reset's sum, with the | function now | logic | `apps/desktop/test/launch.ts#tables` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| says what one open app saves for each launch, and the two | function now | logic | `apps/desktop/test/launch.ts#tables` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| prints the app itself in MB, 5 s after ready, in the first app | function now | logic | `apps/desktop/test/launch.ts#tables` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| launches the app, builds it before each launch and stops it | running system | app | - | The measurement itself; it runs only under its variable. |
| resets one open app, and reads after each reset that it reset | running system | app | - | The measurement itself; it runs only under its variable. |

`apps/desktop/test/line-comments-view.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| comments on a line and on a span by pointer, a removed line at | running system | app | - | The line comments through pointer, keyboard, a quit and a start of the app, and commits that move the head under the composer. |
| shows the same pending comments in the same order after a quit | running system | app | - | The line comments through pointer, keyboard, a quit and a start of the app, and commits that move the head under the composer. |
| draws no card, and sets no span of the open composer apart, | running system | app | - | The line comments through pointer, keyboard, a quit and a start of the app, and commits that move the head under the composer. |
| keeps the gutter's one stop of Tab on the control that last | running system | app | - | The line comments through pointer, keyboard, a quit and a start of the app, and commits that move the head under the composer. |

`apps/desktop/test/machine-dialog.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| opens from a button at the sidebar's foot, and shows what the | running system | app | - | The Machine dialog through the window and the daemon's machine turns. |
| keeps the scrollback a person types and saves, refuses one | running system | app | - | The Machine dialog through the window and the daemon's machine turns. |
| keeps a cap a person types and saves in the daemon's run | running system | app | - | The Machine dialog through the window and the daemon's machine turns. |
| keeps what a person typed where another window changes a cap | running system | app | - | The Machine dialog through the window and the daemon's machine turns. |
| says why a value is refused, in the daemon's sentence, keeps | running system | app | - | The Machine dialog through the window and the daemon's machine turns. |
| gives the status line the foot's whole width, on a row above | running system | app | - | The Machine dialog through the window and the daemon's machine turns. |
| lists under the limit on heavy commands those that run and | running system | app | - | The Machine dialog through the window and the daemon's machine turns. |
| warns under the plan that the disk would not hold the worktree, | running system | app | - | The Machine dialog through the window and the daemon's machine turns. |
| lays out six panes in three columns where the cap on panes side | running system | app | - | The Machine dialog through the window and the daemon's machine turns. |
| lists the sessions that wait under a label of their own, | running system | app | - | The Machine dialog through the window and the daemon's machine turns. |
| names in the delete dialog the session that works under | running system | app | - | The Machine dialog through the window and the daemon's machine turns. |

`apps/desktop/test/memory.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| reads each process's footprint from what `footprint` prints, | function now | logic | `apps/desktop/test/memory.ts#footprints` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| reads nothing where `footprint` found no process | function now | logic | `apps/desktop/test/memory.ts#footprints` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| reads the processes `ps` lists, a command with spaces whole | function now | logic | `apps/desktop/test/memory.ts#processRows` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| takes the main process, every process below it and the daemon | function now | logic | `apps/desktop/test/memory.ts#processRows`, `apps/desktop/test/memory.ts#splitProcesses` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| takes every process below the daemon for the panes', and none | function now | logic | `apps/desktop/test/memory.ts#processRows`, `apps/desktop/test/memory.ts#splitProcesses` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| counts a daemon that is no child of the app with the app | function now | logic | `apps/desktop/test/memory.ts#processRows`, `apps/desktop/test/memory.ts#splitProcesses` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| says which processes of the app `footprint` gave no number for, | function now | logic | `apps/desktop/test/memory.ts#processRows`, `apps/desktop/test/memory.ts#splitProcesses`, `apps/desktop/test/memory.ts#unread` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| says nothing where `footprint` read every process of the app, | function now | logic | `apps/desktop/test/memory.ts#processRows`, `apps/desktop/test/memory.ts#splitProcesses`, `apps/desktop/test/memory.ts#unread` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| sums the app itself and the panes' processes apart, and the app | function now | logic | `apps/desktop/test/memory.ts#processRows`, `apps/desktop/test/memory.ts#splitProcesses`, `apps/desktop/test/memory.ts#sums` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| adds two processes of one kind | function now | logic | `apps/desktop/test/memory.ts#sums` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| keeps a run whose every sample was taken of a page that was | function now | logic | `apps/desktop/test/memory.ts#thrownAway` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| throws a run away where one sample was taken while the page was | function now | logic | `apps/desktop/test/memory.ts#thrownAway` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| throws a run away where one sample was taken while the page drew no frame, and says at | function now | logic | `apps/desktop/test/memory.ts#thrownAway` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| throws a person's run away where one sample was taken while the | function now | logic | `apps/desktop/test/memory.ts#thrownAway` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| keeps an agent's run whatever the page says of the focus, which | function now | logic | `apps/desktop/test/memory.ts#thrownAway` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| throws a run with no sample away | function now | logic | `apps/desktop/test/memory.ts#thrownAway` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| measures every scenario three times where the environment names | function now | logic | `apps/desktop/test/memory.ts#planOf` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| measures the scenarios and the count of runs the environment | function now | logic | `apps/desktop/test/memory.ts#planOf` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| refuses a scenario it does not have, and names the ones it has | function now | logic | `apps/desktop/test/memory.ts#planOf` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| refuses a count of runs that is no whole number above zero | function now | logic | `apps/desktop/test/memory.ts#planOf` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| reads the kind of start from the switch the app reads | function now | logic | `apps/desktop/test/memory.ts#startOf` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| prints one row for a run, its three samples in one cell and its | function now | logic | `apps/desktop/test/memory.ts#tables` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| prints the last sample of a run by the kind of its processes | function now | logic | `apps/desktop/test/memory.ts#tables` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| prints no number of a run that is thrown away, and says why in | function now | logic | `apps/desktop/test/memory.ts#tables` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| prints for each kept run the window's size, the stage's, each | function now | logic | `apps/desktop/test/memory.ts#tables` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| prints for a run with no terminal on the stage that it has none | function now | logic | `apps/desktop/test/memory.ts#tables` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| prints for each kept run of the Changes tab what the tab held | function now | logic | `apps/desktop/test/memory.ts#tables` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| prints no table of the Changes tab where no run is the tab's | function now | logic | `apps/desktop/test/memory.ts#tables` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| says over the tables the day, the versions and the commit of | function now | logic | `apps/desktop/test/memory.ts#heading` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| says under the tables what each kind of start is, what 1 MB is, | function now | logic | `apps/desktop/test/memory.ts#tables` | A value in, a value out, with no app; the group is skipped under the measurement's variable. |
| has a pane's process that exits at once and prints nothing | running system | process | - | It runs the printer the measurement gives a pane, a program, and no app. |
| measures $scenario, run $run | running system | app | - | The measurement itself; it runs only under its variable. |

`apps/desktop/test/menu-dialogs.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| registers a repository alone through the form's choice: the | running system | app | - | The app's menus and the dialogs they open, through the window. |
| opens the form at a repository's + button with that | running system | app | - | The app's menus and the dialogs they open, through the window. |
| changes a repository's name on its row and the base of its new | running system | app | - | The app's menus and the dialogs they open, through the window. |
| shows before a repository's name the one character its icon | running system | app | - | The app's menus and the dialogs they open, through the window. |
| hides a repository from its menu: its row leaves the sidebar, a | running system | app | - | The app's menus and the dialogs they open, through the window. |
| archives a work item from its menu after a dialog that opens on | running system | app | - | The app's menus and the dialogs they open, through the window. |
| archives a work item none of whose sessions runs after the | running system | app | - | The app's menus and the dialogs they open, through the window. |
| names in the delete dialog the branch, the folder, the commit | running system | app | - | The app's menus and the dialogs they open, through the window. |
| shows in the delete dialog a list of more commits than ten rows | running system | app | - | The app's menus and the dialogs they open, through the window. |
| keeps in the removal's dialog each work item's loss, the list | running system | app | - | The app's menus and the dialogs they open, through the window. |
| makes a group at New group on a repository's menu, in a dialog | running system | app | - | The app's menus and the dialogs they open, through the window. |
| deletes a repository's work items from disk at its removal | running system | app | - | The app's menus and the dialogs they open, through the window. |
| keeps in the removal's dialog the refusal of a removal that | running system | app | - | The app's menus and the dialogs they open, through the window. |
| removes a repository with no work item from its menu, after a | running system | app | - | The app's menus and the dialogs they open, through the window. |
| names in the removal's dialog each work item of the repository | running system | app | - | The app's menus and the dialogs they open, through the window. |
| says in the sidebar, after a delete of the one work item a | running system | app | - | The app's menus and the dialogs they open, through the window. |

`apps/desktop/test/new-inspection-view.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| shows New inspection after the lapsed inspection's words, keeps | running system | app | - | The control through the window, the daemon, the Changes tab's commits and the chain it starts. |
| offers New inspection in the commit bar's place of the way back | running system | app | - | The control through the window, the daemon, the Changes tab's commits and the chain it starts. |
| stands the commit bar's place of the way back with First | running system | app | - | The control through the window, the daemon, the Changes tab's commits and the chain it starts. |

`apps/desktop/test/notification-click.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| raises nothing of the system's in the background, and a click | running system | app | - | A click on a notification through main, the window and the daemon. |
| opens the view from the inbox screen behind the open form, and | running system | app | - | A click on a notification through main, the window and the daemon. |
| says on the bell how many work items need the person, to a | running system | app | - | A click on a notification through main, the window and the daemon. |
| moves the inbox's selection to the first line of the next state | running system | app | - | A click on a notification through main, the window and the daemon. |
| says the question an agent asks and its choices on the inbox's | running system | app | - | A click on a notification through main, the window and the daemon. |
| reads the lists again at a press of the refresh button, works | running system | app | - | A click on a notification through main, the window and the daemon. |
| tells a page loaded again that the app started in the | running system | app | - | A click on a notification through main, the window and the daemon. |

`apps/desktop/test/open-pull-request-view.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| offers Open pull request at a cleared head, and a press pushes | running system | app | - | The control through the window, the daemon and a stand-in `gh`. |
| says on a hotfix branch that the pull request opens without a | running system | app | - | The control through the window, the daemon and a stand-in `gh`. |
| keeps the control pressable beside the refusal's sentence, and | running system | app | - | The control through the window, the daemon and a stand-in `gh`. |

`apps/desktop/test/open-pull-request-way-back-view.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| stands New inspection beside the sentence of a lapsed head's | running system | app | - | The control through the window, the daemon and a stand-in `gh`. |

`apps/desktop/test/pane-links.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| opens a link a pane printed in the system's opener, at a click | running system | app | - | A terminal pane in the window: the links it draws, the pointer and the opener. |
| opens nothing at a click on a link without the Command key | running system | app | - | A terminal pane in the window: the links it draws, the pointer and the opener. |
| opens a link that a name carries under the same rule, and asks | running system | app | - | A terminal pane in the window: the links it draws, the pointer and the opener. |
| shows a card under a link the pointer rests on, with what a | running system | app | - | A terminal pane in the window: the links it draws, the pointer and the opener. |
| makes a path a pane printed a link only where a file or a | running system | app | - | A terminal pane in the window: the links it draws, the pointer and the opener. |
| shows a path's file in Finder at a click with the Command and | running system | app | - | A terminal pane in the window: the links it draws, the pointer and the opener. |
| shows the card above a link that stands at the foot of the | running system | app | - | A terminal pane in the window: the links it draws, the pointer and the opener. |
| puts another work item's view in front at a click on its | running system | app | - | A terminal pane in the window: the links it draws, the pointer and the opener. |
| asks for an editor at the first click on a file with the | running system | app | - | A terminal pane in the window: the links it draws, the pointer and the opener. |

`apps/desktop/test/pane-menu.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| opens a pane's menu at a press of the right button, with the | running system | app | - | A terminal pane in the window: its menu, the pointer and the clipboard. |
| closes a pane's menu when its pane is closed from elsewhere, so | running system | app | - | A terminal pane in the window: its menu, the pointer and the clipboard. |
| holds 5,000 lines of history in a pane's terminal where no | running system | app | - | A terminal pane in the window: its menu, the pointer and the clipboard. |
| holds again the 3,000 lines a pane printed once it left the | running system | app | - | A terminal pane in the window: its menu, the pointer and the clipboard. |

`apps/desktop/test/pane-session.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| offers the bundle's four agents and its skill, holds the head, | running system | app | - | A real Claude Code pane on a person's login; it runs only under its variable. |

`apps/desktop/test/pane-tabs.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| opens a tab's menu at a press of the right button, with | running system | app | - | A terminal pane in the window: its tabs, keys and focus. |
| asks once before closing the other panes where one of them is | running system | app | - | A terminal pane in the window: its tabs, keys and focus. |
| closes the dialog of a close of several panes where the daemon | running system | app | - | A terminal pane in the window: its tabs, keys and focus. |
| renames a pane at \"Rename…\" of its tab's menu, in a dialog | running system | app | - | A terminal pane in the window: its tabs, keys and focus. |
| closes the rename dialog at the daemon's answer to a name sent | running system | app | - | A terminal pane in the window: its tabs, keys and focus. |
| colours a tab from the row of its menu: the row's swatches | running system | app | - | A terminal pane in the window: its tabs, keys and focus. |
| lists the conversations the config folder keeps for the | running system | app | - | A terminal pane in the window: its tabs, keys and focus. |
| keeps the tab in front inside the strip where the tabs overflow | running system | app | - | A terminal pane in the window: its tabs, keys and focus. |

`apps/desktop/test/question-screen.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| leads to the screen from the sidebar and the view, stands the | running system | app | - | The question screen through the window and the daemon's session events. |
| raises one notification when the request still being framed | running system | app | - | The question screen through the window and the daemon's session events. |
| takes a composition in Korean into \"Another answer\" as | running system | app | - | The question screen through the window and the daemon's session events. |

`apps/desktop/test/records-dialog.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| opens when a repository with no place for records is | running system | app | - | The dialog of the records place through the window, the daemon and git. |
| shows a button Check and the version on the row of a repository | running system | app | - | The dialog of the records place through the window, the daemon and git. |
| opens the move of the records when a repository whose records | running system | app | - | The dialog of the records place through the window, the daemon and git. |

`apps/desktop/test/role-bundle-app.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| is the bundle of the tree at dist/bundle, each file with the | running system | app | - | The built app's role bundle and its notices, read from the app as built. |
| is what the built daemon launches a role with: the bundle | running system | app | - | The built app's role bundle and its notices, read from the app as built. |
| is what the built daemon stops a work item's first step with, | running system | app | - | The built app's role bundle and its notices, read from the app as built. |
| is what the built daemon launches a Claude Code pane on the Owl | running system | app | - | The built app's role bundle and its notices, read from the app as built. |
| says in the status line that the CLI the daemon found is older | running system | app | - | The built app's role bundle and its notices, read from the app as built. |
| says in the status line, drawn as a notice, where the daemon | running system | app | - | The built app's role bundle and its notices, read from the app as built. |

`apps/desktop/test/role-session.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| it.skipIf(!FRAMER_RUN)( | running system | app | - | A real role session; it runs only under its variables. |
| it.skipIf(!CRAFTER_RUN)( | running system | app | - | A real role session; it runs only under its variables. |
| it.skipIf(!CUT_RUN)( | running system | app | - | A real role session; it runs only under its variables. |
| it.skipIf(!PROOFER_RUN)( | running system | app | - | A real role session; it runs only under its variables. |
| answers from its definition, from the appended rules and from a | running system | app | - | A real role session; it runs only under its variables. |
| runs the real CLI against a stand-in model, at no cost, and | running system | app | - | A real role session; it runs only under its variables. |

`apps/desktop/test/running-case.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| marks the body with the case's full name, not ended, for each | running system | app | - | The harness's own case: the mark of the case that runs, read in a run of the configuration's projects and at a call of `BuiltApp`. |
| gives the next case a mark of its own, and the hooks none | running system | app | - | The harness's own case: the mark of the case that runs, read in a run of the configuration's projects and at a call of `BuiltApp`. |
| reads a case ended once Vitest ended it at its limit or its | running system | app | - | The harness's own case: the mark of the case that runs, read in a run of the configuration's projects and at a call of `BuiltApp`. |
| fails each call of `BuiltApp` a body makes once Vitest has | running system | app | - | The harness's own case: the mark of the case that runs, read in a run of the configuration's projects and at a call of `BuiltApp`. |

`apps/desktop/test/screenshot-command.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| captures the theme a first run opens in where no theme is asked | function now | logic | `apps/desktop/test/screenshots.ts#themesAsked` | A value in, a value out; the file starts no app. |
| captures every theme where it is asked for all, and a named | function now | logic | `apps/desktop/test/screenshots.ts#themesAsked` | A value in, a value out; the file starts no app. |
| stands the stored work items first among the run's work items, | function now | logic | `apps/desktop/test/screenshots-scene.ts#WORK_ITEMS` | A value in, a value out; the file starts no app. |
| refuses a name that is no theme's, and names it | function now | logic | `apps/desktop/test/screenshots.ts#themesAsked` | A value in, a value out; the file starts no app. |
| names one file for each view in each appearance of each theme | function now | logic | `apps/desktop/test/screenshots.ts#shots` | A value in, a value out; the file starts no app. |
| writes into a folder named by the run's start, or into the | function now | logic | `apps/desktop/test/screenshots.ts#runFolder` | A value in, a value out; the file starts no app. |
| reads a PNG file's width and height, and refuses bytes that are | function now | logic | `apps/desktop/test/screenshots.ts#pngSize` | A value in, a value out; the file starts no app. |
| feeds a work item's events to the pane its creation named, | function now | logic | `apps/desktop/test/screenshots.ts#createdPane` | A value in, a value out; the file starts no app. |

`apps/desktop/test/screenshots.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| writes a PNG file of the window's size for each view, in each | running system | app | - | The screenshot run; it runs only under its variable. |

`apps/desktop/test/shared-github-dialog.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| reads the mark as absent and sets it once at the confirmed | running system | app | - | The dialog's search through the window, the daemon and a stand-in `gh`. |

`apps/desktop/test/slowed-page.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| is the slowed setting where the variable holds 1, and none | function now | logic | `apps/desktop/test/slowed-page.ts#runRate`, `apps/desktop/test/slowed-page.ts#slowingOf` | A decision from the environment's values. |
| runs each animation frame's callbacks 150 ms late, cancels a | running system | app | - | The page of a started app, slowed or at its own speed. |
| slows the document a reload loads as it slowed the first | running system | app | - | The page of a started app, slowed or at its own speed. |
| runs the page at its own speed: the page's own | running system | app | - | The page of a started app, slowed or at its own speed. |

`apps/desktop/test/terminal-basics.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| has a menu that leaves the page its keys, and closes the window | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| opens no window the page asks for | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| stays on its own page where the page asks to leave, and loads | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| does nothing on Command+W where no pane is in front, and keeps | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| closes a shell pane at the first press of its "×", and asks | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| closes the pane in front on Command+W, puts the other pane in | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| asks before a pane whose session is working closes, and closes | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| names where the keyboard was in the failure of a read of it, | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| names the pane by its tab's label, and closes the dialog where | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| sends a line feed for Shift+Enter, and what the terminal sends | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| types the path of a file dropped on a pane, gives that pane the | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| types two dropped files' paths into the pane that took the | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| types nothing, not an empty paste either, where the one file | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| takes no drag that carries a text and no file | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| types nothing where a file is dropped outside a pane | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| shows a row for each stage under the editor in the Settings | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| closes the Settings dialog at the daemon's answers to a Save | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| shows the menus of each stage's lowest and highest beside its | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| sends Control+A, Control+E and Control+U for the left arrow, | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |
| pastes the path of the file the main process writes for an | running system | app | - | A terminal pane in the window: what it draws, keys, focus and its process. |

`apps/desktop/test/theme-controls.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| opens a first run in Night watch, in the dark appearance, on | running system | app | - | The theme and the appearance through the window, main's kept choice and the page's layout. |
| follows a choice of theme and a choice of appearance at once, | running system | app | - | The theme and the appearance through the window, main's kept choice and the page's layout. |
| opens the next page in the saved choice before its module runs, | running system | app | - | The theme and the appearance through the window, main's kept choice and the page's layout. |
| draws a line of the inbox, a row of a list of records, a | running system | app | - | The theme and the appearance through the window, main's kept choice and the page's layout. |
| draws a path the setup could not copy whole, and under it the | running system | app | - | The theme and the appearance through the window, main's kept choice and the page's layout. |
| draws each state's mark in the shapes and the fill the theme in | running system | app | - | The theme and the appearance through the window, main's kept choice and the page's layout. |
| adds an account at one press of Add an account, with no field | running system | app | - | The theme and the appearance through the window, main's kept choice and the page's layout. |
| gives the record of an account's row the row's whole width, so | running system | app | - | The theme and the appearance through the window, main's kept choice and the page's layout. |
| starts no second sign-in from the dialog while one it started | running system | app | - | The theme and the appearance through the window, main's kept choice and the page's layout. |
| says in the dialog's refusal line why an add left no account | running system | app | - | The theme and the appearance through the window, main's kept choice and the page's layout. |
| opens the rename field of an account whose Rename button is | running system | app | - | The theme and the appearance through the window, main's kept choice and the page's layout. |

`apps/desktop/test/work-item-form-choice.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| asks at a pick of one issue where no choice is remembered: Open | running system | app | - | An arm through the window, main's file `create-choice.json` and the daemon. `view-create-choice.test.ts` and `create-choice.test.ts` hold the decisions as calls. |
| keeps nothing where Create is pressed with the box unchecked: | running system | app | - | An arm through the window, main's file `create-choice.json` and the daemon. `view-create-choice.test.ts` and `create-choice.test.ts` hold the decisions as calls. |
| keeps the choice Open holds where the box is checked at Create, | running system | app | - | An arm through the window, main's file `create-choice.json` and the daemon. `view-create-choice.test.ts` and `create-choice.test.ts` hold the decisions as calls. |
| stands on a remembered hand-over with its sentence and the | running system | app | - | An arm through the window, main's file `create-choice.json` and the daemon. `view-create-choice.test.ts` and `create-choice.test.ts` hold the decisions as calls. |
| stands no question, no box and no remembered sentence for no | running system | app | - | An arm through the window, main's file `create-choice.json` and the daemon. `view-create-choice.test.ts` and `create-choice.test.ts` hold the decisions as calls. |
| creates the work item and says in the status line that the | running system | app | - | An arm through the window, main's file `create-choice.json` and the daemon. `view-create-choice.test.ts` and `create-choice.test.ts` hold the decisions as calls. |
| shows the remembered choice in Settings between the editor and | running system | app | - | An arm through the window, main's file `create-choice.json` and the daemon. `view-create-choice.test.ts` and `create-choice.test.ts` hold the decisions as calls. |
| stands on \"Ask each time\" for a choice that is no option, and | running system | app | - | An arm through the window, main's file `create-choice.json` and the daemon. `view-create-choice.test.ts` and `create-choice.test.ts` hold the decisions as calls. |
| says in the dialog's refusal line that the choice could not be | running system | app | - | An arm through the window, main's file `create-choice.json` and the daemon. `view-create-choice.test.ts` and `create-choice.test.ts` hold the decisions as calls. |
| says that the choice could not be kept where the base's fetch is under way at Create and answers after the | after a split | app | `apps/desktop/src/renderer/form.ts#createWorkItem` | The status line's sentence is composed inside the unit that sends the creation and keeps the choice. Until a split, the case waits out the 10 s the daemon gives the remote. |
| says that the choice could not be kept where the base's fetch is under way at Create and answers before the | after a split | app | `apps/desktop/src/renderer/form.ts#createWorkItem` | The status line's sentence is composed inside the unit that sends the creation and keeps the choice. Until a split, the case waits out the 10 s the daemon gives the remote. |

`apps/desktop/test/work-item-form.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| offers a generated name, and shows the branch it gives, the | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| fetches the remote's branch the menu holds, and says the commit | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| shows the branch of a name as it is typed, and asks the remote | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| creates a work item named by the generated name, from the base | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| checks out a local branch the person picked, says so under the | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| opens again on the same repository with the default base, and | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| shows the plan of a name typed in a form opened again before | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| lists the open issues once the Issue field has the focus and | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| reads a number the list does not hold and offers it, closed, | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| adds an issue to the pick at ⌘Return and at a ⌘ press, takes | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| asks in Open once one issue is picked and, once Nothing: Owlery | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| searches GitHub for the words typed once the typing pauses, | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| says under the field why a search was refused, and searches the | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| says under the field that gh is not logged in, with List again, | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| is left at rest by the hook after a case that failed with the | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| keeps the Issue field's list where the person scrolled it when | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| names the repository's setup before the creation and creates | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| offers the route and where its run ends on a repository on the | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| says that a branch could not be fetched and since when the | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| creates while the fetch is under way, and says in the status | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |
| answers Browse with no folder in the background, and opens no | running system | app | - | The form through the window, the daemon and a repository. The case that creates while the fetch is under way waits out the 10 s the daemon gives the remote, which is its fact. |

`apps/desktop/test/work-item-menu.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| opens a work item's menu at a press of the right button on its | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| keeps the keyboard in the menu after a press inside it on no | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| opens the menu at the same press on a line of the inbox, and at | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| opens the menu of the selected line at the key M where the | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| opens the menu of the line the keyboard is on at F10 with | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| opens the Open in submenu at ArrowRight, at Enter and at Space | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| opens the submenu when the pointer comes onto Open in, keeps it | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| closes the submenu and the menu at a press of the submenu's | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| draws the submenu inside the window and to the left of the menu | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| pins a work item from its menu: its line carries the mark and | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| mutes a work item's notifications from its menu: its line | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| renames a work item in the rename dialog: an empty name is | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| renames the branch too where the dialog's choice is taken, and | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| holds no button that adds a repository, and says on hover what | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| opens a repository's menu at a press of the right button on its | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| gives every button that shows an icon or a mark alone, and | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| changes a work item's route from Route… of its menu: the dialog | running system | app | - | The work item's menus through the window, the pointer and the daemon. |
| holds no Copy branch name in the menu of a work item with no | running system | app | - | The work item's menus through the window, the pointer and the daemon. |

**G9. The places that name a file this work changes (executed).** At HEAD `49557fb5`, `git grep -l -e tests-reading.test -e launcher-list.test -e korean-input.test -e keep-awake.test -e launch.test -e memory.test -e slowed-page.test -- . ':!agentory' ':!CHANGELOG.md'` gives these kinds of line.

| Kind of line | Where | What this work owes it |
|---|---|---|
| A declared reader of a path | `scripts/suite-reads.mjs`, in `SUITE_READERS`, `PATH_READERS` and `WALK_READERS` | A test file that reads a path of this repository is declared there, and `apps/desktop/test/reach-guard.test.ts` refuses one that is not. A case that moves with such a read takes its declaration with it. |
| A script that runs one file under a variable | `apps/desktop/package.json`, the scripts `korean:typed`, `measure:memory` and `measure:launch` | Each named file keeps its name and the cases that run under the variable (*Scope* item 4). |
| A `check:` line | `docs/architecture.md`, `docs/roadmap.md`, `docs/testing.md` and `docs/iadd.md`, each with its `.ko.md` edition | No named file is removed. `## Rule changes` moves the line of `docs/architecture.md` *Overall layout*, and of its `.ko.md` edition, whose rule's cases move. |
| A comment or a title that names the file | `apps/desktop/test/launch.ts`, `memory.ts`, `slowed-page.ts`, `apps/desktop/scripts/test-in-electron.mjs` | A comment that names where a moved case stands is rewritten in the commit that moves it. |
| A measurement | `apps/desktop/measurements/built-app-launch.md` | Nothing: it is a dated record. |

**G10. The plan's structural assumptions (read; one unverified).**

- A `logic` file may read files and may import a module that imports `node:child_process`: `apps/desktop/test/process-guard.ts` makes each starter of that module throw when it is called, and refuses nothing else (read). So a case that calls a unit of `apps/desktop/test/launch.ts`, `memory.ts`, `korean-pane.ts` or `slowed-page.ts` and starts nothing can stand in `logic`.
- `launcherWords` loads vitest's reader of its command line, `vitest/node`, for words without `--all`. That this load runs inside a `logic` file's worker within the 5 s budget is **unverified**: no probe ran it. `plan.md` *Alternatives considered* leaves the layer of those calls to the build where it does not.
- For #1020, as read at `ea53547d`: `apps/desktop/test/chain-run.ts#standing` starts a `Daemon` in the case's process and no built app, so the two groups of `daemon-restart.test.ts` that use it alone can stand in a `pty` file (read). The group that starts `dist/daemon.js` needs the build, which `buildApp` makes and which throws outside the built-app layer, so it stays.
- For #1020, as read at `ea53547d`: `daemon-reads-records.test.ts` and `daemon-route-commit.test.ts` are `pty` files of 305 and 568 lines (executed: `head -1`, `wc -l`), and the first is already named by the `check:` line of the rule the moved group pins.

## Scope

In:

1. **Each case of a built-app file from which a case moves, and of each `process` file the phase changes, but the files #1020 takes (Out), is sorted by its body; each case of a built-app file whose cases all stay as G8 sorts them, and each other `process` file of G6's table, but #1020's, is sorted by each case's title and by what each body and its groups' hooks start; and the sorting record is written (H1).** The sort is one of `function now`, `after a split` and `running system`, as G8 of work item (1)'s design defines them. A built-app file, and a `process` file the phase changes, has a table of its cases, and the record says how far the cases of the built-app files whose cases all stay were read. A `process` file of G6's table has one row in a table of the files left, and the row names how far the file was read. The read of the bodies of those built-app files and of those `process` files is #1020's (Out). G6, G7 and G8 are the frame's sort, and the phase's record stands over them. The `process` files G6 names as under a second are left unread.
2. **`apps/desktop/test/tests-reading.test.ts` starts its command over this repository once for the paths its cases share, and no longer once for each path.** The cases G7 sorts `running system` read runs of the command that the file makes once. The paths whose answer must name no built-app file keep a run apart, and so does the path that names nothing. The two cases G7 sorts `function now` on `readersReached` become calls of it in the one process the file already starts for that unit, and a path under a walked folder joins a shared run, so the command end to end still prints a reader of `WALK_READERS`. A case keeps a run of its own where a shared run would let another path's reader answer for its path (acceptance row 2).
3. **The launcher's reading of its words becomes calls of `launcherWords` in `apps/desktop/test/launcher-words.test.ts`, a new file of the layer `logic`.** `launcher-list.test.ts` keeps one start of the launcher for the words refused, one for the words taken, and the run in Electron over a tree of the case's own. The case over the scripts of `apps/desktop/package.json` moves whole.
4. **Each case of a built-app file that opens no window leaves the file, as G8 sorts it.**
   - The groups of `launch.test.ts`, `memory.test.ts` and `korean-input.test.ts` that run without the app, and the first group of `slowed-page.test.ts`, move to files of the layer G8 gives each case. Each of the four files keeps its name, and `launch.test.ts`, `memory.test.ts` and `korean-input.test.ts` keep the cases that run under their variable, so the scripts of G9 run what they ran.
   - `keep-awake.test.ts` keeps the group in the built app. The case of `wantsAwake` moves to `apps/desktop/test/keep-awake-wants.test.ts`, of the layer `logic`, and the group of the hold to `apps/desktop/test/keep-awake-hold.test.ts`, of the layer `process`. `## Rule changes` names both files.
5. **A moved case asserts what it asserted.** A move changes where a case stands and what it starts, and no expected value.
6. **Phase 1 measures the files it changed, alone, before and after (H2).** G5 gives the figure each is expected to reach.

Out:

- **What #1020 takes**, by the owner's decision of 2026-12-07 (`plan.md` *Judgments of the run*): the `process` and built-app files #869, #67, #619 and work items (2) and (3) change or add, each sorted at its body after its squash merge, but `screenshots.test.ts`, which #67 changed and phase 1 sorts at HEAD by the method *Scope* item 1 names. They are `chain-command-stages.test.ts` with the duplicate G7 finds in it, `chain-command.test.ts`, `chain-command-comments.test.ts`, `chain-command-inspection-reads.test.ts`, `record-blocks.test.ts`, `role-bundle.test.ts`, `pull-request.test.ts`, `suite-turn.test.ts`, `installed-electron.test.ts`, `screenshot-command.test.ts`, `open-pull-request-view.test.ts`, `open-pull-request-way-back-view.test.ts`, `merge-pull-request-view.test.ts`, `merge-pull-request-way-back-view.test.ts`, `records-dialog.test.ts`, and `daemon-restart.test.ts` with the two groups G8 moves to `daemon-reads-records.test.ts` and `daemon-route-commit.test.ts`, each under `apps/desktop/test/`, and each `process` or built-app file work items (2) and (3) add. This frame's rows on them in G5 (at `be21e527`), G7, G8 and G10, and the rows of `plan.md` *Alternatives considered* on the groups of `daemon-restart.test.ts` and on a world for each stage, are #1020's grounds, and phase 1 builds none of them.
- **The read of the body of each case of the `process` files of G6's table and of the built-app files whose cases all stay as G8 sorts them**, which phase 1 sorts by the method *Scope* item 1 names. It is #1020's, by the owner's decisions of 2026-12-08 (`plan.md` *Judgments of the run*). Its reader is work item (4)'s frame, which #1020 holds. For the `process` files, G3 gives what the read could still find. For the built-app files, it could find a case G8 sorts `running system` whose fact is a decision `after a split`, as G8's two rows of `work-item-form-choice.test.ts` are, or a case whose group's hooks start the app for a fact that needs no window.
- **Any change to `apps/desktop/src` and to the scripts under `apps/desktop/scripts` and `scripts`, but the declarations of `scripts/suite-reads.mjs`** (G9). Work item (1)'s cut keeps this item to tests.
- **The waits on a limit the product ships with** (G4): the 10 s the daemon gives a remote, in three cases, and the window's `ANSWER_WAIT_MS`, in one. They are about 56 s of the built-app layer, each is the fact of its case, and a shorter one needs a way into the source to set the limit. The two cases G8 sorts `after a split` are work item (4)'s. The orchestrator files the rest.
- **A `process` file whose cases start nothing and whose whole time is under a second**, such as `claude-launch.test.ts` and `decision-record-text.test.ts` (G6). Its first line could read `// layer: logic`, which saves no time and is the change of label the owner's words rule out.
- **A world for each stage of the chain command's files.** `plan.md` *Alternatives considered* gives the row.
- **The `pty` files**, which are work items (2) and (3)'s, and #1020's for the groups of `daemon-restart.test.ts`.
- **A whole run of the suite after the work**, which is work item (6)'s, and the dead and useless cases by G12's methods, which are its close. This work names a duplicate where the sort meets one.
- **A rule of `docs/testing.md`.** The rule this work applies is work item (1)'s.

## What the daemon could do beyond the issue

- The daemon sees each run of a test file on the machine with its time. It could keep, for each file, the time of each case that starts a command, and name a file that starts the same command more than once with words that differ only in a path. That is the shape of `tests-reading.test.ts`, which no time of a whole file shows.
- The daemon reads each phase's commit. It could name a case added to a built-app file whose body calls no method of `BuiltApp`, at the commit that adds it, which is the kind of case *Scope* item 4 moves.
- The daemon holds each product limit a built-app case waits out, as G4 lists them from a measurement a person wrote. It could list, from a run's case times, each case whose time is a whole multiple of a constant of the source, so the waits on limits are read at each run and not once a release.

## User scenarios & acceptance *(mandatory)*

| Scenario | Given / When / Then | Verifiable how |
|---|---|---|
| 1. Every case and file sorted | Given a file of *Scope* item 1 at a phase's head, when the phase closes, then its record holds a row for each case of a built-app file and of a `process` file the phase changed, each with one of the three sorts and a `Stands in`, and a row for each `process` file it read and left, which names how far the file was read. | The proofer reads each record against the files at the phase's commit. |
| 2. A moved case holds its fact | Given a case this work moves or turns into a call, then it asserts each value it asserted before, and it fails where the unit's answer for its own input changes. For a case of `tests-reading.test.ts`, a declared reader taken out of `scripts/suite-reads.mjs` for the case's path fails that case. | The file runs green alone; the round reads each moved case against the body it had at the phase's base. |
| 3. Each arm keeps a start | Given `tests-reading.test.ts` and `launcher-list.test.ts` after the work, then each still starts its command for an input taken and for an input refused, and reads what the command prints and its exit code. | The rows `running system` of each file's record, and that file's run. |
| 4. A light case starts nothing heavier than its layer | Given a moved case, when its file runs, then a `logic` case starts no process, and a `process` case no daemon, pane or pty. | The layers' guards throw otherwise (`docs/testing.md` *The layers*), in each file's run. |
| 5. The scripts run what they ran | Given `korean:typed`, `measure:memory` and `measure:launch` of `apps/desktop/package.json`, then each names a file that stands and that holds the cases its variable runs. | The proofer reads the three scripts against the three files; no agent runs them, because each needs a person or a machine left idle. |
| 6. Each file within its budget | Given a file the work adds or grows, when it runs alone, then it takes no more than its layer's budget. | `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop` (H2). |
| 7. Each file within its size, and each read declared | Given a test file the work adds or grows, then it holds no more than 1,000 lines, and a path of this repository it reads is declared in `scripts/suite-reads.mjs`. | `node scripts/file-sizes.mjs` through the broad gate, `node scripts/file-sizes-notice.mjs --grew <base>` that each proofer judges, and `apps/desktop/test/reach-guard.test.ts`. |
| 8. No source change | Given the branch at each phase's commit, then `git diff --stat <base> -- apps/desktop/src` prints nothing, `<base>` being the commit the branch was cut at merged with the base taken since. | The command, in each phase's record. |
| 9. A run interrupted or beside another | Given a run of a changed file that is interrupted, or two runs at once, then each run reads only folders of its own, as before: a run of the command a file shares is made in that file's own process and kept in memory. | The round reads that no shared run is written to a path two runs share. |

## Data & interfaces

| # | Handover | Read by |
|---|---|---|
| H1 | **Phase 1's sorting record**, in `trail/phases/phase-N.md` under `## What this phase found`. For each built-app file, and each `process` file the phase changed: one table in the form H3 of work item (1)'s design fixes, headed by the file's path in backticks, with the columns `Case`, `Sort`, `Stands in`, `Function or tangle` and `Grounds` in that order. A moved case's *Grounds* names the file it stands in. The record says how far the cases of the built-app files whose cases all stay were read (*Scope* item 1). For the `process` files the phase read and left: one table with the columns `File` and `Grounds` in that order, a row for each, whose *Grounds* names how far the file was read (*Scope* item 1). A row that departs from G6, G7 or G8 says so in its *Grounds*. | The framer of work item (4), which takes the rows `after a split`, and under #1020 the read of the bodies of the `process` files left and of the built-app files whose cases all stay (*Scope*, Out); work item (6), which measures; each round's proofer and the inspector. |
| H2 | **Each changed file's time alone, before and after**, in the same record under the same heading: one table with the columns `File`, `Before, s`, `After, s`, `Ratio` and `Expected ratio` in that order. It holds each file the phase changed and each file it added, with `-` for a time a file did not have. `Before` is read at the phase's base and `After` at its last commit, each with `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, and each time is the reporter's line of that run. Below the table, the commits, and the 1-minute load (`sysctl -n vm.loadavg`) before and after each run. `Expected ratio` is G5's, and `-` for a file G5 does not name. | Work item (6), whose measured run reads the files against these times; each round's proofer and the inspector; the owner. |

## Rule changes

- change
  file: docs/architecture.md
  section: Overall layout
  from: check: apps/desktop/test/keep-awake.test.ts apps/desktop/test/daemon-machine-awake.test.ts
  to: check: apps/desktop/test/keep-awake.test.ts apps/desktop/test/keep-awake-wants.test.ts apps/desktop/test/keep-awake-hold.test.ts apps/desktop/test/daemon-machine-awake.test.ts
- change
  file: docs/architecture.ko.md
  section: 전체 구성
  from: check: apps/desktop/test/keep-awake.test.ts apps/desktop/test/daemon-machine-awake.test.ts
  to: check: apps/desktop/test/keep-awake.test.ts apps/desktop/test/keep-awake-wants.test.ts apps/desktop/test/keep-awake-hold.test.ts apps/desktop/test/daemon-machine-awake.test.ts

## Removes

| Removes | Coordinate | Where it lands, or why it can go |
|---|---|---|
| The starts of the command for one path each | `apps/desktop/test/tests-reading.test.ts` | The runs the file makes once, and the calls of `readersReached` (*Scope* item 2). |
| The starts of the launcher for each list of words and each script | `apps/desktop/test/launcher-list.test.ts` | `apps/desktop/test/launcher-words.test.ts` (*Scope* item 3). |
| The cases with no window, from their built-app files | `apps/desktop/test/launch.test.ts`, `memory.test.ts`, `korean-input.test.ts`, `slowed-page.test.ts`, `keep-awake.test.ts` and `running-case.test.ts`, each under `apps/desktop/test/` | The file each row of H1 names. Each removal is confirmed against that row. |

Framed 2026-12-07 by framer, before the build.
