# Phase 2: 1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton

## What this phase found

### Where the frame and its acceptance row disagree: the route `left`

`frame/design.md` H1 gives `inspection-alone` the routes `left`, `inspection` and `direct`. Acceptance row 5 and phase 2's *Verified by* cell say the pane's route question prints the inspection alone and `direct` and no other route. The two cannot both hold for the question's options: `left` is "the whole Owl Chain, or the work already built", and its hint in `ROUTE_OPTIONS` names the Owl Chain's four routes.

This phase built to row 5. `routeQuestions(skeleton)` offers `left` only where the skeleton also holds `whole`, so `inspection-alone` holds `left` in `SKELETONS[...].routes` (H1, and H3's check of a routing) and the question never offers it. A routing that already says `left` stays valid under `inspection-alone`, so a person who wrote it is not refused. This is a gap of the frame that I filled. The orchestrator or the proofer reads the choice, and the frame's author may want to change H1 or row 5.

### Decisions, each with its grounds

- **A skeleton names the route nobody chose (`unchosen`).** `Skeleton` in `src/shared/protocol-skeletons.ts` gained `unchosen`, which is `whole` for `rounds-then-inspection` and `inspection` for `inspection-alone`.
  - *Grounds:* a first start with no answer wrote the Owl Chain's rows, and under `inspection-alone` those rows fail H3 at the next step. The issue's first *Done when* line says a work item under that workflow runs to a cleared inspection with no round.
  - *Judged against:* `frame/design.md` H1 and H3, and *Scope* item 6.
- **The first start of the daemon's chain (`chainDirectory` in `daemon-chain-run.ts`) writes the skeleton's unchosen route.** *Scope* item 6 does not name this place. It is a gap of the frame filled from H1's sentence: "every place that writes a route takes the routes the skeleton holds". It reads the skeleton only where no answer was given and no directory already names the branch. A case in `test/chain-workflow.test.ts` runs it.
- **The chain command's `start` does the same** through `skeletonHere` and `declaredDirectory(..., skeleton)`. With no daemon answering, `start` writes the inspection alone under `inspection-alone` (the real-path run below).
- **`routeQuestions(skeleton)` offers each route the skeleton holds, and groups `review` and `direct` under `apart` only where both are held.** Under `inspection-alone` the question's options are the inspection alone and `direct`, each its own option, and `apart` is absent. The destination question names `review` only where held.
  - *Judged against:* acceptance row 5.
- **The batch's route question (`routeQuestion(routing, skeleton)`) is the held routes intersected with the existing rule.** The Owl Chain's behaviour is unchanged. A batch answer of `direct` writes no look step, so it is not newly opened under `inspection-alone`. A judged inspection under `inspection-alone` has one option. A routing whose route the skeleton does not hold gets no question (it returns null), and H3's park deals with it.
- **The orchestrator's judgment prompt lists the held routes and says so** (`routePrompt(..., skeleton)` in `chain/judgments.ts`). `routeJudgmentOf(answer, skeleton)` stops the chain with a sentence that names the held routes where the answer names another route. The bundle's `agents/orchestrator.md` says the same, and tells the orchestrator to choose the offered route that runs the most where a ground points to one it is not offered (H4). The judgment itself is Q1's, the owner's, and no `claude` ran.
- **`choose-route` reads the workflow in the worktree after the worktree check and before it builds the question** (`skeletonHere`). It refuses a label not printed with the sentence it had before. This extends phase 1's decision that every subcommand of the chain command reads the workflow.
- **The two readers phase 1 left.** `modelsAnsweredOf` (`daemon-route.ts`) and `stageModelsOf` (`stage-models.ts`) give no model for a pair the workflow's skeleton does not hold (`holdsStage`), where each threw or listed it before.
- **`recordIssue` is not passed the skeleton.** It is usually given an answer. A null answer under `inspection-alone` would write the Owl Chain's rows. *Not done* in `gaps.md` names it.
- **`runReframe` takes the skeleton and no case reaches it** (see the table).

### The real-path run

The run is the *Verified by* cell's, in the part the builder can take. `dist` was built with `node build.mjs <scratch>/dist` from `apps/desktop` at `ad877ee0`, and the launcher `owl-chain` runs `chain.js` with Electron's Node. The repository is at `<scratch>/real/repo`: a commit holding `agentory/config.json` with `"Workflow": "alone"` and `agentory/workflows/alone.json` (skeleton `inspection-alone`), then a branch `work` with one commit and no `routing.md`.

- `owl-chain choose-route` printed: "No daemon of Owlery answers on this pane's socket, so a route answered here would be kept nowhere. ... `start` then writes the route the work item's workflow writes where nobody chose one, the whole Owl Chain or, under a workflow that runs no review round, the inspection alone ...". *Executed.*
- `owl-chain choose-route --answer "Whole Owl Chain"` was refused: `"Whole Owl Chain" is none of the labels choose-route printed: "Inspection only", "Direct, no records", "Open the pull request", "Stop at the branch".` *Executed.* The labels printed are the held routes and the destination question's.
- `owl-chain start --base main` wrote `routing.md` with `Review | straight to the PR` and the sentence "The work item's workflow runs the skeleton inspection-alone, which runs no review round, so the routing holds the inspection alone." *Executed.*

What this run did not reach: the cell asks for the built app started in the background, and `choose-route` printing the question with a daemon answering. I did not start the app. The question's printed options under `inspection-alone` are *executed* only by the in-process cases of `test/chain-command-setup.test.ts` (a real daemon socket on the process layer), not by the built app. `gaps.md` names it.

### Each unit that adds behaviour, broken once

`agentic mutate` ran after the commit `ed587003`, and again over the cases of `ad877ee0` for the survivors. Outputs are in the scratch directory.

| File | Mutants | Result |
|---|---|---|
| `src/daemon/chain/routing.ts` | 9 | 9 red |
| `src/daemon/chain/judgments.ts` | 6 | 6 red |
| `src/shared/protocol-skeletons.ts`, `src/daemon/stage-models.ts`, `src/daemon/daemon-route.ts` | each alone | red |
| `src/daemon/chain-command-setup.ts` | 5 | 4 red, 1 survived: `directories.length === 1 ? (directory ?? null) : null` replaced by `null` |
| `src/daemon/stages-before-build.ts` | 5 | 3 red, 2 survived (`recordRouteJudgment`'s `routeQuestion(text, skeleton)` and `recordFrame`'s `batchAtFrame` skeleton); after the cases of `ad877ee0`, 2 of 2 red |
| `src/daemon/daemon-chain-run.ts` | 4 | 2 red, 2 survived (`runFrame`'s and `runReframe`'s skeleton); after the cases, `runFrame`'s is red |
| `src/daemon/chain-command-stages.ts` | 1 | survived; after the pane case of `ad877ee0`, red |

Two mutants still survive. `runReframe`'s skeleton has no case: the reframe stage's batch is built by the same `recordFrame` that `runFrame` calls, and I wrote no case that runs a reframe under `inspection-alone`. The `skeletonHere` mutant gives the same output wherever a single directory names the branch, since the skeleton does not read the directory; I judged it equivalent in output and did not chase it. Both stay in `gaps.md`.

### Cases seen red

Each new case was run against the tree with `apps/desktop/src` and `role-bundle` stashed to the base, and failed there. The output is `red.txt` in the scratch directory.

### Places of *Scope* item 9 this phase made false

`routing.ts`'s docstrings, the comments of `chain-command-setup.ts`'s `NO_DAEMON_ROUTE_SAYS`, `daemon-chain-stage.ts`'s `skeletonAt`, `agents/orchestrator.md` (frontmatter, Job and the offers), and `skills/inspection/SKILL.md`, and the pinned strings of `test/role-bundle.test.ts`. `git grep -nE "four routes|one of four|writes the whole Owl Chain"` over `apps`, `docs` and the READMEs finds two statements left: `routing.ts:79`, which describes the Owl Chain's own four routes and is true, and `docs/design.md:489`, a policy document the settle rewrites, not this phase.

### Files past the size guide

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` names three. `daemon.ts` grew by the base's own changes and none of this phase's. `test/chain-command-stages.test.ts` grew 13 lines in this phase for the pane case of `inspection-alone`, the subject of the file. `test/role-bundle.test.ts` grew by one line, its pinned strings.

### The runs

- The phase-boundary run: the 112 files `tests-reading.mjs` names for the changed paths, 108 passed and 4 skipped (1982 cases passed, 12 skipped), exit 0. *Executed.*
- `pnpm run typecheck`: exit 0 on the last source change. *Executed.*
- `OWLERY_BACKGROUND=1 pnpm run test:app`: 25 files passed and 3 skipped, 277 cases passed, exit 0. *Executed.*
- The suite whole and the broad gate: not run. The orchestrator takes them.

## The merge of the base at `2991c900`

`2991c900` merges `origin/release/v0.4.0` at `e41fc2aa`, #699's squash, into `3bbfe720`. #699 gives each stage's model a range the person allows, and lets the judgment of a route apply a model inside it. This phase made the same functions read the work item's skeleton, so the two sides changed the same signatures.

### The resolved conflicts

Git stopped in nine files, and each resolution keeps both sides.

- `src/daemon/stage-models.ts`: `stageModelsOf` and `stagesInForce` take #699's `ranges` and keep this phase's `holdsStage` filter, so a stage the skeleton does not run shows no workflow model and is not in force.
- `src/daemon/daemon-route.ts`: the model a stage falls back to reads both `holdsStage` and the stage's range.
- `src/daemon/chain/judgments.ts`: `routeJudgmentOf(answer, skeleton, open)` takes both parameters, the skeleton first. Where `open` is null, a choice may name a stage after the batch that the skeleton runs, as this phase wrote it. Where `open` is given, the choice is read against it, as #699 wrote it.
- `src/daemon/stages-before-build.ts`: `routeStage` takes the skeleton and returns #699's `open`, and `recordRouteJudgment` keeps the skeleton parameter.
- `src/daemon/daemon-chain-run.ts` and `src/daemon/chain-command-stages.ts`: each passes both the skeleton and the open stages. In the pane's `route` step, #699's second read of the workflow (`workflowHere`) is dropped, because this phase already reads the workflow once before any prompt is written.
- `src/daemon/inspection-state.ts`: the docstring of `routeAt` holds #699's `models` and this phase's `stepAt`.
- `test/chain-judgments-route.test.ts`: #699's case keeps its wording, because the merged prompt prints the stage's range after its model. The case also passes the skeleton to `recordRouteJudgment`.
- `test/chain-orchestrator.test.ts`: both sides' cases stay. This phase's case now expects `range: null` on each choice, because the merged reader gives each choice a range.

### The carries

A carry is a line of one side that the merged tree holds in another form. Each of the following carries #699 into this phase's code, or this phase into #699's.

- #699's calls of `routeJudgmentOf(answer, open)`, in `daemon-chain-run.ts`, `chain-command-stages.ts` and `test/chain-orchestrator.test.ts`, are now `routeJudgmentOf(answer, skeleton, open)`.
- #699's calls of `recordRouteJudgment` without a skeleton, in three places of `test/chain-judgments-route.test.ts` that git merged without a conflict, now pass `OWL_CHAIN_SKELETON`.
- This phase's calls of `stageModelsOf` and `stagesInForce` without ranges, in `test/stage-models.test.ts`, which git merged without a conflict, now pass `() => null`.
- `judged-models.ts#stagesOpen`, which #699 added, takes the work item's workflow and lists only the stages its skeleton runs. Its callers pass it: `daemon-route.ts#RouteSubject.routeModelsOf`, `chain-command-stages.ts#routeModelsHere` and `chain-command-stages.ts#openHere`, which now takes the workflow. #699's cases in `test/judged-models.test.ts` pass `null`, every stage.

### The decision beyond the conflicts: the open stages follow the skeleton

Without the last carry, the merged tree lists `round` and `fix-pass` as open to the orchestrator's choice under `inspection-alone`. `routePrompt`'s `openSays` would then print each of them with an empty role, because `stagesInForce` no longer lists them, and the reader would accept a choice for a stage that never runs. *Scope* item 5 of `frame/design.md` states that the stages' models a work item lists are its skeleton's stages (acceptance row 7), so the open stages follow the skeleton, as `stagesInForce` does.

The new case in `test/judged-models.test.ts` builds each workflow from `SKELETONS` and not from the role bundle, because reaching the bundle needs a row of `PATH_READERS` in `scripts/suite-reads.mjs`. With the `holdsStage` line of `stagesOpen` deleted, it failed on its `inspection-alone` line, and it passes with the line restored. The output is `red-judged-models.txt` in the scratch directory.

### Both sides' hunks in the merged tree

A script in the scratch directory, `check_hunks.py`, takes each added line of a diff and looks for it in the merged tree. `check_removed.py` looks for removed lines still there. Both ran over `git diff e41fc2aa^ e41fc2aa -- apps/`, `2c68cf20..3bbfe720` and `097bf26c..3bbfe720`. No removed line came back. Each added line it did not find is one of the resolutions or carries above. It also found one line I broke while resolving, the missing space in `const again = git(...)`, and I fixed it before the commit.

### The runs

- `pnpm run typecheck`: exit 0 on the merged tree. *Executed.*
- The 85 files of the layers `logic`, `process` and `pty` that `tests-reading.mjs` names for the seven conflicted source files, with `test/judged-models.test.ts`: 84 passed. `test/judged-models.test.ts` failed at load, because the first form of the new case reached the role bundle. After the case was rewritten, it ran again with `test/file-sizes.test.ts` and `test/citations.test.ts`, and the three passed. *Executed.*
- The 9 built-app files of that listing: 7 passed and 2 skipped (`test/role-session.test.ts` and `test/screenshots.test.ts`), exit 0. *Executed.*
- The suite whole and the broad gate: not run. The orchestrator takes them after the merge.
