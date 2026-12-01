# Phase 2: 1796100365-the-daemons-other-modules-stand-past-1000-lines

## What this phase found

**The frame holds against the tree.** At `1086aa48`, `apps/desktop/src/daemon/stage-records.ts` stood at 1,185 lines, as `frame/design.md` *Grounding* gives it at `39d33ea2`. Over the module at `1086aa48`, `grep -nE '^(let|var) '` and `grep -nE 'from "\./daemon"'` each printed nothing. Its three module-level constants, `AT_ONCE`, `ANSWERERS` and `QUESTION_COLUMNS`, are read inside functions alone, `AT_ONCE` as the default value of a parameter. So each unit moved whole.

**The cut, taken from the `left to the build` row on which unit goes to which module.** The module splits into four files, one subject of `frame/design.md` *Scope* item 2 each:

- `apps/desktop/src/daemon/stage-commit.ts`, 105 lines: the commit of a stage's records and the checks of the worktree before it. It holds `Place`, `RecordChange`, `InTurn`, `AT_ONCE`, `commitRecords`, `noChangeOutside` and `looseOutside`.
- `apps/desktop/src/daemon/stages-before-build.ts`, 564 lines: the steps before the build. It holds the batch (`holdsBatch`, the three `*_NO_BATCH` grounds, `recordNoBatch`, `ANSWERERS`, `QUESTION_COLUMNS`, `cellsOf`, `personRows`, `batchAtFrame`), the work item's directory and issue (`declaredDirectory`, `newDirectory`, `recordIssue`), the orchestrator's judgment of a route (`routeStage`, `modelsAsked`, `recordRouteJudgment`) and the frame (`frameFolder`, `outsideFrame`, `frameStage`, `frameMarkOf`, `reframeStage`, `recordFrame`).
- `apps/desktop/src/daemon/build-stages.ts`, 434 lines: the build stage, the review round and the fix pass, with the heavy runs they are handed. It holds `Lists`, `stageRecorded`, `runsSince`, `heavyRunsOf`, `isFileIn`, `notTheBuilds`, `looseRecords`, `phaseCommits`, `buildStage`, `recordBuild`, `roundStage`, `recordRound`, `fixPassCommitted`, `fixPassStage` and `recordFixPass`.
- `apps/desktop/src/daemon/stage-records.ts`, 215 lines, at the old path: the run of the broad gate and the inspection. It keeps `gateOwed`, `recordGate`, `inspectionStage` and `recordVerdict`, and exports again, by name, each name that moved.

The grounds are the module's own calls. Every other subject calls `commitRecords` and takes `AT_ONCE` as the default of its `InTurn`. The build, the round, the fix pass and the inspection call `noChangeOutside`, and the gate calls `looseOutside`. If the old path held the commit, each new module would import it from the old path while the old path re-exported their names, which is an import cycle. `frame/design.md` *User scenarios* S5 names a cycle as the failure the typecheck does not catch. No other subject reads the gate and the inspection, so that subject stays at the old path. The import graph is `stage-records.ts` to the three new modules, `stages-before-build.ts` and `build-stages.ts` to `stage-commit.ts`, and `stage-commit.ts` to none of them. `Lists` moved with the heavy runs, because only `heavyRunsOf`, `buildStage` and `fixPassStage` take it. `holdsBatch` moved with the steps before the build, because only the batch, `recordIssue`, `modelsAsked` and `recordRouteJudgment` read it. Judged against `frame/plan.md` *Alternatives considered*, the row on units moving whole, and `frame/design.md` *Scope* item 2.

`stages-before-build.ts` stands past the 500 lines the files aim at and below 800, with one subject, the steps before the build. Cutting the frame away from the batch would leave `recordFrame` importing `batchAtFrame` from a sibling for a subject the design names as one.

**Names, from the `left to the build` row on the names and folders of new files.** Each new file stands in the flat folder `src/daemon` and is named for its subject: `stage-commit.ts` for the commit of a stage's records, `stages-before-build.ts` for the steps before the build, and `build-stages.ts` for the stages that build and read the build.

**The re-exports, from the `left to the build` row on their form.** `stage-records.ts` re-exports by name, with `type` before each type, as phase 1 did, because `isolatedModules` holds in `apps/desktop/tsconfig.json`. A whole-module re-export of `stage-commit.ts` would also export `AT_ONCE`, which the old path does not export at the base.

**No test file changed.** *Scope* item 2 splits no test file, and the test files that import `stage-records.ts` keep importing the old path (H1). `git diff --name-only 1086aa48 6a0f2b81` names the four source files alone.

**Scope item 9, the citations inside the files this phase splits.** Ten docstring lines now name the module that defines the unit they cite. Four named a unit of `decision-record.ts` that phase 1 moved to `decision-record-text.ts` (`withNoBatch` twice, `withBatchQuestion`, `withStep`). Two named `decision-record.ts#routeRows`, which now stands in `routing-declaration.ts`. Four in `stages-before-build.ts` cited `commitRecords` bare, as a unit of the same file, and now cite `stage-commit.ts#commitRecords`. The head comment at the old path cites `stages-before-build.ts#recordIssue` where it cited `recordIssue` bare. The list of bare citations was made by listing each backticked bare name in the four files and keeping those defined in another of the four. The imports follow the move the same way: each names the module that defines the unit. Each `stage-records.ts#<unit>` citation in a file outside this phase stays, as `gaps.md` *Not done* states.

**H1, by a type probe.** A probe copied the base module beside the new ones as `src/daemon/test_tmp_base_stage_records.ts` and typechecked a file `src/daemon/test_tmp_h1.ts` that asserts, with an identity check of types, that the base and the head export the same set of value names, that each of the 29 values has the same type, and that each of the 4 types is the same type. `npx tsc --noEmit` in `apps/desktop` exited 0. With the line `  runsSince,` taken out of the head's re-exports it exited 2, at the key-set assertion, at the probe's two lines on `runsSince`, and at the import of `runsSince` in `test/chain.test.ts`. A line comparing the base's `Place` with the head's `Place` without `bounds` exited 2 at that line. The two probe files were removed after the runs.

**H2, the lines the diff does not move.** The comparison over the phase's commit, with the commands phase 1 gives:

```
git diff --no-color --no-renames -U0 1086aa48 6a0f2b81 -- apps/desktop | grep -E '^[+-]' | grep -vE '^(\+\+\+|---) ' > all
grep '^+' all | cut -c2- | LC_ALL=C sort > added
grep '^-' all | cut -c2- | LC_ALL=C sort > removed
LC_ALL=C comm -23 added removed    # added and not removed
LC_ALL=C comm -13 added removed    # removed and not added
```

It read 1,150 added lines and 1,017 removed lines. The lines added and not removed, by kind:

| Kind | Lines |
|---|---|
| A head comment line of each new file, and the old path's head lines that name the new modules | 47 |
| An import line written on one line | 35 |
| A member of the multi-line `./chain` import list that a second, third or fourth file repeats | 21 |
| The `import {` and `} from "./chain";` lines of those lists | 6 |
| A name of a re-export list, with the lists' `export {` and `} from` lines and the one-line re-export of `stage-commit.ts` | 28 |
| A docstring citation that now names the module that defines its unit (*Scope* item 9, above) | 10 |
| `export` added to `AT_ONCE`, which the three other files read | 1 |
| A blank line: the four files hold 57 where the old file held 56 | 1 |

The lines removed and not added, by kind:

| Kind | Lines |
|---|---|
| The old path's head comment line that cited `recordIssue` bare | 1 |
| The old file's import lines whose names now stand in the lists of several files | 4 |
| The same ten citations before they were re-pointed | 10 |
| `AT_ONCE` without `export` | 1 |

No line of a unit's body or signature is among either set.

**S3, the size.** At `6a0f2b81`, `wc -l` gives 105, 434, 564 and 215 lines. No file stands past 800.

**The census of a move.** No name and no path changed: the old path stands and exports every name. In the four files, `git grep -n -E 'from "\./(decision-record|decision-record-text|routing-declaration|stage-commit|build-stages|stages-before-build|stage-records)"'` shows each import naming the module that defines the unit, and `git grep -n 'decision-record\.ts#'` over the four files prints nothing and exits 1. The same pattern over `apps/desktop/src` prints 23 lines in 7 files, so it finds a citation where one stands.

**The runs, at `6a0f2b81`.** No case was written new and no `agentic mutate` run is owed, since each unit only moved (`skills/verify/SKILL.md`, the row on names or places only).

- C1: `node apps/desktop/scripts/tests-reading.mjs` over the four paths the phase changed printed 27 test files, 8 of the layer `app`. The 19 others with `test/layers.test.ts` ran as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <20 files>` in `apps/desktop`: 20 files and 1,190 cases passed, exit 0. They hold the real path the *Verified by* cell names: the chain's cases that commit a stage's records in real git repositories, `test/chain.test.ts`, `test/chain-judgments.test.ts`, `test/chain-gate.test.ts` and `test/chain-inspection.test.ts` among them, and `test/pr-check.test.ts`, which reads the committed records with `chain_check.py`.
- C2: `pnpm run typecheck` in `apps/desktop` exited 0.
- C3: `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which builds `dist/` and starts the built app: 18 files passed and 2 were skipped, 292 cases passed and 11 were skipped, exit 0. The two skipped files are `test/role-session.test.ts` and `test/pane-session.test.ts`, whose cases run only where a variable of their own run selects them. No file this phase changed holds a condition that skips a case.
