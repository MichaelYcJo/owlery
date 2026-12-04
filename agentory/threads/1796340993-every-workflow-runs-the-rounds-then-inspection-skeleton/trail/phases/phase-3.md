# Phase 3: 1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton

## What this phase found

### Decisions, each with its grounds

- **`WorkItem.skeleton` follows `roles` through every place that carries the reading of a branch.** `routeAt` returns it beside `route`, `reviewed` and `roles`, and `daemon.ts`'s `branches` map, `daemon-reads.ts`, `daemon-creation.ts`, `daemon-work-items.ts#BranchReading` and `workItemOf` carry it. The look keeps none, as it keeps no `roles`.
  - *Grounds:* H5 says the field is "read with the route at each read of the branch". The daemon without a role bundle reads no workflow, so it sends the Owl Chain's name (`skeletonOf(null)`), and a work item whose creation set a null reading sends null, as `roles` does.
  - *Judged against:* `frame/design.md` H5 and `frame/plan.md` *Alternatives considered*, the row on where the daemon reads the skeleton (left to the build).
- **The workflow is read at every head, and the order only where `Inspection` is `none`.** Before this phase `routeAt` read the workflow only inside `stepAt`, under that condition. H5 needs the name under every route, so `skeletonAtHead` reads it for each head and returns null where the choice or the file does not read (`WorkflowRefusal`). A head whose route takes no inspection reads the workflow twice, once for the name and once in `stepAt`. I did not merge the two reads: `stepAt` is also `inspectionAt`'s and its refusal becomes a `ChainStop` there.
- **The line filters the route's places by `skeletonRuns`.** The function stands in `shared/protocol-skeletons.ts` beside the table, so the window holds no second table of roles (the plan's row on `inspection-alone`'s line). It reads `INSPECTION_PAIR.role` for the inspector and the skeleton's stage kinds for every other role. An unknown name, a null and an absent field filter nothing (`isSkeletonName`). A place that something says of, such as a question that names the proofer or a round record, still stands, as acceptance row 12 states.
- **The scene's work item is stored, as the frame's text for `docs/design.md` says.** It is the eleventh of `WORK_ITEMS` and of `STORED`, after the two handed over, so no id of an earlier work item moves. Its branch holds one commit with `agentory/workflows/alone.json` and its routing, which names the workflow in a `Workflow` row and holds the whole Owl Chain's rows, and its chain is stored `stopped` with no stage and the sentence `chainStoppedSays(skeletonRefusesSays(...))`, the sentence the daemon's chain stores at that stop. The workflow's file is the bundle's `owl-chain.json` with the stage kinds `SKELETONS["inspection-alone"]` holds.
- **The view says "1 commit" in the crafter's place, not "Your session".** The commit that holds the workflow's file is not a commit of the records alone, so `buildCommits` counts it. The first run of the view waited for "Your session" and failed on that. I changed the view's wait to "1 commit" and kept the scene: a work item under a repository's own workflow does commit that file, so its crafter's place counts it.

### Gaps of the frame I filled

- **`docs/design.md` says the screenshot run makes eighteen work items and the view names its place in a list.** The scene's count and the shot lists of `test/screenshot-command.test.ts` (234 files for three themes, from 228) changed with the new view `inspection-alone`, which stands after `inspection-only` in `VIEWS`. The frame's *Rule changes* hold the document's text; no frame row named the test's counts. Filled; the proofer reads them.
- **`WorkItem.skeleton` is in `WORK_ITEM_FIELDS` of `test/daemon-run.ts` and in the three tests that list the fields a look drops.** Same reason.

### Seen red

- The two new cases, the approval line's (`test/view-approval-line.test.ts`) and the daemon's (`test/daemon-route-work-item.test.ts`), failed with `apps/desktop/src` stashed to the HEAD of the phase's start: the line drew three places where two stood, and the daemon sent `undefined` for each work item. The output is `red.txt` in the scratch directory. The case of `skeletonRuns` in `test/chain-skeletons.test.ts` was not run against the base: its function did not exist there, so it fails on the import.
- The daemon's case was widened after the first mutation run (below) with a work item on the review route under each skeleton.

### Each unit that adds behaviour, broken once

`agentic mutate` ran after the commit `1907240b`.

| File | Mutants | Result |
|---|---|---|
| `src/shared/protocol-skeletons.ts` (`skeletonRuns`) | 3 | 3 red |
| `src/renderer/view/approval-line.ts` | 4 | 4 red |
| `src/daemon/inspection-state.ts` (`skeletonAtHead`, the four returns of `routeAt`) | 5 | 5 red, after a first run that left two alive: the catch of the order's `ChainStop` and the second try-return had no case, which the review-route work items of the daemon's case now hold. A first mutant of the unrouted return named an identifier the file did not import, which the daemon's catch turned into a null: it did not test the line, and the second run uses the literal |
| `src/daemon/daemon-work-items.ts` (`skeleton: read.skeleton`) | 1 | red |
| `src/daemon/daemon-reads.ts` (the map's `skeleton`) | 1 | red |

`src/daemon/daemon-creation.ts` and `src/daemon/daemon.ts` hold the field's initial null and the map's type: no behaviour to break.

### The screenshot run, the view and its approval line

`OWLERY_BACKGROUND=1 OWLERY_SCREENSHOT_DIR=<scratch>/shots sh heavy.sh pnpm run screenshots`, in `apps/desktop`, at `85b3c994`: 1 file, 1 case passed, 78 PNG files (39 views in Night watch's two appearances). *Executed.* I opened `night-watch-dark-inspection-alone.png` and `night-watch-light-inspection-alone.png`.

- Both show the right column's approval line after the heading with "Whole Owl Chain": the crafter's place with "1 commit" and the inspector's with "Not started", joined by a rule, and no proofer's place between them. The view's foot says "No inspection yet" and then the stopped chain's sentence, which names the routing's path, `Review`, `through the review chain`, the skeleton `inspection-alone` and the routes it holds.
- Read against `docs/design.md` *Components and their states*, the row *The approval line*, as `## Rule changes` writes it: a role whose stages the skeleton does not run has its place out of every route, so the whole Owl Chain's rows hold the crafter's and the inspector's places there. The line holds those two. The dark and the light views draw the same places, each place's mark in its theme's colours. *Read*, by me: no person read it.
- The view's header reads "Needs you, 20 min", which the sidebar's line shares: it is the stopped chain's state in the line's rule (`line.ts`, row `stopped`), not this work's text.

The two shots are in the work item's `screenshots/` folder, and `gaps.md` names them. Register's and Desk's were not made (`gaps.md` *Not done*).

### The runs

- The files `tests-reading.mjs` names for the 17 paths this phase changed: 127 files, 120 passed, 4 skipped and 3 failed (`test/daemon-creation.test.ts`, `test/daemon-inbox.test.ts`, `test/screenshot-command.test.ts`), each on the stale expectations the field and the view made. I changed them and ran the three again: 60 cases passed. *Executed.* The 3 files are the only ones that ran before the daemon's case was widened and the view's wait changed; `test/daemon-route-work-item.test.ts` ran again after the widening (14 cases passed) and the screenshot run ran the view.
- `pnpm run typecheck`: exit 0 at the last source change. *Executed.*
- `OWLERY_BACKGROUND=1 pnpm run test:app`: 25 files passed and 3 skipped, 279 cases passed, exit 0. *Executed.*
- `git grep -n "one skeleton" -- apps docs README.md README.ko.md pr-check` prints nothing (exit 1). *Executed.*
- `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` names `src/daemon/daemon.ts` (864 lines, 861 at the merge base: this phase added the comment's words and the map's field, and the file still composes the daemon from its subjects) and two test files phase 2 grew. *Executed.*
- The suite whole and the broad gate: not run. The orchestrator takes them.
- The text of `docs/iadd.md`: the settle's write from `frame/design.md` *Rule changes*, and the proofer reads it there. I wrote no document of the policy root.

### Places of *Scope* item 9 this phase made false

The docstring of `approvalPlaces` (the places come from the route and the `Planning` row alone) now names the skeleton. `routeAt`'s docstring said the order alone was read at a head, and says the workflow is read at each. `git grep -n "holds the places of the whole Owl Chain" -- apps` finds the docstring of `approvalPlaces` alone, which states the work item that carries no route. The `docs/design.md` line that says "seventeen invented work items" is the settle's to rewrite, as `## Rule changes` states.
