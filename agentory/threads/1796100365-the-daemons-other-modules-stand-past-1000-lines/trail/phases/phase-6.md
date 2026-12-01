# Phase 6: 1796100365-the-daemons-other-modules-stand-past-1000-lines

## What this phase found

**The frame holds against the tree.** At `269d88ee`, `apps/desktop/src/shared/protocol.ts` stood at 1,313 lines, as `frame/design.md` *Grounding* gives it at `39d33ea2`. Over the file at `269d88ee`, `grep -nE '^(let|var) '` printed nothing, and the file imports nothing but three types from `./stage-models`. Its module-level statements are types, constants and functions, and the one constant that reads another, `PERSON_MERGES_DEFAULT`, reads `DEFAULT_BRANCH_PATTERN`, which moved with it. So each unit moved whole.

**The cut, taken from the `left to the build` row on which unit goes to which module.** The file splits into thirteen, each subject a module beside it in `apps/desktop/src/shared`:

- `protocol-sessions.ts`, 118 lines: the sessions. It holds `PaneKind`, `AgentEvent`, `AgentState`, `PaneKindInfo`, `Running`, `TAB_COLOURS`, `TabColour`, `PANE_NAME_CHARS`, `SessionInfo`, `AskedQuestion`, `HeadlessState` and `HeadlessInfo`.
- `protocol-work-item.ts`, 237 lines: a work item. It holds `CommitInfo`, `CommitMark`, `FileChange`, `Changes`, `WorkItemLoss`, `losesWork`, `WorktreeSetup`, `WorkItem`, `PaneStage`, `WordOwed` and `MachineWait`.
- `protocol-repository.ts`, 112 lines: a repository. It holds `Group`, `MARKER`, `ROOT`, `RecordsPlace`, `RepositoryChain`, `RecordsPlan`, `Repository`, `BASE_FETCH_MS` and `BaseFetch`.
- `protocol-decisions.ts`, 74 lines: what the daemon read in a work item's `decisions.md`. It holds `DecisionKind`, `DecisionState`, `Decision`, `Question`, `LeftStep` and `Unread`.
- `protocol-route.ts`, 126 lines: a work item's route and the bases Owlery merges into. It holds every unit from `RouteName` to `mergesInto` in the base file's order, the two constants `ROUTE_NAMES` and `DESTINATION_CHOICES` that only `isRouteChoice` reads among them, and the functions that judge a branch pattern, `unreadPattern` and `matchesBranch`.
- `protocol-accounts.ts`, 76 lines: the accounts. It holds `SYSTEM_DEFAULT_ID`, `SYSTEM_DEFAULT_NAME`, `Account`, `AccountLimit`, `AccountRefresh` and `accountFor`.
- `protocol-github.ts`, 53 lines: what the daemon reads from GitHub. It holds `PullRequestCheck`, `WorkItemIssue`, `ListedIssue` and `PullRequest`.
- `protocol-chain.ts`, 113 lines: a work item's chain. It holds `CHAIN_STAGE_KINDS`, `ChainStageKind`, `GateRun`, `ChainStage`, `Chain`, `Recorded`, `TakenWork` and `Inspection`.
- `protocol-roles.ts`, 42 lines: the roles and their stages. It holds `ROLE_STAGES`, `RoleStage`, `PairKey`, `pairKey`, `QuestionSets` and `roleStageOf`.
- `protocol-ledger.ts`, 59 lines: what a turn used and the cost ledger. It holds `ModelUsage`, `Usage`, `LedgerStage` and `LedgerEntry`.
- `protocol-back-records.ts`, 67 lines: the records of the inspection sheet. It holds `FindingPlace`, `BackFinding`, `BackRound`, `InspectionRecord` and `BackRecords`.
- `protocol-machine.ts`, 95 lines: the machine. It holds `KeepAwakeChoice`, `KeepAwake`, `PlanDisk`, `MachineReading`, `Machine`, `HeavyPlace`, `HeavyQueued`, `HeavyRan` and `Cap`.
- `protocol.ts`, 226 lines, at the old path: the messages each side sends. It keeps `Look`, `ClientMessage`, `ServerMessage` and `UNAUTHORIZED`, and exports again, by name, each name that moved.

The grounds are what the messages carry and what each type names. `frame/design.md` *Scope* item 5 names no subjects, so each of these is the `left to the build` row's choice. Three units stand with another subject than their place in the base file suggests. `Running` stands with the sessions, since it lists panes and headless sessions by id. `BASE_FETCH_MS` and `BaseFetch` stand with the repository, since the fetch is of a repository's base and nothing of a work item reads them. `Look` stays at the old path with the messages, since its two lists are the `inbox` message's at the time of a look and `ready` carries it. The import graph: `protocol-ledger.ts` imports `protocol-chain.ts` and `protocol-roles.ts`; `protocol-decisions.ts` imports `protocol-roles.ts`; `protocol-back-records.ts` imports `protocol-chain.ts`; `protocol-sessions.ts` imports `protocol-ledger.ts` and `protocol-roles.ts`; `protocol-work-item.ts` imports `protocol-chain.ts`, `protocol-decisions.ts`, `protocol-github.ts` and `protocol-route.ts`; `protocol-accounts.ts` imports `protocol-ledger.ts`, `protocol-repository.ts` and `protocol-work-item.ts`; the old path imports from the new modules, and from `./stage-models`, the types its messages and `Look` read, and re-exports from each new module. Every import among the thirteen files is an `import type`, so none reaches the bundle, and no new module imports the old path. Judged against `frame/plan.md` *Alternatives considered*, the row on units moving whole, the row on which unit goes to which module and the row that splits `protocol.ts` by subject, `frame/design.md` *Scope* item 5, and *User scenarios* S5, which names a cycle as the failure the typecheck does not catch.

**How the files were made.** A script in the builder's scratch copied each unit's lines from the committed text of `protocol.ts` at `269d88ee`, asserted the first and the last line of every slice and the blank line on each side of it, and asserted that every line of the base that is not blank is taken once. It wrote each module's head comment and import lines and the old path's head, imports and re-exports. Each import names the types a module's code reads from another module, with comments and string literals left out of the read; `npx tsc --noEmit --noUnusedLocals -p .` in `apps/desktop` named no unused import in the thirteen files. The citations below were then re-pointed with the Edit tool.

**Names, from the `left to the build` row on the names and folders of new files.** Each new file stands in the flat folder `src/shared` and is named `protocol-<subject>.ts`. `src/shared/machine.ts`, `src/shared/keep-awake.ts` and `src/shared/inspection-sheet.ts` already stand there with other subjects, and the prefix keeps each module beside the entry that exports it.

**The re-exports, from the `left to the build` row on their form.** `protocol.ts` re-exports by name, one line for each module, with `type` before each type, as phases 1 to 4 did, because `isolatedModules` holds in `apps/desktop/tsconfig.json`.

**Scope item 9 inside the thirteen files.** `ee787558` re-points 26 docstring and comment lines. Two cited `worktrees.ts#takenWork`, which phase 5's record gives this phase: they now cite `commit-reads.ts#takenWork`, in `protocol-chain.ts` and `protocol-work-item.ts`. The citation of `worktrees.ts#WorktreePlan` in the old path's `workItemPlan` message stays, since that unit stands at `worktrees.ts`. The other 24 lines cited bare, as a name or as `Type.field`, a unit that now stands in another of the thirteen files, and each such citation now names that module, as in `protocol-route.ts#mergesInto` and `protocol-work-item.ts#WorkItem.baseBranch`. Phase 4 re-pointed bare citations the same way; the `Type.field` form after a path has its precedent in `chain-command.ts`, which cites `chain-command-here.ts#CommandContext.say`. The list was made by a script that lists each backticked name, bare or `Type.field`, in the thirteen files and keeps those whose first name another of the thirteen defines; run again after the edits, it printed nothing.

**Scope item 9 in the files phases 1 to 5 split or created, the reading this phase took.** `b7d2ac7b` points each import of a name of `protocol.ts` in those files at the module that now defines it, and the one citation, `shared/protocol.ts#JUDGED_LABEL` in `chain-command-setup.ts`, at `shared/protocol-route.ts#JUDGED_LABEL`. The files are `branch-since-base.ts`, `chain-command-setup.ts`, `chain-command-stages.ts`, `commit-reads.ts`, `decision-record-text.ts`, `routing-declaration.ts`, `worktree-bases.ts` and `worktree-loss.ts` under `apps/desktop/src/daemon`, and `test/chain-command-cases.ts` and `test/chain-command-setup.test.ts`. `routing-declaration.ts`'s re-export of `RouteJudgment` is among them. The list is what `git grep -nE 'from "(\.\./shared|\.\./src/shared|\.)/protocol"|shared/protocol\.ts#'` printed over the files `git diff --name-only --diff-filter=AM 39d33ea2 269d88ee -- apps/desktop scripts` names. Phase 4 read item 9 as the files its own split made and left such imports to the orchestrator, who judged in `frame/plan.md` *Judgments of the run* that "*Scope* item 9 already owes it, since this part made those files". The spawn prompt of this phase states item 9 for every file this part splits or creates. So this phase took that reading for the names it moved, and the orchestrator reads it.

**H1, by a type probe.** A probe copied the base file beside the new ones as `src/shared/test_tmp_base_protocol.ts` and typechecked a file `src/shared/test_tmp_h1.ts` that asserts, with an identity check of types, that the base and the head export the same set of value names, that each of the 23 values has the same type, and that each of the 75 types is the same type. `npx tsc --noEmit -p .` in `apps/desktop` exited 0. With `losesWork` taken out of the head's re-export of `protocol-work-item.ts` it exited 2, at the key-set assertion, at the probe's line on `losesWork`, and at the imports of `losesWork` in `src/daemon/daemon.ts` and `src/renderer/view.ts`. A line comparing the base's `Chain` with the head's `Chain` without `says` exited 2 at that line alone. The re-export was put back and the two probe files were removed after the runs, and the typecheck exited 0 again.

**H2, the lines the diff does not move.** The comparison over the phase's two commits, with the commands phase 1 gives:

```
git diff --no-color --no-renames -U0 269d88ee b7d2ac7b -- apps/desktop | grep -E '^[+-]' | grep -vE '^(\+\+\+|---) ' > all
grep '^+' all | cut -c2- | LC_ALL=C sort > added
grep '^-' all | cut -c2- | LC_ALL=C sort > removed
LC_ALL=C comm -23 added removed    # added and not removed
LC_ALL=C comm -13 added removed    # removed and not added
```

It read 1,239 added lines and 1,153 removed lines. The lines added and not removed, by kind:

| Kind | Lines |
|---|---|
| A head comment line of each new module, and the old path's head lines that name the new modules | 50 |
| An import line in the thirteen files | 22 |
| A re-export of the old path, one for each new module | 12 |
| An import or re-export line of the files phases 1 to 5 made, now naming the module that defines its names | 14 |
| A docstring or comment citation that now names the module that defines its unit: 26 in the thirteen files and 1 in `chain-command-setup.ts` | 27 |
| A blank line: the thirteen files hold one more than the old file held | 1 |

The lines removed and not added, by kind:

| Kind | Lines |
|---|---|
| The same 27 citations before they were re-pointed | 27 |
| The 13 import and re-export lines of the files phases 1 to 5 made, before they were re-pointed | 13 |

The 27 pairs were checked apart: with `protocol-<subject>.ts#` taken out of each added citation line and `commit-reads.ts#takenWork` read as `worktrees.ts#takenWork`, the 26 lines of `ee787558` equal their removed twins, and `diff` of the two sorted sets exited 0. No line of a unit's body or signature is among either set.

**S1 does not apply.** The phase splits no test file and writes none, so the name `apps/desktop/test/protocol.test.ts`, which the view's part of #532 gives a test file of its own, meets nothing of this phase at either base merge. The cases of the test files that read the moved units ran as C1 below.

**S3, the size.** At `b7d2ac7b`, `wc -l` gives the thirteen files the sizes in the list above: 1,398 lines in all, the old path 226. No file stands past 800, and none past the 500 lines the files aim at.

**The census of a move.** No name and no path changed: the old path stands and exports every name. In the twelve new modules, `git grep -n 'from "\./protocol"'` prints nothing and exits 1, so no new module imports the old path. In the thirteen files, `git grep -noE 'worktrees\.ts#[A-Za-z_]+'` prints `worktrees.ts#WorktreePlan` alone, a unit that stands at that path. The same pattern over `apps/desktop/src` prints lines in files outside them, so it finds a citation where one stands. In the files phases 1 to 5 made, the pattern of the reading above prints nothing and exits 1, where over `apps/desktop` it prints imports in files outside this part, so it finds an import where one stands.

**The runs.** No case was written new and no `agentic mutate` run is owed, since each unit only moved and each changed line names a place (`skills/verify/SKILL.md`, the row on names or places only). Every run was taken at `ee787558` and again at `b7d2ac7b`, and gave the same result at both.

- C1: `node apps/desktop/scripts/tests-reading.mjs` over the paths the phase changed printed 78 test files, 20 of the layer `app`; the list over the paths of both commits is the same list. The 58 others with `test/layers.test.ts` ran as `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs <59 files> --reporter=json` in `apps/desktop`: 59 files and 2,710 cases passed, exit 0.
- C2: `pnpm run typecheck` in `apps/desktop` exited 0.
- C3: `OWLERY_BACKGROUND=1 pnpm run test:app` in `apps/desktop`, which builds `dist/` and starts the built app, whose window and daemon exchange the messages the thirteen files type: 18 files passed and 2 were skipped, 292 cases passed and 11 were skipped, exit 0. The two skipped files are `test/role-session.test.ts` and `test/pane-session.test.ts`, whose cases run only where a variable of their own run selects them. No file this phase changed holds a condition that skips a case.

**The screenshot run.** The phase changes paths under `apps/desktop/src/shared/`, which the `screenshots` entry of `Check inputs` selects, and commits no shot. `frame/plan.md` *Operational impact* gives whether that run is taken to the orchestrator; this phase did not take it.
