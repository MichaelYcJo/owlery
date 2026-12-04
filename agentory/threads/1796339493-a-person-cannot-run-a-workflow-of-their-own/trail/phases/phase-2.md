# Phase 2: 1796339493-a-person-cannot-run-a-workflow-of-their-own

## What this phase found

The phase is built in `6d5b5913`. The frame held as folded at `f0d4e155`: H1 to H5 of `frame/design.md` *Data & interfaces*, *Scope* items 4, 5 and 8 and the acceptance rows the phase's row of `frame/plan.md` *Phases* names answered what the build met, and no row was found false against the tree. The phase changes the meaning of no handover. H1 to H6 and H8, which the frames of #348, #349, #756, #768, #351 and #352 cite, read as they read before it.

### How the daemon's parts read the work item's workflow

`workflow-choice.ts#workflowReader(bundleDir)` gives the daemon's parts one reader of a work item's workflow at a commit, as *Scope* item 4 places it. It calls phase 1's `workItemWorkflow` with the bundle the daemon was given, and gives null for every work item where the daemon was given no bundle. `daemon.ts` makes the reader once and hands it to the role sessions, the route subject and the chain's stage. That is its only change beside comments.

- **A stage of the daemon's chain** reads the routing's `Models` row and the workflow together, at the worktree's head, before the session begins (`daemon-chain-stage.ts#ChainStageSubject.launchReads`). A `ModelsRowRefusal` or a `WorkflowRefusal` stops the stage with its sentence and starts no session, as H5 asks. The read of the `Models` row moved there from `daemon-route.ts`, where `routedModel` stood; the route subject no longer reads it.
- **The stage reaches the adapter with the start.** `RoleStart` gains `stage`, the role's stage in the work item's workflow (`adapters/adapter.ts`). The Claude adapter launches the role from it: the bundle's agent of the role, the stage's documents, a document of the repository's own from the text the stage holds, and the stage's model where the start names none. Where the start gives no stage, the adapter reads its own bundle's Owl Chain, as before. The tools and the places stay the grant's, whatever the stage holds.
- **The judgment of a route** reads the workflow through the same `launchReads` before its prompt is written (`daemon-chain-run.ts#runRoute`), so the stages' models it is given carry the workflow's rung of the work item's workflow (acceptance row 12). A refusal there stops the route stage like any other.
- **The batch's model answer** is compared with the stage's model in the work item's workflow, read at the worktree's head (`daemon-route.ts#modelsAnsweredOf`), so an answer of the workflow's model writes no `Models` row (acceptance row 12).
- **The Settings dialog** keeps the Owl Chain's models, through `daemon.ts#workflowNow`, since it knows no work item (*Scope* item 15).

### Decisions

- **The stage is passed to the adapter as a new field of `RoleStart`, and the adapter keeps its own read of the bundle for a start that gives none.** The frame says the daemon launches each role session from the work item's workflow (H4, *Scope* item 4) and does not say how the stage reaches the adapter. Reading the workflow in the daemon and handing the adapter the stage keeps git out of the adapter. A start that gives no stage, a daemon given no bundle, launches as it did before. Judged against H2, which keeps `agent` the bundle's definition of the role, and `docs/architecture.md` *Agent adapters* and *Rules that keep it portable*, which keep the adapter's events and starts vendor-neutral: the `Stage` the field carries names no vendor.
- **A role session outside any chain reads the worktree's head for every work item, where before it read it only for a work item with a directory.** The key of `agentory/config.json` chooses a workflow for a work item that has no directory too (H3), so the read cannot wait for a directory. A worktree whose head git cannot read still begins the session with no model chosen and no workflow read, and the session then fails with the sentence #127 gave it. The session no longer begins in the event-loop turn of the call. The two cases of #513 in `test/daemon-role-sessions-end.test.ts` held git at the first head read in the worktree. That read is now the launch's own. The first case now expects that one read before the close and none after it. The second holds the second head read, the one the run would start on, so it still shows what #513 protects: a close while that read waits asks the adapter for no run. Judged against H3 and H4.
- **The head is read once per launch, and the routing and the workflow are both read at that commit.** H4 asks for the workflow at the head when the stage is launched. Reading the `Models` row at the same commit keeps the model and the workflow of one launch from two commits. Judged against H4 and acceptance row 9.

### Choices from rows left to the build

- **Row 28 of `frame/plan.md` *Alternatives considered*, the comments outside *Scope* item 8's list.** The search found one more place this phase made false: the docstring of `daemon.ts#Daemon.startRoleSession` named `daemon-route.ts#RouteSubject.routedModel`, which this phase removes. It now names `routing-declaration.ts#ModelsRowRefusal` and the workflow's refusal. The reader is the proofer.
- **Row 29, the files grown past the guide.** `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` names `apps/desktop/src/daemon/daemon.ts`, at 848 lines, 841 at the merge base. The seven lines are the reader's wiring and the docstrings that name it, and the file still holds one subject, the daemon's root and its wiring. No other file the phase grew passed the guide: `daemon-chain-run.ts` stands at 782, `adapters/claude.ts` at 715, `daemon-role-sessions.ts` at 627 and `daemon-route.ts` at 587. The reader is the proofer.

### Item 8 of *Scope*, and the sample beyond it

Of the places *Scope* item 8 names for the daemon's chain, the phase rewrote these: the docstring of `start` in `adapters/claude.ts` and of `RoleAdapter.start` in `adapters/adapter.ts`, the comments of `startRoleSession` and `beginHeadless` in `daemon-role-sessions.ts`, the docstrings of `workflowNow`, `modelsAnsweredOf` and `stageModelsNow` in `daemon-route.ts`, the docstrings of the `bundleDir` option, `workflowNow` and `startRoleSession` in `daemon.ts`, the two comments in `main.ts`, and the name of the ledger's case in `test/daemon-role-sessions-ledger.test.ts`, which now says the stage of the work item's workflow, the Owl Chain the bundle holds.

Two places stay true and are kept. The names of the cases of `test/claude-role-launch.test.ts` at "launches each role on the model its stage names in the bundle's workflow file" and "starts no role session where the bundle's workflow is refused" describe an adapter given no stage, which reads the bundle's file as it did. The comment on `WORKFLOW_OF_THE_BUNDLE` in `test/screenshots-scene.ts`, and the line of `docs/design.md` on the finished work item's sheet, describe the scene's work items, which name no workflow, so their workflow is the bundle's Owl Chain. Neither file changed, so the screenshot run is not owed by them.

The search was `git grep -n -i "bundle's workflow\|workflow of the bundle\|loadWorkflow\|workflowNow\|routedModel\b\|its own bundle" -- apps/desktop/src apps/desktop/test docs`, at the tree that became `6d5b5913`. It is a sample by wording, and a statement that says the same in other words is not in it.

### The cases, and the rows they hold

`test/chain-workflow.test.ts` is new, of the layer `pty`, and holds the daemon's chain under a repository's own workflow:

- rows 1 and 4: the routing's row wins over the key. The round launches on the workflow's model with the workflow's own document as the head commit holds it, the inspection from the Owl Chain's module, and the ledger names what each stage was given;
- rows 5 and 7: a stage stops, with no session started and the refusal's sentence, for a row that does not read, a key naming a file the commit lacks, a file the form refuses and a committed `owl-chain.json`; a role session the view starts is refused the same way;
- row 8: a daemon starts while a registered repository's commits hold a refused file, and two of its work items run at once under two workflows;
- row 9: a commit between two stages that changes the workflow reaches the next stage, and a stage the daemon's end cut starts again at the head reads the workflow again;
- row 12: the judgment of a route is given the stages' models with the workflow's rung.

Beside it: `test/claude-role-launch.test.ts` holds the launch from a given stage (rows 4 and 13); `test/daemon-role-sessions.test.ts` holds a role session outside any chain under the key (rows 1, 4 and 5); `test/daemon-word-questions.test.ts` holds the batch's model answer under a repository's workflow, with the `Workflow` row kept through the judgment and the answers (rows 10 and 12); and `test/routing-declaration.test.ts` holds each of Owlery's rewrites of a routing keeping the `Workflow` row (row 10).

### Test-first and mutation

Each new case was run red against the base's source: `apps/desktop/src` was stashed with `git stash push -u -m phase2-red -- apps/desktop/src`, and the changed test files ran. Eleven cases failed on their assertions: the six of `chain-workflow.test.ts` (the round on `opus` where `sonnet` was expected, the stops never reached, the route's prompt without the workflow's rung), the launch from a given stage, the role session under the key, the batch's model answer (a `Models` row written), and the two refitted cases of #513 (the launch's head read absent, then a hold that never came). The case of row 10 in `routing-declaration.test.ts` passed against the base, since Owlery's rewrites already kept every row they do not name; the mutation run below shows it can fail.

`agentic mutate` ran over each unit that adds behaviour, after `6d5b5913`, with no `--bail 1` among the test words. Each mutant was red:

| File | Mutants | Red | What each took out |
|---|---|---|---|
| `workflow-choice.ts` | 2 | 2 | the reader's null for a daemon with no bundle, turned to null with one; the work item's directory, given as null |
| `adapters/claude.ts` | 2 | 2 | the given stage, read from the bundle in its place; the stage the start carries, not handed to `launchOf` |
| `daemon-role-sessions.ts` | 3 | 3 | the stage not handed to the adapter; the workflow of a session outside any chain not read; the stage not taken from the workflow read |
| `daemon-chain-stage.ts` | 3 | 3 | a `WorkflowRefusal` not turned into the stage's stop; the workflow not read; the `Models` row not read, run with `test/chain-start.test.ts` among the files |
| `daemon-route.ts` | 2 | 2 | the batch's model answer compared with no workflow; the route's models listed with no workflow |
| `daemon-chain-run.ts` | 1 | 1 | the route judgment given the models of no workflow |
| `routing-declaration.ts` | 3 | 3 | for row 10, run with `-t 'acceptance row 10'` alone: `withModels` reading the `Workflow` row as the `Models` row; the view's change taking out the `Workflow` row where it takes out `Merge`; the judgment writing the route into the `Workflow` row |

The three mutants of `routing-declaration.ts` are of no code the phase wrote. Owlery's rewrites kept every row they do not name before the phase, so row 10's case passed against the base, and these mutants show it fails where a rewrite touches the row.

### The phase boundary set

`node apps/desktop/scripts/tests-reading.mjs` over the paths the phase changes named 76 test files: 2 of the layer `logic`, 15 of `process`, 55 of `pty` and 4 of `app`. The 72 of the first three ran in one `node scripts/test-in-electron.mjs` call over the tree that became `6d5b5913`. 69 passed and 2 skipped. `test/pane-memory.test.ts` and `test/pane-first-start.test.ts` skip unless `OWLERY_PANE_MEMORY` or `OWLERY_PANE_FIRST_START` is `1`, as in phase 1. `test/daemon-role-sessions-end.test.ts` failed in the two cases of #513 the decision above fits; the file then passed alone, 14 cases. `pnpm run typecheck` passed.

The built-app suite, `OWLERY_BACKGROUND=1 pnpm --filter @owlery/desktop run test:app`, passed at `6d5b5913`: 25 files passed and 3 skipped by their own variables (`role-session.test.ts`, `screenshots.test.ts`, `pane-session.test.ts`). Of the four `app` files the listing names, `test/daemon-restart.test.ts`, `test/decisions-and-questions.test.ts` and `test/role-bundle-app.test.ts` ran and passed. `test/role-session.test.ts` skipped: it runs only where `OWLERY_ROLE_RUN` or `OWLERY_ROLE_REFUSAL` is set, and it starts a real `claude`, so `gaps.md` names it beside Q1. The phase changes no path the `screenshots` entry of `Check inputs` selects, so no screenshot run is owed.

### The run on the real path

The run *Verified by* names for this phase starts a role session of a real `claude`, which no agent of this release runs. It is `frame/questions.md` Q1, the owner's, and `gaps.md` *Not verified* holds it.
