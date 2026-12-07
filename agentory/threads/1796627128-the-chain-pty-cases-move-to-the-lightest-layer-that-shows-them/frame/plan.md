# Implementation Plan: the chain's pty cases move to the lightest layer that shows them

## Technical context

The tree as read at `6db14255`.

- The fifteen files `apps/desktop/test/chain-*.test.ts` of the layer `pty` that `frame/design.md` G9 sorts, and the helpers they share: `apps/desktop/test/chain-run.ts`, `chain-roles.ts` and `chain-work-item.ts`. A world past `built` is built by a daemon (`frame/design.md` G3).
- The units the moved cases call, under `apps/desktop/src/daemon/`: the stage functions of `build-stages.ts`, `stage-records.ts` and `stages-before-build.ts`, which run with no daemon (G4); `chain/standing.ts`, `chain/step.ts`, `chain/answers.ts`, `chain/judgments.ts`, `chain/says.ts`, `chain/store.ts`, `chain/pull-request.ts`, `chain/skeletons.ts`; `inspection-records.ts`, `gate-outcome.ts`, `gate-checks.ts`, `machine-turns.ts`, `stage-models.ts`, `worktree-stands.ts`, `workflow-choice.ts`, `agent-definition.ts`, `inspector-repository.ts`, `accepted-inspectors.ts`, `github.ts` and `pull-request-send.ts`. None of them changes.
- The light files that take cases, and their lines (G5); `apps/desktop/test/chain-command-run.ts`, which runs the chain command in a case's process (G4).
- `docs/testing.md` and `docs/architecture.md` *Overall layout*, as `frame/design.md` *Grounding* gives their clauses.

## Alternatives considered

| Approach | Failure scenario | Verdict |
|---|---|---|
| A decision a unit makes over a repository moves to `process`, on a world's copy, and only a decision made from values moves to `logic` | A `process` case costs a world's copy and git's processes, so it is slower than a `logic` one. | chosen: the spawn says `logic`, and the rule G1 of `frame/design.md` applies places a decision over a repository in `process`. A `standingOf` or a stage function reads git, and a case that fed it a standing built by hand would test the derivation and not the read. |
| Every moved case goes to `logic`, its standing or its records built by hand as values | A case of a read from git asserts a value the case itself wrote, and a change in how the unit reads git passes it. | rejected |
| Phase 1 takes the files neither #869 nor #67 changes now; phase 2 takes the rest after both merge, by merging the base | Phase 2 waits on two other work items, and the pull request waits with it. | chosen: phase 1 builds on files no other branch changes, and phase 2 sorts each case #869 rewrites or adds at the body that merges (*Overlap with the release*). |
| One phase over the fifteen files now, and #869 and #67 rebuild their cases on the moved ones | #869 rewrites the cases of its fix pass in `chain-judgments.test.ts` and adds cases to `chain-start.test.ts`; a move made first sorts the bodies #869 replaces, and #869's rounds meet the move. | rejected |
| One phase over the fifteen files after both merge | Seven files no other branch changes wait for two other work items. | rejected |
| Each moved case stands in the test file of the module whose unit it calls, in a new file along that module where none of its layer stands (`frame/design.md` *Scope* item 3) | Six new files. | chosen: `docs/architecture.md` *Overall layout* places a test file along the source file its cases read, and a file holds one layer. |
| The moved `process` cases go to `apps/desktop/test/chain-command-stages.test.ts`, which already calls the stage functions through the chain command | That file's subject is the chain command, it took 92.6 s in G1 of work item (1)'s design, and a case of a stage function would read through a second driver. | rejected |
| Keep the fifteen `pty` files, with their worlds and their helpers, and take out the cases a call shows | The files keep the daemon's start and their worlds for the cases that stay. | chosen: the premise that keeps them is that the order of the daemon's effects and one case end to end for each arm of a stage are shown only by a running daemon, which `docs/testing.md` *A case that only reads an input is a call* and the rule G1 applies both state. G9 sorts those cases `running system`. |
| Replace the `pty` files: drive every case through the chain command in `process`, and delete the `pty` files | The daemon's order of effects across clients, sessions, timers and its close, and each stage end to end through the daemon, are then tested nowhere, and the daemon that runs is not the one the suite runs. | rejected |
| A `process` case reaches its stage's records through the chain command in its own process, or by committing the records it reads, and never through `stageWorld` past `built` | A world built by the command can differ from the one the daemon's chain builds where the two drivers part. | chosen: `stageWorld` past `built` starts a daemon (`frame/design.md` G3), and both drivers call the same stage functions (G4). |
| Keep in `pty` each case that needs a world past `built` | Those cases keep the daemon's time, which is most of what `frame/design.md` G7 expects to save in `chain-inspection.test.ts`. | rejected |
| The time a stage spends re-reading the whole standing from git goes to work item (4), which splits the standing's reads from its derivation (`frame/design.md` G6) | The kept `pty` cases still pay that re-read until (4) merges. | chosen: the time is spent in `apps/desktop/src`, which work item (1)'s cut keeps out of this item. |
| A stand-in for `standingOf` in the `pty` cases, which caches the standing between stages | The daemon the case runs is not the daemon that runs, and a stage that misreads a moved head passes. | rejected |
| Change `standingOf` in this item | The cut keeps `apps/desktop/src` out of this item, and #869 changes the units around it. | rejected |
| `frameMarkOf` and `batchAtFrame` get a `logic` file of their own, `apps/desktop/test/frame-batch.test.ts`, beside the `process` file of their module | Two test files read one module. | chosen: the two read text alone (G4), and a file holds one layer, so their cases in the `process` file would run at a heavier layer than they need. |
| The cases of `frameMarkOf` and `batchAtFrame` go to `apps/desktop/test/stages-before-build.test.ts` | They run at `process` for no reason their fact gives. | rejected |
| The file a moved case stands in where the file G9 names would pass 1,000 lines, such as `chain.test.ts`, at 806 lines (G5) | | left to the build: no other person, program or later phase breaks on either file. `scripts/file-sizes.mjs` refuses a file past 1,000 lines in the broad gate, and each proofer judges a file the change grew past 800 with `node scripts/file-sizes-notice.mjs --grew <base>`. |
| How each `process` case builds its world: the chain command, or records committed with `chain-roles.ts`'s builders | | left to the build: no other person, program or later phase breaks on either way. Acceptance rows 2 and 3 hold the case whichever way it builds its world. |
| The sort of a case whose body overturns its row of `frame/design.md` G9 | | left to the build: the proofer and the inspector stand on what the build takes, and read it in `trail/phases/phase-N.md` under `## What this phase found`, the record H1 states. |
| A helper of a `pty` file that no case reads once the cases move | | left to the build: no other person, program or later phase breaks on either way; the lint refuses an unused name. |

## Phases

| Phase | Stands on | Delivers | Verified by | Status |
|---|---|---|---|---|
| 1 | nothing | The chain files that neither #869 nor #67 changes are sorted, and their cases a function shows move to light files: `chain-build`, `chain-frame`, `chain-handover-models`, `chain-inspection`, `chain-judgments-route`, `chain-route-change` and `chain-start-stopped`. *Scope* items 1 to 6; H1 and H2 for those files and the light files they grow. | In `apps/desktop`: `node scripts/test-in-electron.mjs test/<file>` for each file the phase changed and each file `node apps/desktop/scripts/tests-reading.mjs <paths>` lists for the paths it changed, in the launcher's turn; `pnpm run typecheck`. Acceptance rows 1 to 7, each run on the files themselves: row 5 by `git diff --stat <base> -- apps/desktop/src`, row 6 by each light file run alone, row 7 by `node scripts/file-sizes-notice.mjs --grew <base>`. | `428b158a` |
| 2 | H1 | The chain files that #869 or #67 changes are sorted and their cases moved, at the head that holds both after their squash merges into `release/v0.5.0`, taken by merging the base: `chain-gate`, `chain-handover`, `chain-handover-cut`, `chain-handover-pane`, `chain-judgments`, `chain-pull-request`, `chain-start` and `chain-workflow`. Each case #869 rewrote or added is sorted at its merged body. *Scope* items 1 to 6; H1 and H2 for those files and the light files they grow. | The same commands as phase 1, over the files phase 2 changed. | |

## Overlap with the release

| Work item | Where both change | Merges first | Grounds |
|---|---|---|---|
| #1011, work item (1), on `test/1011-the-suite-tests-nearly-everything-through-a-running-daemon-or-app`, read at `29a5a220` on 2026-12-07 | No file: its diff from `6db14255`'s merge base changes the gate's scripts, five test files of the gate and its frame (executed: `git diff --stat`). This work applies the rule its design adds to `docs/testing.md` *The layers* and writes its H3. | #1011, work item (1) | This work stands on its rule and its form, which merge with the design that states them, and nothing of this work reaches its files. |
| #869, on `feat/869-a-fix-pass-writes-its-close-blocks-into-the-round-record-by-hand`, read at `50567f78` on 2026-12-07, with no pull request | `apps/desktop/test/chain-judgments.test.ts` (the cases of the fix pass held to its record, rewritten, and new cases), `chain-start.test.ts` (the case that reads a round record as the head holds it, and a new case), `chain-gate.test.ts`, `chain-handover.test.ts`, `chain-handover-cut.test.ts`, `chain-handover-pane.test.ts`, `chain-workflow.test.ts`, `chain.test.ts`, `chain-answers.test.ts`, `chain-roles.ts` and `chain-work-item.ts`; the units the moved cases call in `build-stages.ts`, `chain/answers.ts`, `chain/step.ts` and `chain/settlement.ts` (executed: `git diff --stat` and `git show origin/<branch>:<path>`). | #869 | It is in its rounds and ahead of this work, and its cases are the ones phase 2 would otherwise sort at bodies #869 replaces. Phase 1 grows `chain.test.ts`, which #869 changes too, and the merge of the base resolves that in phase 2. |
| #67, on `feat/67-nothing-in-the-app-merges-a-pull-request-nor-stops-a-merge-while-the-inspection-is-lapsed`, read at `6e284cc9` on 2026-12-07, with no pull request | `apps/desktop/test/chain-run.ts` (a docstring) and `chain-pull-request.test.ts` (the `pr view` fields one case expects) (executed: `git diff --stat` and `git show`). | #67 | It has run three rounds, and its change is a line of a case that phase 2 sorts; phase 2 takes it by merging the base. |

Work items (3) to (6) of #1011 have no branch on 2026-12-07 (executed: `git branch -r` after `git fetch --all --prune`), and each follows this work in the order work item (1)'s `plan.md` *Alternatives considered* gives.

## Operational impact

None. The work changes test files only, and adds no dependency, variable or migration.

## Judgments of the run

| Date | Judgment | Grounds | Judged against |
|---|---|---|---|
| 2026-12-07 | Where the eight `function now` cases of `chain-inspection.test.ts` that phase 1 left in `pty` go: into this work item, before phase 2, by the same crafter, which gives `apps/desktop/test/chain-roles.ts` or the chain command's world the records each needs and moves each case to calls | Keeping them in `pty` is the row *Alternatives considered* rejects, "Keep in `pty` each case that needs a world past `built`"; they hold the larger part of the gap between the file's ratio after phase 1, 0.65, and G7's 0.30 (`trail/phases/phase-1.md` H2); `chain-inspection.test.ts` is no file #869 or #67 changes, so nothing waits for their merges; and the owner asked on 2026-12-07 that the cases be made lighter in fact ("단순히 가벼운 라벨을붙이는게아니라 정말 가볍게 바꾸는거지?") | `frame/plan.md` *Alternatives considered*; `gaps.md` *Not done* |
