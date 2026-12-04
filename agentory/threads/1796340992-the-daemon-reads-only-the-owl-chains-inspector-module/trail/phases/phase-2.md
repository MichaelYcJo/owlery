# Phase 2: 1796340992-the-daemon-reads-only-the-owl-chains-inspector-module

## What this phase found

The phase is built in one commit, `51d18c84`, which holds the code and its cases.

### The frame held, and most of the daemon's launch was phase 1's already

The frame was judged against HEAD at `f9a1a480`, the merge of the base after phase 1, before the build. Each unit `trail/phases/phase-1.md` *The units phase 2 calls* names stands there as it says. Two facts of the tree shaped the build, and neither is a gap in the frame:

- The daemon's role sessions already read the work item's workflow through `workflow-choice.ts#workflowReader`, which calls `workItemWorkflow`, and phase 1 made that reading take in the module. So the inspection's role session was already launched with the module's stage, its model and its `template`, and `adapters/claude-roles.ts#rulesText` already wrote the template after `TEMPLATE_SAYS`. The same holds for the stages' models the judgment of a route is given (`daemon-route.ts#RouteSubject.routeModelsOf`) and for the batch's question of a model (`daemon-route.ts#RouteSubject.modelsAnsweredOf`). Phase 2 wrote no code for these, and its cases hold them.
- The daemon's chain read no workflow before the broad gate's step, and stopped neither the gate nor the inspection under a module the branch changed. So, before this phase, a refused module or workflow stopped the daemon's round and inspection but let its gate run, and a branch could run the gate and the inspection under a module it had changed. Phase 2 builds both stops.

### Decisions, with their grounds

**One stop for the two steps, in the chain's stage: `daemon-chain-stage.ts#ChainStageSubject.inspectorUnchanged`.** It reads the work item's workflow at the commit the step was read at (`Standing.head`), throws a `StageStopped` with the refusal's sentence where the workflow or its module does not read, and with `inspector-repository.ts#moduleChangedSays` where `moduleChanged` names a path against the base the chain reads (`ChainBase.reads`). `daemon-chain-run.ts#ChainRunSubject.runChain` calls it before `runGate`, and `runInspection` calls it before the inspection's prompt is written, after the ruling on an undecided verdict, since the ruling is the orchestrator's stage and not the inspection's. The chain's sentence is the refusal's sentence bare, as `launchReads` gives a workflow's refusal and as the chain command prints it. It lives beside `launchReads` because that subject holds the daemon's reader of the workflow. Judged against `frame/design.md` H5 and acceptance rows 7 and 8, and `chain-command-here.ts#inspectorHere`, whose judgment it repeats.

**The ledger entry names the record template last among the documents.** `daemon-role-sessions.ts#beginHeadless` writes `given.documents` as the stage's documents and then `stage.template` where the stage carries one, as `trail/phases/phase-1.md` asked. The entry's form does not change, so the ledger's reader and the inspection sheet's line "Given …" read it as before, and the sheet names the template among the paths. Judged against `frame/design.md` acceptance row 1 and the row of `frame/plan.md` *Alternatives considered* that has the ledger entry name the template as a document given.

**A role session the view starts outside the chain is not stopped by a module the branch changed.** `daemon-role-sessions.ts#startRoleSession` launches a session of any role from the workflow at the head, and the frame's rows 7 and 8 name the gate's step and the inspection's step of the chain. Such a session writes no verdict, so no reader and no later phase breaks on the choice. It is a choice the frame names nowhere, and the builder's under `skills/implement/SKILL.md` *The frame is judged before it is built to*. A module that does not read still refuses such a session, as a workflow does since #347, which the case of acceptance row 7 holds.

**No case of the daemon's chain is added for acceptance rows 4, 5 and 6.** `frame/design.md` *Scope* item 4 names rows 3 to 8 for the daemon's chain, and row 6's *Verifiable how* cell asks a case of the daemon's chain. `frame/plan.md` *Phases* gives phase 2 rows 1, 3, 7, 8 and 9 alone, and gives rows 4 to 6 to phase 1, which held them through the loader's cases, `test/workflow-choice.test.ts` for the module file named `owl-chain` (rows 6 and 12, H3, H4 of #348) and the chain command's cases. The daemon's chain meets each of these refusals as one `WorkflowRefusal` of `workItemWorkflow`, which `launchReads` and `inspectorUnchanged` turn into the stop of the step with the refusal's sentence. The case of row 7 drives that path with a module the loader refuses at `stage.model`, and the mutant that swallows the refusal in `inspectorUnchanged` turned the group's cases red; the run's output names no failing case. A case per refusal in the daemon's chain would drive the same path with another sentence. The builder took the plan's phases over the scope item's list, and the proofer reads the choice here.

**The cases stand in the files of their group.** The cases of the daemon's chain stand in `test/chain-workflow.test.ts`, under a group of their own, beside #347's cases of the daemon's chain under a repository's workflow. The file holds 445 lines. The case of the launch's arguments stands in `test/claude-role-launch.test.ts` beside #347's, and the case of the batch's question of a model in `test/daemon-word-questions.test.ts` beside #347's. `test/chain-command-run.ts#MODULE_M` is exported for the daemon's cases.

**The cut of a file the build grew past the guide, a `left to the build` row.** `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` at `51d18c84` named `apps/desktop/src/daemon/daemon.ts`, 857 lines, 856 at the merge base. The one line is the wiring of `inspectorUnchanged` into the chain's run. `daemon.ts` builds each subject of the daemon and hands each the acts of the others, which is one subject, so it is not cut. `daemon-chain-run.ts` grew to 793 lines, under the guide.

**The comment sample, a `left to the build` row.** At `51d18c84`, `git grep -n -i -E "daemon's chain (has|runs|does) (none|not stop|no stop)|only the chain command|chain command alone|stops? (stand|in) the chain command|inspectorHere|inspectedModuleHere|moduleChanged\b" -- apps/ ':!agentory'` printed the chain command's own units and their comments, and the new comment of `inspectorUnchanged`. No comment under `apps/` says that the daemon's chain lacks the stops. The sentence of `trail/phases/phase-1.md` that says the daemon's chain has none yet states phase 1's tree, and stands. The comment of `shared/protocol-ledger.ts#LedgerEntry.given` stays as it is, for the reason `gaps.md` `## Not done` gives.

### How each new case was seen to fail

Through `agentic mutate` after `51d18c84`, each mutant restored from the tool's copy:

- `daemon-chain-run.ts`, the stop before the gate removed: the case of acceptance row 7 failed at its line that asserts the stopped chain lists no gate stage, and the case of row 8 failed at its line that asserts the stages list the round alone. The stop before the inspection removed: the case of row 8 failed at its wait for the chain stopped after the change made after the gate, since the chain rested cleared.
- `daemon-chain-stage.ts`, 3 mutants under the group's cases: the judgment of a changed path turned off, the base replaced by the head, and a refusal swallowed. Each failed a case.
- `daemon-role-sessions.ts`, the template taken out of `given`: the case of rows 1, 3, 9 and 10 failed at its line on the ledger entries.
- `inspector-repository.ts#repositoryModules`, which phase 1 built, made to give the Owl Chain's module for a repository's name: each of the seven new cases failed, each at its own line on the module's launch, model or stop. The case of the launch's arguments failed at its arguments, which named `opus`. The case of the batch's question failed where the routing gained a `Models` row. The case of the route's judgment failed where the prompt named the inspection on another model. The cut case failed at the launch it held. Row 7's case failed where the work item of the refused module was not stopped, and row 8's at its first stop.
- `inspection-records.ts`, the reader's two refusals the case of rows 1, 3, 9 and 10 asserts under a module: the refusal of an answer with no section, and the refusal of a verdict whose inspecting session built the work. With each removed, that case failed.

### The boundary runs

`node apps/desktop/scripts/tests-reading.mjs` over the 8 paths `51d18c84` changes named 72 test files: 2 of the layer `logic`, 12 of `process`, 55 of `pty` and 3 of `app`. The 69 of the first three ran in one `node scripts/test-in-electron.mjs` call at `51d18c84` and exited 0: 1130 cases passed. The run printed `test/chain-pull-request.test.ts` past the `pty` layer's budget of 60 s, at 128.3 s, beside other worktrees' runs. `pnpm run typecheck` exited 0 at `51d18c84`.

The 3 files of the layer `app` the listing named are `test/daemon-restart.test.ts`, `test/decisions-and-questions.test.ts` and `test/role-session.test.ts`. They ran in `OWLERY_BACKGROUND=1 pnpm run test:app` at `51d18c84`, which exited 0: 25 files passed and 3 were skipped, 277 cases passed and 11 were skipped. `test/daemon-restart.test.ts` passed its 12 cases and `test/decisions-and-questions.test.ts` its 4. `test/role-session.test.ts` skipped its 6, as it does in every run its own scripts (`pnpm run role:run:*`, `pnpm run role:refusal*`) do not start, since each of its cases starts a real `claude`.

The phase changes no path the `screenshots` entry of `Check inputs` selects, so no screenshot run is owed.

### The run on the real path

Not taken. It starts a role session of a real `claude`, which no agent of this release runs. `gaps.md` names the owner for it, by `frame/questions.md` Q1.

## The merge of the base at `eafa6a2f`

`eafa6a2f` merges the base after the gate record `421f81f0`. The base had gained one commit since the merge base `e41fc2aa`: `df598a17`, the squash of #756 (pull request #826). #756 lets a stage of a repository's own workflow name an agent definition of the workflow's own folder by a path that opens with `./`. The stage then runs as the built bundle's stage agent `owlery:stage-<stage>`, and the ledger names the definition's path in `given.agent`. Eight files conflicted, and two test files #756 added broke on this branch's signature without a conflict.

### How each conflict was resolved

Each resolution keeps both sides' behaviour:

- `src/daemon/workflow-repository.ts`. This branch had turned the workflow's reads into `folderReads(folder, held)`, which a repository's inspector module shares. #756 had added an `agent` read and an `own` helper to the old `repositoryReads(name, held)`. `folderReads` now holds #756's `agent` read and its `own` helper, and the helper's refusal names the source through this branch's `sourceOf`. `stagePathsNamed` gives the text of a stage's `./` agent as #756's `ownPathsNamed` did, through this branch's `ownPathsAmong`.
- `src/daemon/workflow.ts`. Only the head comment conflicted. It now says that a stage's agent is the bundle's definition or, in a repository's workflow, a definition of the workflow's own folder, and that the inspection's agent is the bundle's definition of the inspector under every module. It also says three rules differ between the sources, where it said two.
- `src/daemon/adapters/claude-roles.ts`. The head lists #756's line for the definition first, then the documents, then this branch's line for the template. `rulesText` writes the definition after the head, the documents after it, and `TEMPLATE_SAYS` with the template last.
- `src/shared/protocol-ledger.ts` and `src/daemon/daemon-role-sessions.ts`. Only comments conflicted. The comment of `LedgerEntry.given` now names every kind of path it holds. `agent` holds a definition of the bundle or of a repository's own workflow's folder. `documents` holds a document of the bundle, a document of a repository's own workflow or inspector module, and the record template last.
- `test/claude-roles.test.ts` and `test/workflow-repository.test.ts`. Both sides' cases are kept, and both sides' imports are joined.
- `test/chain-command-stages.test.ts`. This branch moved #347's cases of the chain command under a workflow to `test/chain-command-workflows.test.ts`. #756 added its group of cases among those cases. The group is carried into the new file, and the old file stands as this branch left it.

### One decision the merge took

**A definition of a module's own folder runs no inspection.** Once `folderReads` read a stage's `./` agent, a repository's inspector module would have read one too, since the module reads its stage through the same `folderReads`. `frame/design.md` H2 and acceptance row 4 refuse a module's `stage.agent` that is not the bundle's definition of the inspector. #756's frame gives the `./` agent to a workflow's folder alone. So `workflow.ts#moduleForm` reads the stage's agent through `bundleAgent`, whatever its `reads` give. A new line of the refusals' case in `test/inspector-repository.test.ts` names the module's `./agents/inspector.md`, a well-formed definition of the inspector that the module's folder holds, and expects the refusal at `stage.agent`. With `moduleForm` given its `reads` alone, that line failed because nothing was thrown. With `bundleAgent` it passes.

### What was carried

- #756's group *a stage that runs a definition of the workflow's own (#756)*, with its three cases and its helper `mineOn`, moved whole from `test/chain-command-stages.test.ts` into `test/chain-command-workflows.test.ts`. It stands after the case of acceptance rows 2, 4, 5, 7, 12 and 13 of #347, as it stood in the base. The new file's head comment names the group's subject.
- #756's `ownRest` in `workflow-repository.ts` is this branch's `ownPathsAmong`, which reads a value the same way.
- `test/claude-role-launch.test.ts` and `test/claude-stage-agents.test.ts`. #756's cases called `repositoryWorkflowOf` with three arguments, and this branch gave it a fourth, the module reads. They pass `BUNDLE_MODULES`, as this branch's own cases of a workflow that names `owl-chain` do. The merge did not conflict here. `pnpm run typecheck` named the three calls, and the first run of the files failed the three cases of `claude-role-launch.test.ts` with `TypeError: modules is not a function`.

### How the merge was checked

The script `line_check.py`, under the scratch folder of this merge, compares each side against the merge base, file by file and line by line. Lines are compared without their surrounding white space. It checks two things:

- Each line a side added is in the merged file, or it is found in another file of `apps/`.
- No line a side removed is in the merged file more often than the other side's own additions explain.

For #756 against `e41fc2aa`, each line its group of chain command cases added is found in `test/chain-command-workflows.test.ts`. Each other added line that the merged file lacks is a comment rewritten above, an import joined above, `ownRest`, the `return` of `rulesText` joined with the template, or a call given `BUNDLE_MODULES`. For this branch against `e41fc2aa`, each added line the merged file lacks is a comment rewritten above, an import joined above, the `return` of `rulesText`, `stagePathsNamed`'s `return`, or `moduleForm`'s call of `stageAt`. On both sides, no removed line came back.

### The runs at the merge

- `pnpm run typecheck` in `apps/desktop` exited 0 after the calls were given `BUNDLE_MODULES`.
- `node apps/desktop/scripts/tests-reading.mjs` over the five conflicted source paths named 105 test files, which include the three conflicted test files, `test/chain-command-workflows.test.ts` and `test/inspector-repository.test.ts`. They ran in one `node scripts/test-in-electron.mjs` call. 100 files passed and 4 skipped, as they skip in every run their own scripts do not start. `test/claude-role-launch.test.ts` failed its three cases of #756, since that run had started before the calls were given `BUNDLE_MODULES`. That file, `test/claude-stage-agents.test.ts` and `test/inspector-repository.test.ts` then ran again at the merge's tree and exited 0, with 49 cases passed.
- `protocol-ledger.ts` is an input of the screenshot run, so `pnpm run screenshots` ran once and exited 0, writing 76 shots into the scratch folder. The work item commits no shot, so none was opened or compared.
