# Phase 1: 1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton

## What this phase found

### The frame against #347's merged code

The frame was written against #347's branch at `c5a586a0`, and #347 merged into `release/v0.4.0` as `9abd7d05` before this phase. The merged code matches what the frame read. `apps/desktop/src/daemon/workflow.ts` held `SKELETON` and `WORKFLOW_PAIRS` as the frame says. The readers of `stepOwed` outside `chain/step.ts` were the four that *Scope* item 4 lists. Only the line counts moved: `daemon-chain-run.ts` stood at 782 lines, not 775, and `workflow.ts` at 321, not 267. No gap of the frame was filled for a difference from #347.

### The names this phase exports, for phases 2 and 3

This answers the `left to the build` row of `frame/plan.md` *Alternatives considered* on the names of the exported units.

- `apps/desktop/src/shared/protocol-skeletons.ts` holds H1's table:
  - `SKELETON_NAMES` and `SkeletonName`;
  - `OWL_CHAIN_SKELETON`, which is `rounds-then-inspection`;
  - `SKELETONS`, where each name maps to its `stages`, as `RoleStage` pairs in file order, and its `routes`, as `RouteName`s, with `left` among them;
  - `INSPECTION_PAIR` and `isSkeletonName`.
  
  The window can import every one of them. Phase 3's approval line reads `SKELETONS[name].stages`.
- `apps/desktop/src/daemon/chain/skeletons.ts` holds the step each skeleton owes:
  - `stepUnder(skeleton, standing)` is the one entry every reader of the step calls.
  - `skeletonOf(workflow | null)` returns the Owl Chain's skeleton where no workflow was read.
  - `stagesRun(skeleton)` lists the skeleton's stage kinds, then `inspection`.
  - `skeletonRefusesSays(skeleton, standing)` gives H3's sentence.
  
  Phase 2's offers of a route can take the held routes from `SKELETONS[skeleton].routes`. The `Review` answers those routes write are private to `skeletons.ts` (`reviewsHeld`), so phase 2 exports them if it needs them.
- In `apps/desktop/src/daemon/workflow.ts`:
  - `holdsStage(workflow, pair)` answers whether a workflow's skeleton holds a pair.
  - `Workflow.stages` is now `Partial`.
  - `stageFor` throws `The workflow <w> runs the skeleton <s>, which holds no stage <stage>.` for a stage the skeleton does not hold.
- `routeJudgmentOf(answer, skeleton = OWL_CHAIN_SKELETON)` in `chain/judgments.ts` takes the skeleton as a parameter with a default. That keeps its many callers in the tests as they stand. `recordRouteJudgment` in `stages-before-build.ts` takes the skeleton as an explicit third parameter.
- `apps/desktop/test/chain-command-run.ts#writeAlone` writes the workflow `alone` of `inspection-alone` into a repository, with the key `Workflow` naming it. The cases of the daemon's chain, the chain command and the check use it.

### Where the skeleton is read

This answers the `left to the build` row on where the daemon reads the skeleton.

- **The daemon's chain** reads it in `ChainStageSubject.skeletonAt` (`daemon-chain-stage.ts`), through the workflow reader, at the head the standing was read at. `ChainRunSubject.runChain` calls it once per step, before `stepUnder`.
- **The window** reads it in `inspection-state.ts#stepAt`. `inspectionAt`, `workItemInspection` and `routeAt` take a `WorkflowReader` as an optional last parameter. Without one, the parameter defaults to a reader with no bundle, which runs the Owl Chain. `daemon-reads.ts` hands them the daemon's reader through `ReadsUses.workflowOf`. Phase 3's H5 field can be read beside the route in `routeAt`, which already reads the workflow at the same head.
- **The chain command** reads the workflow once per subcommand, in `chain-command-stages.ts#owedHere`.

Nothing of the skeleton is stored.

### Decisions, each with its grounds

- **The chain command now reads the workflow at every subcommand that reads a step**, not only at a stage it hands.
  - *Effect:* a pane whose `chain.js` has no role bundle beside it is refused at every such step.
  - *Grounds:* H3 refuses on the skeleton at each step, and the skeleton stands in the workflow. In a built app the bundle always stands beside `chain.js` (`build.mjs`). No case ran a command with no bundle.
  - *Judged against:* `frame/design.md` H3 and *Scope* item 4.
- **A workflow or a choice of a workflow that does not read now stops every step of the daemon's chain and of the chain command, the park and the rests among them.** Before this phase, the daemon read the workflow only at a stage's launch.
  - *Grounds:* the step cannot be read without the skeleton. Running the Owl Chain in its place would run a shape nobody chose, which #347's H5 refuses for a stage. H3 spares a park only for a routing the skeleton does not hold, because the batch's route question can correct that routing; no answer to the batch corrects a workflow file.
  - *Judged against:* `frame/design.md` H3; #347's H5 as `docs/iadd.md` *What no code reads yet* carries it.
- **One case of #347 changed its expected sentence.** In `test/chain-command-stages.test.ts`, the case "writes no verdict, with the sentence of the choice's refusal, …" (#347's acceptance row 5 and H6) used to expect `inspect` to refuse with the inspector's stop: "The inspector's session failed: its verdict names the workflow the inspected commit chooses, and the row `Workflow` … does not read: …".
  - *What changed:* `inspect` now reads the step under the skeleton of the workflow the head chooses. So the choice's own refusal comes first, word for word as `owed` gives it. No verdict is written, and the head does not move, as before.
  - *What is no longer reached:* the inspector's stop in `recordVerdict` for a workflow the inspected commit chooses that does not read. It is reached now only where the head's workflow reads and the inspected commit's does not. The order makes that rare, since a commit that changes the routing is itself the commit the inspection is owed on.
  - *Grounds:* the decision above, that every subcommand reads the skeleton. The case's promise, no verdict and the choice's sentence, holds.
  - *Judged against:* #347's H6, and `frame/design.md` *Scope* item 4.
- **`recordRouteJudgment` takes the work item's skeleton, and with it the step only changes which sentence stops a raced judgment.** `stepUnder` gives `route` under either skeleton wherever `stepOwed` does. A standing that owes another step stops the judgment either way, under `inspection-alone` with H3's sentence. *Scope* item 4 names the stages before the build among the readers of the step, so the parameter stays. A mutant that passes the Owl Chain's skeleton there is equivalent in every case and was not run.
- **H3's check reads the `Review` row alone.** It compares the row with the `Review` answers of the routes the skeleton holds, as `chain/routing.ts#JUDGED_ROWS` writes each. A route left to the orchestrator and not yet judged owes its judgment first.
  - *Grounds:* the two skeletons differ only on whether a round is owed, which the `Review` row decides in `stepOwed`. The pull request check reads the same row (`frame/design.md` *Grounding*, the probe).
  - *Judged against:* H1 and H3.
- **H3's sentence and the refusals of the form.** This answers the `left to the build` row on their words.
  - H3's sentence names the routing by its path, the row and its answer, the skeleton and the held routes, and ends with `so change the route with "Route…"`. It names each held route by its label in the window: `JUDGED_LABEL` for a judged route, and `ROUTE_OPTIONS`'s label for the route left to the orchestrator, followed by "until the orchestrator judges it".
  - The form's refusal of `skeleton` now names both skeletons: "the skeletons of this version are rounds-then-inspection and inspection-alone".
  - A file with more than one defect is refused at the first key the form reads. The order is #347's: `workflow`, then `skeleton`, then each stage in the skeleton's order, then `inspector`. That answers the `left to the build` row on which key comes first.
- **An entry of the `Models` row, or a recommendation of a model, for a stage the skeleton does not hold.**
  - `stagesInForce` lists only the stages the skeleton holds. A `recommend:` block for `round` or `fix-pass` is refused under `inspection-alone` as a stage the batch does not ask about (acceptance row 7).
  - Two readers were left as they stand. `daemon-route.ts#modelsAnsweredOf` would throw `stageFor`'s sentence for a hand-written `recommends: round` line under `inspection-alone`; it reads the batch's model answers, which `frame/plan.md` gives to phase 2 with the offers of a route. `stage-models.ts#stageModelsOf` gives the Settings dialog the bundle's Owl Chain, whatever a repository runs. Neither is a place *Scope* items 1 to 5 name. The reader is phase 2's builder.
- **Places of *Scope* item 9 this phase made false**, each rewritten in this phase's commit:
  - the file comment and the docstrings of `workflow.ts`, and the loader's refusal "the one skeleton of this version", with the three cases that pinned it in `chain-command-stages.test.ts`, `chain-workflow.test.ts` and `claude-role-launch.test.ts`, and those of `workflow.test.ts` and `workflow-repository.test.ts`;
  - the comment of `shared/protocol-roles.ts` on a new stage;
  - the module list of `chain/step.ts`'s comment, which now names `skeletons.ts`;
  - the comment of `inspection-state.ts` that `stepOwed` answers whether an inspection holds.
  
  For the `left to the build` row on further places beyond item 9, `git grep -n "one skeleton"` and `git grep -n "stepOwed"` over `apps` found no other comment, docstring or case name that says the tree holds one skeleton or that the order is `stepOwed`'s alone. Both searches are samples by wording.
- **Acceptance row 1's pull request stage gained its case after the phase's first close.** The read of the range from `53b471eb` to `667135ec` against `frame/design.md` found that the daemon case of row 1 in `test/chain-workflow.test.ts` routed the work to `stop`, so no case ran the pull request stage after a cleared inspection under `inspection-alone`. The case now routes it to a pull request and expects the stage `pull-request` to finish after the inspection. The code needed no change: `runChain` runs that stage at the step `cleared` whatever the skeleton. Grounds: row 1 says "where the routing sends it to a pull request, the pull request stage follows the cleared inspection", and invariant 7 of `docs/iadd.md` *What holds for every workflow* bounds that stage to `cleared`.

### Each unit that adds behaviour, broken once

`agentic mutate` ran after the commit `ec5546f0`, over each unit below, and each mutant went red. The runs' outputs stand in the builder's scratch directory.

| File | Units broken | Cases run | Result |
|---|---|---|---|
| `src/daemon/chain/skeletons.ts` | the park's and the route's pass of `holding`, each alone; the refusal of a `Review` row the skeleton does not hold; the order `inspection-alone` picks; `skeletonOf`'s read of the workflow; the inspection `stagesRun` appends; the `left` route writing no row; the end of H3's sentence | `test/chain-skeletons.test.ts` | 8 of 8 red |
| `src/shared/protocol-skeletons.ts` | `inspection-alone`'s routes; `isSkeletonName`; `inspection-alone`'s stages | `test/chain-skeletons.test.ts`, `test/workflow.test.ts`, `test/stage-models.test.ts`, `test/chain-orchestrator.test.ts` | 3 of 3 red |
| `src/daemon/workflow.ts` | `holdsStage`; `stageFor`'s refusal of a stage not held; the form's stages read from the skeleton the file names | the same four files | 3 of 3 red |
| `src/daemon/stage-models.ts` | `stagesInForce`'s filter by the skeleton | `test/stage-models.test.ts`, and the pane case of `inspection-alone` | red |
| `src/daemon/chain/judgments.ts` | the recommendations' filter by `stagesRun` | the same four files as above | red, at the case of acceptance row 7 |
| `src/daemon/chain-command-stages.ts` | `owedHere` passing the workflow's skeleton | the pane case of `inspection-alone` | red |
| `src/daemon/inspection-state.ts` | `stepAt` reading the work item's workflow | the same pane case | red |
| `src/daemon/daemon-chain-run.ts` | `runChain` reading the skeleton at the head | the five daemon cases of `inspection-alone` in `test/chain-workflow.test.ts` | red, at three cases |
| `src/daemon/daemon-chain-stage.ts` | `skeletonAt` reading the workflow | the same five cases | red, at three cases |

The first try at the mutant of `stagesInForce` wrote a line that does not parse. Its red counted no case. The run was taken again with a mutant that parses, and that run went red at the case of acceptance row 7.

### The renamed and removed units: the census

`SKELETON` and `WORKFLOW_PAIRS` were removed from `workflow.ts`. `OWL_CHAIN_SKELETON` and `SKELETONS` in `protocol-skeletons.ts` replace them.

`git grep -n "WORKFLOW_PAIRS\|\bSKELETON\b" -- apps` prints only the two test files that import `OWL_CHAIN_SKELETON as SKELETON`: `test/workflow.test.ts` and `test/workflow-repository.test.ts`. The existing cases of those two files pass at the new name.

`git grep -n "one skeleton" -- apps docs README.md README.ko.md pr-check`, run from the repository's top, prints nothing.

### Files past the size guide

The guide is that of `scripts/file-sizes.mjs`. This answers the `left to the build` row on the cut of each file grown past it. The proofer judges each file that `node scripts/file-sizes-notice.mjs --grew <base>` names.

- `apps/desktop/src/daemon/daemon.ts` stood at 848 lines and stands at 850. Its two new lines wire the readers of the skeleton into two subjects that already hold their uses. Each line is one use of one subject, so the file still holds the daemon's wiring alone.
- `apps/desktop/test/chain-command-stages.test.ts` stood at 762 lines and stands at 809. The new case runs `owed`, `round`, `fix-pass`, `gate`, `inspect` and `models` in a pane under `inspection-alone`. That is the subject of the file, the chain command's subcommands of the stages, so the case stays there.
- `apps/desktop/src/daemon/daemon-chain-run.ts` stands at 788 lines, under the guide.

### The screenshot run

The diff touches three paths that the `screenshots` entry of `Check inputs` selects:

- the new `src/shared/protocol-skeletons.ts`, which no renderer module imports yet;
- a comment of `src/shared/protocol-roles.ts`;
- the `stageFor` call of `test/screenshots-views.ts`, which now passes the pair, since a stage can be absent from the narrowed type.

Nothing the window draws changed, so this phase took no screenshot run. Phase 3 takes it over the same paths, by its *Verified by* cell.

### What this phase's real-path run needed beyond the chain command

The run is the *Verified by* cell's run with the built chain command. It took three hand-made steps, none of which the cell names; *Not verified* in `gaps.md` names what they leave unread.

- `start` refuses a branch with no commit after its base. A first commit of a `README.md` stood before it.
- Under a routing that names a crafter, a pane hands no build. `owed` printed the step `build` of phase 1 of 1 with that sentence. The build's code and the phase record were committed by hand. The record's commit carried `IADD-Built-By: crafter-1` in the trailer, in place of the daemon's crafter session.
- `inspect` refuses a verdict where no session is named as having built the work. Without that trailer, it refused the first try with that sentence.
