# Phase 1: 1796340992-the-daemon-reads-only-the-owl-chains-inspector-module

## What this phase found

The phase is built in two commits. `cf5f39f1` holds the code and its cases. `d7dc73e8` adds the cases three surviving mutants called for.

### The frame held, and three facts of #347's merged code differ from what it read

The frame was written against #347's branch, and #347 merged into the base as `9abd7d05`. Its merged code holds each unit the frame names: `workflow.ts#workflowForm`, `workflow-repository.ts#repositoryWorkflowOf`, `#heldAt`, `#owlChainHeldSays`, `workflow-choice.ts#workItemWorkflow`, `#workflowChoiceAt`, and `inspection-records.ts`'s `workflow:` and `inspector:` lines. No fact the frame stands on changed, and the build follows the frame's H1 to H8. Three facts of the merged code shaped the build, and none was a gap in the frame:

- `owlChainHeldSays` named one file, `agentory/workflows/owl-chain.json`. It now takes the files to look for, so acceptance row 6 is the same sentence for `agentory/inspectors/owl-chain.json`. The sentence is #347's, unchanged.
- The bundle's loader refused a workflow naming another module with "the one inspector module this version loads is owl-chain". The Owl Chain's workflow is still held to `owl-chain`, and a repository's workflow now reads through `inspector-repository.ts#repositoryModules`. So the sentence now reads "the one inspector module the Owl Chain's workflow names is owl-chain", and `test/workflow.test.ts` holds the new words.
- The case that refused a repository's workflow naming `"mine"` as its module (`test/workflow-repository.test.ts`, under #347) stood on that old rule. It is removed. `test/inspector-repository.test.ts` holds the refusals of rows 4 and 5 in its place.

### Decisions, with their grounds

**The record template travels as `Stage.template`, apart from `documents`.** H6 asks for the template after the module's documents, with a line before it that says what it stands in place of. A template is no document: it is listed in the rules file's head with ", the template of your answer", and written after the line `claude-roles.ts#TEMPLATE_SAYS`. `rulesText` holds both and is shared by a pane's hand and the role session's launch, so by a reading of the code the daemon's launch already carries the template; no case of this phase runs that launch. Phase 2's cases of the role session's launch read it there. Phase 2's ledger entry names the documents the launch held; where it lists documents, the template is `stage.template`, not a member of `stage.documents`. Judged against `frame/design.md` H6 and *Scope* item 3.

**`inspect` reads only the module's name at the head.** `gate` and `owed` at the inspection read the whole workflow at the head through `chain-command-here.ts#inspectorHere`. When `inspect` did the same, #347's case "writes no verdict, with the sentence of the choice's refusal, where the routing of the inspected commit names a workflow by no name" failed. The choice's refusal reached the pane bare, where #347's acceptance row 5 gives it as the inspection stage's stop. `inspect` now calls `chain-command-here.ts#inspectedModuleHere`, which reads the module's name through `workflow-choice.ts#inspectorChoiceAt`. Where the choice does not read, it refuses nothing, and `stage-records.ts#recordVerdict` stops the stage with the choice's sentence as before. Judged against #347's acceptance row 5 and this frame's row 8.

**The verdict's `inspector:` name is read inside `recordVerdict`.** `recordVerdict` already read the workflow's name at the inspected commit. It now reads the module's name at the same commit through `inspectorChoiceAt`. So the chain command and the daemon's chain name the module through one reader, and no caller changes. Judged against `frame/design.md` H7.

**The cut of `test/chain-command-stages.test.ts`, a `left to the build` row of `frame/plan.md` *Alternatives considered*.** The phase's two cases took the file from 762 lines to 825, past the guide of 800. The seven cases on the work item's workflow move to `test/chain-command-workflows.test.ts`: the five #347 wrote and the two of this phase. The file holds one subject: the chain command under the workflow and the module a work item runs. `test/chain-command-stages.test.ts` holds 663 lines. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` at `d7dc73e8` printed that no file grew past the guide. The five moved cases are unchanged at the new path, and the boundary run below passed each. `test/chain-command-run.ts#moduleOnMain` is shared by the new file and `test/pr-check.test.ts`.

**Which key a module with more than one defect is refused at, a `left to the build` row.** The keys are read in the order `workflow.ts#moduleForm` reads them: the whole form's keys, then `inspector`, `checks`, `stage` (each of its keys in `stageAt`'s order) and `record`. Before any of them, `workflow-repository.ts#heldJson` refuses a file that is not plain, a file past the bound and a file that holds no JSON.

**The comment sample, a `left to the build` row.** At `d7dc73e8`, `git grep -n -i -E "one inspector module|only inspector module|inspector module (is|stays) the Owl Chain|module is the Owl Chain|this version loads|Owl Chain's (inspector )?module (alone|only)|names no other (inspector )?module" -- apps/ scripts/ ':!agentory'` printed only the bundle's sentence in `workflow.ts` and its case in `test/workflow.test.ts`, both rewritten above. A second sample, `git grep -n -i -E "module.{0,40}(Owl Chain's|owl-chain).{0,40}(every|always|alone|only)|(every|always|alone|only).{0,40}module.{0,30}(Owl Chain|owl-chain)" -- apps/`, printed one case name of this phase. The comments of `record-blocks.ts`, `test/workflow-repository.test.ts`, `test/pr-check-post.test.ts` and `test/pr-check-body.test.ts` that name `owl-chain` state what holds of the Owl Chain's module and hold. The text under `docs/` is the settle's, from `frame/design.md` *Rule changes*.

**The row citations of this phase's case names.** The read of the range before the close found five case names, in `test/chain-command-workflows.test.ts`, `test/claude-roles.test.ts` and `test/workflow-choice.test.ts`, that cited "acceptance row N" with no issue in files whose other cases cite "of #347", so each read as #347's row of that number. `7ec9dd43` adds "of #348" to each; `node scripts/test-in-electron.mjs` over the three files exited 0, 23 cases. A case name of `test/inspector-repository.test.ts` cites a row with no issue and stands, since that file holds this work's cases alone.

### The units phase 2 calls, a `left to the build` row

- `workflow-choice.ts#workItemWorkflow` gives the work item's workflow with its module read in. Its `inspector`, `checks`, `record` and inspection stage are the module's, and the stage carries `template` and the module's `own` texts. The daemon's chain already calls it, as read from the code, so phase 2 needs no new reader of the module for the role session's launch.
- `workflow-choice.ts#inspectorChoiceAt(worktree, directory, commit)` gives `{ workflow, inspector }` at a commit, and throws `workflow.ts#WorkflowRefusal`.
- `inspector-repository.ts#moduleChanged(worktree, name, head, base)` gives the paths of the module the branch changed since its fork from `base`, and `[]` for `owl-chain` without reading git. `#moduleChangedSays(name, paths)` is the refusal's sentence. Phase 2's stops of the daemon's chain (rows 7 and 8) call these two.
- `inspector-repository.ts#repositoryModules(held)`, `#moduleHeldAt(worktree, commit, name)`, `#inspectorNamed`, `#moduleNamedIn`, `#inspectorFileOf` and `#inspectorFolderOf`.
- `chain-command-here.ts#inspectorHere` and `#inspectedModuleHere` are the chain command's stops. The daemon's chain has none yet: before phase 2, it runs the gate and the inspection under a module the branch changed.
- `adapters/claude-roles.ts#TEMPLATE_SAYS` and `workflow.ts#Stage`'s `template`.

### How each new case was seen to fail

With `apps/desktop/src` stashed back to `b3b83695`, `node scripts/test-in-electron.mjs test/pr-check.test.ts test/chain-command-workflows.test.ts test/workflow-choice.test.ts test/claude-roles.test.ts test/inspector-repository.test.ts test/workflow-repository.test.ts test/workflow.test.ts test/inspection-records.test.ts` exited 1. Seven cases failed: the `inspector:` line and its read-back in `test/inspection-records.test.ts`, the template case of `test/claude-roles.test.ts`, the bundle's sentence in `test/workflow.test.ts`, both module cases of `test/workflow-choice.test.ts`, and the row 10 case of `test/pr-check.test.ts`. `test/chain-command-workflows.test.ts`, `test/inspector-repository.test.ts` and `test/workflow-repository.test.ts` failed to load, since `inspector-repository.ts` did not stand. Each case of those three was seen to fail case by case through the mutants below. `test/chain-inspection.test.ts`, `test/chain-roles.ts` and `test/claude-role-launch.test.ts` change only to name the new `inspector` party and the new argument.

### Mutation, through `agentic mutate` after `cf5f39f1`

- `inspector-repository.ts`, 9 mutants, under `test/inspector-repository.test.ts`: 8 failed a case. The guard that returns `[]` for `owl-chain` in `moduleChanged` survived, since `moduleChangedPaths` guards the same name. The guard spares a git call, so `d7dc73e8` adds a case that reads `owl-chain` against a base git cannot read. The mutant then failed it.
- `workflow.ts`, 6 mutants, under `test/workflow.test.ts`, `test/inspector-repository.test.ts`, `test/claude-roles.test.ts` and `test/workflow-repository.test.ts`: 6 failed a case.
- `workflow-repository.ts`, 5 mutants, under `test/workflow-repository.test.ts`, `test/inspector-repository.test.ts` and `test/workflow-choice.test.ts`: 3 failed a case. Two survived, each equivalent. `own === null ||` in `heldWithFolder` is there for the type, since `fileEntry` is `undefined` whenever `own` is null. The `..` guard of `ownPathsAmong` is #347's, moved: a path it lets through is refused by `folderReads` either way, so the guard changes which files are read and not what the reader gives.
- `workflow-choice.ts`, 7 mutants, under `test/workflow-choice.test.ts`: 5 failed a case. The refusal of a missing workflow file and of a file that holds no JSON object in `inspectorChoiceAt` survived. `d7dc73e8` adds both refusals to the case, and both mutants then failed it.
- `inspection-records.ts`, 2 mutants, under `test/inspection-records.test.ts`: 2 failed a case.
- `stage-records.ts`, 1 mutant, under `test/chain-command-workflows.test.ts` and `test/pr-check.test.ts`: failed a case.
- `adapters/claude-roles.ts`, 4 mutants, under `test/claude-roles.test.ts`: 4 failed a case.
- `chain-command-here.ts`, 4 mutants, under `test/chain-command-workflows.test.ts`: 4 failed a case.
- `chain-command-stages.ts`, 3 mutants, each stop at `owed`, `gate` and `inspect` removed, under `test/chain-command-workflows.test.ts`: 3 failed a case.

### The boundary runs

`node apps/desktop/scripts/tests-reading.mjs` over the 22 paths the phase changes named 112 test files: 17 of the layer `logic`, 28 of `process`, 57 of `pty` and 10 of `app`. The 102 of the first three ran in one `node scripts/test-in-electron.mjs` call at `d7dc73e8` and exited 0: 100 passed and 2 skipped. `test/pane-memory.test.ts` and `test/pane-first-start.test.ts` skip unless their own variables are set. The run printed five `pty` files past the layer's budget of 60 s, the longest `test/chain-pull-request.test.ts` at 110.6 s; all 102 ran at once, beside another worktree's run. `test/chain-inspection.test.ts`, one of the five, took 46.3 s in a run of 11 files earlier the same day. `pnpm run typecheck` exited 0 at `d7dc73e8`.

The built-app suite, `OWLERY_BACKGROUND=1 pnpm run test:app`, exited 0 at `d7dc73e8`: 25 files passed and 3 skipped by their own variables (`role-session.test.ts`, `screenshots.test.ts`, `pane-session.test.ts`).

The phase changes no path the `screenshots` entry of `Check inputs` selects, so no screenshot run is owed.

### The run on the real path

The built chain command (`node build.mjs <scratch>/built`), beside a link to `apps/desktop/node_modules`, run through the launcher `pane-chain.ts#writePaneChain` writes, with Electron as its node. The repository was made under the scratch directory. Its `main` holds `agentory/workflows/mine.json` naming the module `m`, `agentory/inspectors/m.json` (documents `skills/verify/SKILL.md` and `./guide.md`, model `sonnet`, record `./record.md`), the two files of `m`'s folder, and a `config.json` whose `Workflow` is `mine` and whose `Check inputs` leaves the records root out of the broad gate's input. Its branch `feat/greet` holds one commit. The proofer's and the inspector's answers were made by `test/chain-roles.ts`'s helpers from the prompts the command wrote.

- `models` printed `inspection` on `sonnet` from the workflow, and every other stage on `opus`.
- `start`, `owed`, `round` and `gate` each exited 0. `owed` then printed the inspection with `"agent":"owlery:inspector","model":"sonnet","from":"workflow"`. Its rules file lists `skills/verify/SKILL.md`, then `agentory/inspectors/m/guide.md` as the repository's own, then `agentory/inspectors/m/record.md` as the repository's own and "the template of your answer". It holds the guide's committed text, the line of `TEMPLATE_SAYS` and the template's text.
- `inspect` exited 0 and committed `inspection.md`, whose verdict block reads `Verdict: cleared`, then `built-by: the session`, `inspected-by: agent-inspector`, `model: owl-large`, `rules: owlery 0.3.4`, `workflow: mine`, `inspector: m`.
- The pull request check, `pr-check/skills/code-review/scripts/chain_check.py --baseline main` started as `test/pr-check-cases.ts#run` starts it, with a ready pull request and no body, exited 0.
- After a commit of the branch that changes `agentory/inspectors/m/guide.md`, `owed` exited 1 with `moduleChangedSays`, naming `agentory/inspectors/m/guide.md`.
- With `agentory/inspectors/owl-chain.json` committed, `owed` exited 1 with the sentence of `owlChainHeldSays`, naming that file.
