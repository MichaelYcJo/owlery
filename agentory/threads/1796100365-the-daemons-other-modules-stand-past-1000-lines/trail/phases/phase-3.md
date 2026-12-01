# Phase 3: 1796100365-the-daemons-other-modules-stand-past-1000-lines

## What this phase found

**The frame holds against the tree.** At `903d6a30`, `apps/desktop/src/daemon/chain-command.ts` stood at 1,136 lines and `apps/desktop/test/chain-command.test.ts` at 1,268, as `frame/design.md` *Grounding* gives them at `39d33ea2`. Over the module at `903d6a30`, `grep -nE '^(let|var) |from "\./daemon"'` printed nothing and exited 1. The only module-level statements that read another unit when the module loads are the tables `RUNS` and `OWN_ENDS`, which read the subcommands. So each unit moved whole.

**The cut, taken from the `left to the build` row on which unit goes to which module.** The module splits into five files, one subject each:

- `apps/desktop/src/daemon/chain-command-here.ts`, 216 lines: what the command reads of where it runs. It holds `CommandContext`, `CommandEnd`, `USAGE`, `BASE_OPTION`, `Refusal`, `gitSays`, `parsed`, `Here`, `NO_BRANCH_HERE`, `here`, `baseHere`, `runFolder`, `workflowHere`, `routedHere` and `turnSocket`.
- `apps/desktop/src/daemon/chain-command-setup.ts`, 285 lines: the subcommands that set a work item up before its chain's first stage. It holds `choose-route` with the reads of the route that stands (`Stands`, `RouteStanding`, `NO_DAEMON_ROUTE_SAYS`, `answerOfStored`, `routeStanding`, `standsOf`, `routingStands`, `routeLabel`, `standsSays`, `choiceOf`, `chooseRoute`), `start` with `AUTOMATION_ANSWERS` and `DIRECT_ROUTE_SAYS`, `models`, and `migrate`.
- `apps/desktop/src/daemon/chain-command-stages.ts`, 475 lines: the stages' subcommands. It holds `owed` with what it hands a stage (`ROLE_OF`, `stageFolder`, `handed`, `standingHere`, `FRAME_IN_A_PANE`, `BUILD_IN_A_PANE` and the two `*_OWED` constants, `owes`, `stepHere`, `listsHere`, `routeModelsHere`), the ceiling of rounds (`PERSONS_WORD`, `ceilingRefusesSays`, `personsWord`, `ceilingOf`, `ceilingStops`), the tell to the daemon (`paneOf`, `tell`), the subcommands that commit a role's answer (`route`, `round`, `fixPass`, `inspect`, with `answerOf`, `declared` and `placeOf`), `gate` with `gateRun`, and `body`.
- `apps/desktop/src/daemon/chain-command-own-ends.ts`, 173 lines: the subcommands that end with an exit code of their own. It holds `ask` with `NO_DEFAULT` and `questionsAsked`, `run` with `RUN_REFUSED`, `turnPlace` and `runLine`, and the turn on the machine that `run` and `gate` take, `inTurn` with `waitingSays`, `noDaemonSays` and `daemonEndedSays`.
- `apps/desktop/src/daemon/chain-command.ts`, 81 lines, at the old path: the table that maps a subcommand to its run. It keeps `SUBCOMMANDS`, `RUNS`, `OWN_ENDS` and `chainCommand`, and exports again, by name, each name that moved.

The grounds are the module's own calls. `chainCommand` refuses with what a subcommand threw where it is a `Refusal`, so a subcommand that refuses by throwing throws the one class of `chain-command-here.ts`, and each module of subcommands reads the context's type and `USAGE` from there. If the old path held what the command reads of where it runs, each new module would import it from the old path while the old path imported their subcommands for its table, which is an import cycle. `frame/design.md` *User scenarios* S5 names a cycle as the failure the typecheck does not catch. The import graph is `chain-command.ts` to the four new modules, `chain-command-setup.ts` to `chain-command-here.ts`, `chain-command-own-ends.ts` to `chain-command-here.ts` and `chain-command-setup.ts`, and `chain-command-stages.ts` to `chain-command-here.ts` and `chain-command-own-ends.ts`. No new module imports the old path. Judged against `frame/plan.md` *Alternatives considered*, the row on units moving whole, and `frame/design.md` *Scope* item 3.

**Two departures from the subjects `frame/design.md` *Scope* item 3 names.** That item names the route's subcommands as one subject. The subcommand `route`, which commits the orchestrator's judgment of a route, stands in `chain-command-stages.ts` with `routeModelsHere`, and not beside `choose-route` and `start`. `route` reads `owes`, `standingHere`, `declared`, `placeOf`, `answerOf` and `tell`, as `round` and `inspect` do, and `stepHere` hands the judgment through `routeModelsHere` as it hands every stage. With `route` in a module of the route, that module and the stages' module would import each other. Item 3 also names no subject for `models`, `migrate` and `body`. `models` and `migrate` stand with `choose-route` and `start`, as the subcommands a pane's session runs before the chain's first stage, and the module is named `chain-command-setup.ts` and not for the route. `body` stands with the stages, since it reads the inspection the last stage recorded. Who reads the result: the proofer, against item 3.

**Names, from the `left to the build` row on the names and folders of new files.** Each new file stands in the flat folder `src/daemon` and is named for its subject, after the prefix `chain-command-`. `chain-command-own-ends.ts` takes its name from the table `OWN_ENDS`, the code's own word for the subcommands that end in their own way.

**The re-exports, from the `left to the build` row on their form.** `chain-command.ts` re-exports by name, with `type` before each type, as phases 1 and 2 did, because `isolatedModules` holds in `apps/desktop/tsconfig.json`. A whole-module re-export of `chain-command-here.ts` would also export `Refusal`, `here` and the other units the new modules now read, which the old path does not export at the base.

**Two names the base imported and no code line read are not imported again.** `ROLE_STAGES` of `../shared/protocol` stood in the base's import and only in the docstring of `models`, and `type Stage` of `./workflow` stood in the import alone. `npx tsc --noEmit --noUnusedLocals -p .` in `apps/desktop` names no unused import in the ten files this phase writes.

**The test split, from the `left to the build` row on which cases stay at the original test path.** Each case runs the command through the table, so the cases split by the subject of the subcommands each case is about:

- `apps/desktop/test/chain-command.test.ts`, 216 lines, 10 cases: what the command reads of where it runs. The base the branch is read against, a branch that left it or took another work item's commit, the reads of before where the one read of the worktree fails, the records of the earlier form that each subcommand which reads `here` refuses and `migrate` moves, and the refusal of a run whose subcommand or option does not parse.
- `apps/desktop/test/chain-command-setup.test.ts`, 371 lines, 16 cases: `choose-route`, `start` with the routing it writes and refuses, the `Models` row, and `models`.
- `apps/desktop/test/chain-command-stages.test.ts`, 603 lines, 26 cases: `owed` and what it hands, the commit of each role's answer, the ceiling of rounds, `gate` and its turn on the machine, the tell to the daemon, `body`, the judgment of a route, and the steps of the frame and of the build.
- `apps/desktop/test/chain-command-own-ends.test.ts`, 105 lines, 3 cases: `ask`. The cases of `run` stand in `test/heavy-run.test.ts`, which this phase does not change.

Each of the four files opens the one group of the base, *the chain command*, with the same options, `{ timeout: 60_000 }`. The case that refuses to hand a stage where the committed `Models` row does not read stands in the setup file and not with the stages. It reads `modelsRefused`, a constant inside the group that the setup file's case refusing `start --models` reads too, and only one file can hold it without a copy. The helpers that cases of several files read, `cleanups`, `DIRECTORY`, `read`, `recordOf`, `finds`, `closesFixed`, `findingTo`, `stagesTold` and `routesKept`, moved into `apps/desktop/test/chain-command-cases.ts`, a helper module that is no test file, by the plan's row on shared helpers. `asked` and `LET_THROUGH` stay in the `ask` file and `answers` in the setup file, the one file that reads each. Each test file keeps its own `greetWork` and `afterEach`, since `worlds.ts#world` registers its `beforeAll` and `afterAll` in the file that calls it, and the `afterEach` drains the shared `cleanups` after each case of its file.

`apps/desktop/test/chain-command-stages.test.ts` stands past the 500 lines the files aim at and below 800, with one subject, the stages' subcommands. Its cases follow the source module `chain-command-stages.ts`, and cutting them further would split the cases of one source module across files by no line of the code.

**Scope item 9, the imports and citations inside the files this phase splits or creates.** Each import names the module that defines the unit: the units phase 1 moved to `routing-declaration.ts` and `decision-record-text.ts`, the units phase 2 moved to `stage-commit.ts`, `stages-before-build.ts` and `build-stages.ts`, and in the test files the names that now stand in the four new source modules. Thirteen docstring lines now name the module that defines the unit they cite. Five named a unit phases 1 and 2 moved: `decision-record.ts#modelsOf`, now `routing-declaration.ts#modelsOf`; `stage-records.ts#routeStage` and `#recordRouteJudgment`, now in `stages-before-build.ts`; `stage-records.ts#recordRound` and `#recordFixPass`, now in `build-stages.ts`. Eight cited bare a unit that now stands in another of the five files: `Refusal` three times, `runFolder`, `workflowHere`, `inTurn`, `routeStanding`, and `CommandContext.say`. The list of bare citations was made by listing each backticked bare name in the base module and keeping those defined in another of the five files. Each `chain-command.ts#<unit>` citation in a file outside this phase stays, as `gaps.md` *Not done* states.

**H1, by a type probe.** A probe copied the base module beside the new ones as `src/daemon/test_tmp_base_chain_command.ts` and typechecked a file `src/daemon/test_tmp_h1.ts` that asserts, with an identity check of types, that the base and the head export the same set of value names, that each of the 13 values has the same type, and that each of the 2 types is the same type. `npx tsc --noEmit -p .` in `apps/desktop` exited 0. With `waitingSays` taken out of the head's re-export of `chain-command-own-ends.ts` it exited 2, at the key-set assertion, at the probe's line on `waitingSays`, and at the import of `waitingSays` in `test/heavy-run.test.ts`. A line comparing the base's `CommandContext` with the head's `CommandContext` without `say` exited 2 at that line. The re-export was put back and the two probe files were removed after the runs.

**The phase's two commits of code.** `4b4d5cd4` makes the cut. `856555a0` changes comment lines alone: the read of the range before this record closed found three head comments that said more than the code does. The head comment of `chain-command-here.ts` said that each subcommand reads it first, where `choose-route`, `migrate`, `ask` and `run` call no `here`. The head comment of `chain-command-stages.ts` said that each of its subcommands tells the daemon a stage line, where `gate` and `body` tell none. The head comment of `test/chain-command.test.ts` said that every subcommand refuses the records of the earlier form, where only the subcommands that read `here` refuse them. Each comment now names the subcommands the code shows. Every measure below is taken at `856555a0`.

**H2, the lines the diff does not move.** The comparison over the phase's two commits, with the commands phase 1 gives:

```
git diff --no-color --no-renames -U0 903d6a30 856555a0 -- apps/desktop | grep -E '^[+-]' | grep -vE '^(\+\+\+|---) ' > all
grep '^+' all | cut -c2- | LC_ALL=C sort > added
grep '^-' all | cut -c2- | LC_ALL=C sort > removed
LC_ALL=C comm -23 added removed    # added and not removed
LC_ALL=C comm -13 added removed    # removed and not added
```

It read 2,342 added lines and 2,144 removed lines. The lines added and not removed, by kind:

| Kind | Lines |
|---|---|
| A head comment line of each file the phase writes or splits, and the old source path's head lines that name the new modules | 78 |
| A layer line, `// layer: process`, opening each new test file as the file its cases came from opens | 3 |
| An import line | 111 |
| A re-export list of the old source path | 4 |
| `export` added to a unit another new file reads: the 26 units of the four source modules and the 9 helpers of `test/chain-command-cases.ts` | 35 |
| A docstring citation that now names the module that defines its unit (*Scope* item 9, above) | 13 |
| `greetWork` with its doc comment, and the `afterEach` that drains `cleanups`, repeated in each new test file | 15 |
| The group's opening line and its closing `});`, repeated in each new test file | 6 |
| A blank line: the ten files hold four more than the two old files held | 4 |

The lines removed and not added, by kind:

| Kind | Lines |
|---|---|
| The old test file's head comment lines that the new head words otherwise | 3 |
| The same 35 units without `export` | 35 |
| The two old files' import lines, whose names now stand in the lists of several files | 20 |
| The same 13 citations before they were re-pointed | 13 |

No line of a unit's body or signature is among either set.

**S1, the same cases.** At `903d6a30`, `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/chain-command.test.ts --reporter=json --outputFile=base.json` in `apps/desktop` exited 0, with the phase's changes stashed. At `856555a0`, C1's run below wrote its JSON report with the four test files among its files. Each report's cases were printed as their status and full name, the groups and the title joined by ` > `, and sorted, by phase 1's command with the file names `chain-command.test.ts` for the base and `chain-command.test.ts chain-command-setup.test.ts chain-command-stages.test.ts chain-command-own-ends.test.ts` for the head. Both listings hold the same 55 lines, every case `passed`, and `diff` of the two exited 0.

**S3, the size.** At `856555a0`, `wc -l` over the files the diff names gives 216, 285, 475, 173 and 81 lines for the source files, and 216, 371, 603, 105 and 77 for the test files and the helper module. No file stands past 800.

**The census of a move.** No name and no path changed: the old path stands and exports every name. In the ten files, `git grep -n -E 'from "(\.|\.\./src/daemon)/(chain-command[a-z-]*|stage-records|decision-record)"'` shows each import naming the module that defines the unit, `./decision-record` imported only for `ROUTING_FILE` and `workItemDirectories` and `./stage-records` only for the four units that stand there, and no new module importing `./chain-command`. `git grep -n -E '(stage-records|decision-record)\.ts#'` over the ten files prints one line, the citation of `stage-records.ts#recordVerdict`, a unit that stands there.

**The runs, at `856555a0`.** No case was written new and no `agentic mutate` run is owed, since each unit only moved (`skills/verify/SKILL.md`, the row on names or places only).

- C1: `node apps/desktop/scripts/tests-reading.mjs` over the ten paths `4b4d5cd4` changed, and again over the three paths `856555a0` changed, printed the same 8 test files, 1 of the layer `app`, `test/role-bundle.test.ts`. The 7 others with `test/layers.test.ts` ran as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <8 files>` in `apps/desktop`: 8 files and 180 cases passed, exit 0. They hold the real path the *Verified by* cell names: the cases of the chain command, which run its subcommands in real git repositories, `test/heavy-run.test.ts`, which runs `run` with real commands, and `test/daemon-word.test.ts`, whose case of #393 runs `start` in a worktree of a running daemon.
- C2: `pnpm run typecheck` in `apps/desktop` exited 0.
- C3: `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which builds `dist/`, `dist/chain.js` among it, and starts the built app: 18 files passed and 2 were skipped, 292 cases passed and 11 were skipped, exit 0. `test/role-bundle.test.ts` passed its 40 cases there. The two skipped files are `test/role-session.test.ts` and `test/pane-session.test.ts`, whose cases run only where a variable of their own run selects them. No file this phase changed holds a condition that skips a case.
