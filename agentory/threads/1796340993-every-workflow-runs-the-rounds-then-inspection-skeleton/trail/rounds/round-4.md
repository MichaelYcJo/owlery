# Review round 4: 1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton

```iadd
target: d011c655, fixes aeee439c..d011c655
```

This verifying round reads the range from round 3's target to HEAD. The branch's own commits in it are the record of round 3 (`27870374`), the framer's fold `6be8e473` with its close `cd0d85b9`, and the fix pass `d2a3cb18` with its close `beabc989`. The range also holds the merge `d011c655` of the base at `549a9473`, which took #653's squash `2e02d94a` and #801's squash `549a9473`. By `skills/code-review/merge-round.md`, the code this round reviews is the fix pass's diff (four files under `apps/desktop`) and the merge's resolution, `git show --remerge-diff d011c655` (three files). The round holds this work item's diff and the records a later step acts on against the merged tree. It does not review #653's or #801's own text.

Carried from round 3 as coordinates, not as verdicts: the readers of the inspector module in the chain command (`chain-command-here.ts`, `chain-command-stages.ts`), and the daemon's re-read of the workflow in `daemon-chain-stage.ts#ChainStageSubject.inspectorUnchanged`, which round 3 read and which neither the fix pass nor the merge changes. Carried as claims and not run again: the fix pass's mutation runs, and the orchestrator's account that `tsc --noEmit` passes after the merge.

## Findings

This round opens no finding.

## Confirmations

```iadd
confirms: round-3#1
```
What holds: `chain-command-here.ts#inspectorHere` now takes the workflow `chain-command-stages.ts#owedHere` read (`apps/desktop/src/daemon/chain-command-here.ts:217-220`). `inspectedModuleHere`, `moduleUnchanged` and the import of `inspectorChoiceAt` are gone. The three callers pass that workflow: `stepHere` at `chain-command-stages.ts:285`, `gate` at `:459-461` and `inspect` at `:536-538`. So `inspect` reads the workflow once, at `owedHere`, and the dead `return` round 3 named no longer stands. `git grep -n "inspectorHere\|inspectedModuleHere\|moduleUnchanged" -- apps docs` prints no `inspectedModuleHere` and no `moduleUnchanged`. It prints `inspectorHere` at its definition, the file comment (`chain-command-here.ts:7`), the import, the three calls, and the docstrings at `chain-command-stages.ts:238`, `:452` and `:525` and at `daemon-chain-stage.ts:299`. Each docstring is true of HEAD: `inspect`'s now says the workflow is read at the head first, and `daemon-chain-stage.ts:296-306` describes the daemon's own method, which still reads the workflow. Round 3's paste-ready name `inspectorUnchangedHere` was not taken. The close gives its grounds: the frame names neither name. No reader breaks on the name, so this is a choice the frame leaves, judged as code. The fix replaced a mechanism, and the close's `answer:` lists what the replaced lines handled, matching round 3's table item for item. Item 1 is no bundle, item 2 is a choice, file or module that does not read, item 3 is a module the branch changed, item 4 is git failing to read a commit, and item 5 is the dead `return`, which was dropped. Items 1 to 3 are held by cases in `apps/desktop/test/chain-command-workflows.test.ts`: the new case at `:168`, the case at `:53`, which refuses `owed` where the key names a workflow with no file, and the case at `:134`. Item 4 is an exception the replaced lines passed through and caught nowhere, and the new code catches it nowhere either, so no decision stands at the callers for a case to hold. Executed for the search and the run of *Probes*, read for the rest.

```iadd
confirms: round-3#2
```
What holds: in `frame/design.md` `## Rule changes`, the four operations on *What no code reads yet* now quote #348's `to` (`frame/design.md:185-204`). The two `change` operations on *A workflow as data* now rewrite #348's sentence that a repository's workflow file names `rounds-then-inspection` (`:137-146`). The rows of `frame/plan.md` *Overlap with the release* for #347 and #348 (`frame/plan.md:69`, `:74`) state the merge order as it happened. The fold's probe output (`fold-3/out.txt`) placed 30 of 30. #801 merged after that probe ran, and its design changes `docs/architecture.md` *Code runs the order, the orchestrator judges*, a section this design also changes. So this round ran the probe again with #801's design placed after #653's and before this design. Every design placed every operation, #801's 10 of 10 and this design's 30 of 30. In the documents the probe drafted, a search for `rounds-then-inspection`, `other skeletons` and `다른 뼈대` prints only sentences that name both skeletons, or this design's own refusal sentence. The squash and merge commits each Overlap row names were checked with `git merge-base --is-ancestor`: each squash is in the second parent of its merge and not in the first. Executed.

What matched, the merge's resolution in `apps/desktop/src/daemon/daemon-chain-run.ts`: the conflict was the import line of `chain/step.ts`. The resolution takes this branch's import of `skeletonOf` and `stepUnder` together with #801's `type Settled`. It drops the base's `stepOwed`, because #801 adds no call of it. `git grep -n "stepOwed(" origin/release/v0.4.0 -- apps/desktop/src` prints the base's one call in the daemon's chain, at line 305, which this branch already replaced with `stepUnder`. At HEAD the same search prints only `chain/skeletons.ts:66` and the definition. Each name the resolution imports is used in the file. Executed.

What matched, #801's steps under each skeleton: #801 adds no kind to `Step`. Its new `Gate` value `chained`, the settlement's `follow-up` and `Standing.atThird` act inside the step `fix-pass`, through `step.ts#gateBefore` and the daemon's `else` branch at `daemon-chain-run.ts:363-383`. They also show in the `chains` that `owed` prints for a fix pass (`chain-command-stages.ts:292`). #801's diff of `step.ts` changes comments, types and `gateBefore`, and leaves `stepOwed`'s body as it was. Under `rounds-then-inspection`, `chain/skeletons.ts#ORDERS` gives `stepOwed` itself, so every step #801 reaches is owed as on the base. Under `inspection-alone`, `holding` refuses each step but a park and the route's judgment where `Review` reads `through the review chain`. Under `straight to the PR`, `stepOwed` owes no round and no fix pass, so neither the settlement, `chained` nor a follow-up can be reached there. `finding-chains.ts#chainsOf`, which `standing.ts` now calls for every routing, throws nothing (`grep -n throw` prints nothing), so reading `atThird` can stop no work item of either skeleton. The case of acceptance row 8 at `chain-skeletons.test.ts:138` takes #801's `atThird: []` in its `Standing` literal, which is the third file of the remerge diff. Read, and executed for the searches.

What matched, the merge's resolution in `apps/desktop/test/chain-command-stages.test.ts`: the import line keeps this branch's `workflowReader` and `skeletonRefusesSays` and #801's `linedRecord`, and each is used in the file. This branch's two cases of `inspection-alone` and #801's cases of `chains` both ran and passed in this round's run. Executed.

What matched, the fix pass's helper: `apps/desktop/test/chain-command-run.ts` gained the trailing `bundleDir` parameter of `run`. #801's change to the same file adds `chains` to `Owed`, and git merged the two with no conflict. Read.

What matched, the label of the suite: the fix pass labels its run as the 23 files `tests-reading.mjs` names, and the broad gate as the orchestrator's and `unverified`. It claims no broad gate. Read.

A gap named here and not a finding: the title of the new case at `apps/desktop/test/chain-command-workflows.test.ts:168` says the steps "read the workflow once, before the module is looked at". The case pins the sentences each refusal ends with, and it cannot observe how many reads happened. The close says the case was green before the change, so it holds behaviour the fix kept, not the read count. By `skills/code-review/SKILL.md` *The record*, a name that claims more than its case pins is named here.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` runs a work item's chain. This work's 11 lines read the step through `chain/skeletons.ts#stepUnder` and hand the skeleton to the records of the frame, the route and the directory, which are calls into the skeletons' module. So the file still holds one subject at 866 lines, 855 at the merge base. The 60 lines it gained since round 3 are #801's.

One subject: `apps/desktop/src/daemon/daemon.ts` builds the daemon from its subjects. This work's lines wire `skeletonAt` and the skeleton's reader, so the file still holds one subject at 865 lines, 862 at the merge base.

One subject: `apps/desktop/test/chain-command-stages.test.ts` holds the cases of the chain command's stage subcommands. This work's 60 lines run those subcommands under `inspection-alone`, so the file still holds one subject at 923 lines, 863 at the merge base.

One subject: `apps/desktop/test/role-bundle.test.ts` pins the role bundle's texts. This work's line pins the two bundle documents it rewrote, so the file still holds one subject at 882 lines, 881 at the merge base.

This round leaves nothing open. Next, in the order of `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*: the orchestrator's runs on the real path, then its broad run at the head after the merge, then the inspector's spawn.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite, the repository-wide lint and the typecheck after the merge. The orchestrator says `tsc --noEmit` passes, and this round did not run it (contract rule 2) | the broad gate, `node scripts/gate.mjs`. Its last run, at `5cc0e518`, comes before the merges of #348, #653 and #801 | The orchestrator, after the rounds settle |
| The daemon's chain on a real `claude` login under a workflow of `inspection-alone`, and the orchestrator's judgment there of a route left to it | `frame/questions.md` Q1, `gaps.md` *Not verified* | The owner, as the release's batch of 2026-12-04 keeps every run on a real login |
| The inspection, which stands behind HEAD and reads withheld | `inspection.md` | The inspector, at the head the orchestrator spawns it on |
| The fix pass's mutation runs and its `seen red` account, carried as claims | `trail/rounds/round-3.md`, the close of finding 1 | The inspector, where it weighs a case's power |

## Probes

| Command | Result |
|---|---|
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0`, from the repository's top | names `daemon-chain-run.ts` at 866 lines (855 at the merge base), `daemon.ts` at 865 (862), `test/chain-command-stages.test.ts` at 923 (863) and `test/role-bundle.test.ts` at 882 (881); exit 0 |
| `node apps/desktop/scripts/tests-reading.mjs <the 33 paths>`. The paths are those `git diff --name-only aeee439c d2a3cb18 -- apps` and `git diff --name-only beabc989 d011c655 -- . ':!agentory'` print | 108 test files |
| `OWLERY_BACKGROUND=1 sh heavy.sh node scripts/test-in-electron.mjs <those 108 files>`, in `apps/desktop`, at `d011c655` | exit 0: 106 files passed, 2 skipped; 1825 cases passed, 7 skipped |
| `python3 test_tmp_settle_order.py <plugin root> <the branch worktree> origin/release/v0.4.0`, under this round's scratch directory: the fold's probe with #801's design added after #653's, this design last | every design placed every operation; #801's design 10 of 10, this design 30 of 30; exit 0 |
| `git merge-base --is-ancestor <squash> <merge>^2`, and the same against `^1`, for each pair `frame/plan.md` *Overlap with the release* names | each squash is in its merge's second parent and not in its first |
| `git grep -n "stepOwed(" origin/release/v0.4.0 -- apps/desktop/src`, and the same at HEAD | on the base: the chain command, the daemon's chain at line 305, the stages before the build and the window's reading; at HEAD: `chain/skeletons.ts:66` and the definition alone |
