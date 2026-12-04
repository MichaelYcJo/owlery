# Review round 1: 1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton

```iadd
target: d31b71cd against origin/release/v0.4.0
```

This round read the branch against `origin/release/v0.4.0` at `7b71be2b`, the merge base: three build phases, the merge `2991c900` that phase 2 resolved by hand, the merge `df60d663` resolved by hand in `workflow.ts#stageAt` against #756, and the clean merge `d31b71cd` of #545. It is the first round, so nothing is carried from an earlier record. The phase records' mutation runs and their `seen red` claims are carried as claims and were not run again; the one place this round tested a claim of a run, phase 3's run of the listed files, is finding 1.

The findings stand in causal order. Finding 1 is a case the phase's own field list broke, which the suite now fails. Findings 2 and 3 are defects of the daemon's code that a person or the machine pays for. Finding 4 is a sentence of the frame that the build does not match, which the inspector reads against the build. Finding 5 is a case the frame promised and the build wrote for one skeleton alone. Finding 6 is a pair of the frame's rule changes that the settle would write as one passage in two policy documents.

## Findings

### 1. The case of an archived work item's fields fails, because the field list gained `skeleton` and the case's exclusions did not

```iadd
severity: must
kind: unforeseen defect
location: `apps/desktop/test/daemon-repositories.test.ts:82-83`
evidence: executed `OWLERY_BACKGROUND=1 sh heavy.sh node scripts/test-in-electron.mjs <the 135 files node apps/desktop/scripts/tests-reading.mjs names for the change's paths>` in `apps/desktop` at `d31b71cd`, 1 failed, 130 passed, 4 skipped; executed `git grep -n -E 'key !== "roles"|roles: _roles|no .roles.' -- apps/desktop/test apps/desktop/src`; read the phase 3 run outputs in the phase's scratch directory, `narrow.txt` line 905 and `changed.txt`
```

Why it matters: the broad gate runs this file and fails, so no inspection can be owed until it is fixed. The case "lists an archived work item in `archived` and not in `workItems`…" compares the keys of an archived work item with `WORK_ITEM_FIELDS` less the fields the daemon sends only for a branch it has read. Phase 3 added `skeleton` to `WORK_ITEM_FIELDS` in `apps/desktop/test/daemon-run.ts` and to the exclusion lists of `daemon-creation.test.ts`, `daemon-inbox.test.ts` and `daemon-reads-branches.test.ts`. It did not add it here, so the expected list holds `skeleton` and the archived work item, whose branch the daemon never read, carries none. The run at `d31b71cd` failed on line 83 with exactly that one key: `- "skeleton"`.

The search on the class, every place that lists `roles` among the fields of a branch's reading, printed five test places. Four already carry `skeleton`; `daemon-repositories.test.ts:82-83` is the fifth. The search is a sample by wording, and the comment of `daemon.ts#branches`, which lists the reading's fields in prose, is read below in *What matched*.

Why phase 3's run missed it: the claim in `trail/phases/phase-3.md` *The runs* is that the 127 listed files ran with 3 failures, which were repaired and passed when run again. The phase's `changed.txt` holds 17 paths, and `apps/desktop/test/daemon-run.ts` is not among them. The first run passed `daemon-repositories.test.ts` (`narrow.txt` line 905), because at that point `WORK_ITEM_FIELDS` did not yet hold `skeleton`. The repair of the three failures then added `skeleton` to `WORK_ITEM_FIELDS` in `daemon-run.ts`, and the second run took only those three files. `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/daemon-run.ts` names 34 test files, `daemon-repositories.test.ts` among them. `docs/testing.md` *The runs of a work item* has a phase list the paths it changes with that command before it hands back. Here the paths the repair changed were never listed, so the files that read them never ran.

```ts
    // The daemon reads no archived work item's branch, so one it has not read since it started carries no `inspection`, no `took`, no `roles`, no `skeleton` and no `buildCommits`.
    expect(Object.keys(ready.archived[0]!).sort()).toEqual(WORK_ITEM_FIELDS.filter((key) => key !== "inspection" && key !== "took" && key !== "roles" && key !== "skeleton" && key !== "buildCommits"));
```

```iadd
verdict: fixed 56b62617
answer: Added `skeleton` to the exclusion list of `daemon-repositories.test.ts:83` and to its comment. The case was red before the edit (`- "skeleton"`, 1 failed of 22) and is green after (22 passed). The class: `git grep -n WORK_ITEM_FIELDS -- apps/desktop/test` prints `daemon-creation.test.ts:78` and `:104`, which the phase already fitted, `daemon-repositories.test.ts:83` and the list itself in `daemon-run.ts:38`; no other place filters it. The cause, a repair that changed `daemon-run.ts` without listing its readers, is answered by the run after the fixes: `node apps/desktop/scripts/tests-reading.mjs` over the seven paths of this pass names 82 files, and all ran under `node scripts/test-in-electron.mjs`: 80 passed, 2 skipped, 0 failed, 1409 tests passed. The `Verified by` command of the suite is that one.
```

### 2. The window's reading of a branch reads the work item's workflow twice at each head whose route takes no inspection

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/inspection-state.ts:203-210`
evidence: read `apps/desktop/src/daemon/inspection-state.ts:43-60`, `apps/desktop/src/daemon/inspection-state.ts:194-212`, `apps/desktop/src/daemon/workflow-choice.ts:97-106`, `apps/desktop/src/daemon/daemon-reads.ts:297`
```

Why it matters: `routeAt` runs at every move of every work item's head (`daemon-reads.ts:297`). Phase 3 made it read the workflow at each head for `WorkItem.skeleton` (`skeletonAtHead`, line 203). Under `Inspection` `none`, the routes *the review alone* and a judged direct, it then calls `stepAt` (line 206), which reads the same workflow at the same commit again. Each read is `workflow-choice.ts#workItemWorkflow`: git reads of the routing and of `config.json`, a listing of the commit's workflow files, and the loader's reads of the bundle's definitions and documents. The second read can give no other answer, since both read one commit. Phase 3 gives as its ground that `stepAt` is also `inspectionAt`'s and turns a refusal into a `ChainStop` there. That does not require `routeAt` to call it: `routeAt` already holds the skeleton, and a `null` skeleton is the refusal `stepAt` would have thrown.

The replaced call handles four inputs, and the fix keeps each:

| Input | `stepAt` at line 206 | The fix |
|---|---|---|
| The workflow reads | `stepUnder` on the skeleton read | `stepUnder` on the skeleton line 203 read |
| The choice or the file does not read | a `ChainStop`, caught, `reviewed` null | `skeleton` is null, `reviewed` null, returned before `standingOf` |
| git cannot read the commit | thrown | thrown by `skeletonAtHead` at line 203, as now |
| The records or the skeleton refuse | a `ChainStop`, caught, `reviewed` null | the same `catch` |

The skeleton is read once, so the docstring's sentence "The workflow is read at each head, and the order only where the routing answers `Inspection` `none`" holds as it stands. The cases phase 3's mutation run added for the catch and the second return keep their places. The import of `stepUnder` from `./chain/skeletons` already stands in the file.

```ts
  const skeleton = await skeletonAtHead(workflowOf, item.worktree, directory, head);
  if (rows.inspection !== "none") return { route: shown, reviewed: null, roles, skeleton };
  // A choice or a workflow file that does not read owes no step, as `stepAt` reads it, so `reviewed` is null, as for records that do not read.
  if (skeleton === null) return { route: shown, reviewed: null, roles, skeleton };
  try {
    const step = stepUnder(skeleton, await standingOf(item.worktree, directory, head, roundBase(item.baseBranch, item.baseCommit, head), "head"));
    return { route: shown, reviewed: step.is === "reviewed" ? head : null, roles, skeleton };
  } catch (error) {
    if (!(error instanceof ChainStop)) throw error;
    return { route: shown, reviewed: null, roles, skeleton };
  }
```

```iadd
verdict: fixed f050668b
answer: The docstring of `routeAt` was corrected after it, in `8db4360d`, to name `stepUnder`. `routeAt` calls `stepUnder` on the skeleton it read, and returns before the records where the skeleton is null. The replaced call `stepAt` handled four inputs and each is kept: the workflow reads (case `reads the workflow once at a head whose routing takes no inspection, and gives the head as reviewed`, and the one for a skeleton that refuses, which gives a null `reviewed`); the choice or the file does not read (case `gives no skeleton and no reviewed`); git cannot read the commit (case `throws what git throws`, which passes before and after); the records or the skeleton refuse (the same refusing case, through the unchanged `catch`). Red before the change: three of the five new cases failed on the read count alone, `expected [ ... 2 ] to equal [ ... 1 ]`, the other two (a git failure and a route that takes the inspection) held before and after. Green after: 23 passed. Mutants: `agentic mutate` over `inspection-state.ts` removed the null return and replaced `skeleton` in `stepUnder` by a constant: 2 mutants, 2 red, 0 survived. The docstring of `routeAt` now says the workflow is read once and names `stepUnder`; phase 3's record line 10, "A head whose route takes no inspection reads the workflow twice", and phase 1's line 39 on `stepAt` stand as written of their commits, and HEAD reads the workflow once.
```

### 3. The stopped chain's sentence tells the person to pick "Direct, left to your look" in "Route…", which offers no such route

```iadd
severity: should
kind: unforeseen defect
location: `apps/desktop/src/daemon/chain/skeletons.ts:37-47`, `apps/desktop/test/chain-skeletons.test.ts:116`
evidence: read `apps/desktop/src/shared/protocol-route.ts:20-29`, `apps/desktop/src/renderer/work-item-dialogs.ts:174`, both committed shots `screenshots/night-watch-dark-inspection-alone.png` and `screenshots/night-watch-light-inspection-alone.png`; executed `git grep -n -F 'until the orchestrator judges it' -- apps docs` and `git grep -n "skeletonRefusesSays(" -- apps`
```

Why it matters: H3's sentence ends "it holds "Leave it to the orchestrator" until the orchestrator judges it, "Inspection only" and "Direct, left to your look", so change the route with "Route…"", and the committed shots show it at the foot of the view. "Route…" fills its list from `ROUTE_OPTIONS` (`work-item-dialogs.ts:174`): "Whole Owl Chain", "Leave it to the orchestrator", "Inspection only", "Review only" and "Direct, no records". "Direct, left to your look" is `JUDGED_LABEL.direct`, the words of a direct route the orchestrator judged, which keeps its records. "Direct, no records" is a different route: one agent in a pane, with no records and a pull request nobody judges (`protocol-route.ts:25`). A person who follows the sentence looks for a route the dialog does not hold, and the nearest label takes them to a route with other consequences. The words beyond what H3 names are the build's (`frame/plan.md` *Alternatives considered*, the row on H3's words), so this is judged as code.

The fix keeps every route H3 has the sentence name, and names the routes the person can pick in "Route…" separately. It changes the words the view shows, so the pin at `chain-skeletons.test.ts:116` changes with it. The shots of the view `inspection-alone` show the sentence and are taken again, by the screenshot run. The other readers of the sentence, `chain-command-stages.test.ts:745`, `chain-workflow.test.ts:302` and `screenshots-scene.ts:270`, call `skeletonRefusesSays` and follow it. `ROUTE_OPTIONS` is already imported in `skeletons.ts`. `listed` of `apps/desktop/src/daemon/stage-models.ts` is the helper that joins words with "or", as `chain/judgments.ts` imports it.

```ts
import { listed as namesListed } from "../stage-models";

/** The routes of a skeleton a person picks in "Route…", by the words of `shared/protocol-route.ts#ROUTE_OPTIONS`, in double quotes: each route it holds but direct, since the direct route of that list is the person's own, with no records, and a judged direct is the orchestrator's alone. */
function routesPicked(skeleton: SkeletonName): string {
  const { routes } = SKELETONS[skeleton];
  return namesListed(ROUTE_OPTIONS.filter(({ value }) => value !== "direct" && routes.includes(value)).map(({ label }) => `"${label}"`), "or");
}

/** Why a skeleton refuses the step a routing's `Review` row owes, as a `ChainStop` says it: the routing by its path from the repository's top, the row and its answer, the skeleton, the routes it holds and those of them a person picks in "Route…". */
export function skeletonRefusesSays(skeleton: SkeletonName, standing: Pick<Standing, "directory" | "review">): string {
  return `the routing ${standing.directory}/${ROUTING_FILE} answers \`Review\` with \`${standing.review}\`, and the work item's workflow runs the skeleton ${skeleton}, which holds no route with that answer: it holds ${routesSaid(skeleton)}, so change the route with "Route…" to ${routesPicked(skeleton)}`;
}
```

The pin at `chain-skeletons.test.ts:116` then ends `…"Inspection only" and "Direct, left to your look", so change the route with "Route…" to "Leave it to the orchestrator" or "Inspection only"`.

```iadd
verdict: fixed 8ebe8b47
answer: `skeletonRefusesSays` ends with `to "Leave it to the orchestrator" or "Inspection only"`, drawn from `ROUTE_OPTIONS` through `routesPicked`, which leaves out `direct` and takes the skeleton's other routes. The pin at `chain-skeletons.test.ts:116` was changed first and was red (1 failed of 18), then green (18 passed). The readers `chain-command-stages.test.ts:745`, `chain-workflow.test.ts:303` and `screenshots-scene.ts:270` call the function and follow it; `git grep -n -F 'so change the route with' -- apps docs` prints the function and the pin only. `pnpm run screenshots` ran through the runner (78 shots, 1 test passed); the two shots `night-watch-{dark,light}-inspection-alone.png` replace the committed ones in this work item's `screenshots/` and I opened both: each ends the view's sentence with `so change the route with "Route…" to "Leave it to the orchestrator" or "Inspection only".` and the rest of the view is as before. `docs/design.md:475` and its Korean twin hold the approval line's rule, not this sentence. Mutants: removing the `direct` filter and changing `or` to `and`: 2 red, 0 survived. Phase 1's record line 63, which says the sentence ends `so change the route with "Route…"`, stands as written of its commit, and HEAD's sentence goes on with the routes.
```

### 4. Acceptance row 5 says the batch's route question offers the inspection alone and direct, and after a judged inspection the build offers one option

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton/frame/design.md:82`, `apps/desktop/src/daemon/chain/routing.ts:315-316`
evidence: read `apps/desktop/src/daemon/chain/routing.ts:307-325`, `apps/desktop/test/chain-judgments-route.test.ts:193-201`, `apps/desktop/src/daemon/stages-before-build.ts:405-427`; executed `git grep -n -e "pane's route question offer" -e "칸의 경로 질문은" -- agentory/threads/1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton docs apps`
```

Why it matters: row 5 reads "the route question of the batch offers those two", the inspection alone and direct. The build intersects the routes the skeleton holds with the Owl Chain's batch rule, which offers the whole Owl Chain and the inspection alone, the review alone too under a destination that stops, and the judged route besides (`routing.ts:315-316`). Under `inspection-alone` a judged inspection therefore gets one option, "Inspection only", and a judged direct gets two. The case at `chain-judgments-route.test.ts:193` pins the one option. Phase 2 grounds the choice in that rule: a batch answer of direct writes no look step, which is why the Owl Chain's batch never offers direct unless the orchestrator judged it. That rule stands before this work, and the build keeps it. The one-option question then stands as the person's confirmation of the hand-over, and it still parks the chain until it is answered (`stages-before-build.ts:405-427`, `chain/step.ts:362`).

The row is the sentence the inspector reads against the build, and acting on it the inspector finds a promise the build does not keep. The build does no wrong by an existing rule, so the fix is the row's text, through a fold of the frame. The search on the words of the offers printed `frame/design.md:82`, `:100` and `:129`, the Korean `:134`, `changelog.md:9` and two code comments. H4 at `:100` and the rule changes at `:129` and `:134` read "offer those routes and no other". The Owl Chain's own batch offers a part of its routes, so those sentences hold where they are read as "no route outside them", and the fix leaves them. `changelog.md:9` says "The route question of the batch and a pane's route question offer those two". The fix covers it too, and the orchestrator owns that file after the build. The search is a sample by wording.

The `to` text for row 5's second clause, in `frame/design.md:82`:

```markdown
the route question of the batch offers the routes it holds among those the batch offers under `rounds-then-inspection`, so a judged inspection is its one option, which the person answers as the confirmation of the hand-over, and a judged direct offers the inspection alone and direct;
```

And for `changelog.md:9`:

```markdown
The route question of the batch offers the routes the skeleton holds among those it offered before, and a pane's route question offers the inspection alone and direct. Where no daemon answers a pane's route, the chain command writes the inspection alone.
```

```iadd
verdict: fixed 819a9d04
answer: The orchestrator folded acceptance row 5's clause on the batch's route question at `frame/design.md:82`, and the matching sentence of `changelog.md`, with the round's text: under `inspection-alone` the batch offers the skeleton's routes among those it offered before, so a judged inspection is its one option.
```

### 5. Acceptance row 8 asks every invariant's case to be drawn from the skeletons' table, and the cases of invariants 1 and 6 name `inspection-alone` alone

```iadd
severity: should
kind: promise not shown
location: `apps/desktop/test/chain-workflow.test.ts:327`
evidence: read `apps/desktop/test/chain-skeletons.test.ts:1-9`, `apps/desktop/test/chain-skeletons.test.ts:135-191`, `apps/desktop/test/chain-workflow.test.ts:327`; executed `git diff origin/release/v0.4.0...HEAD -- apps/desktop/test/chain-workflow.test.ts`, which adds no loop over `SKELETON_NAMES`
```

Why it matters: row 8 asks, for each skeleton H1 names, a case of each invariant "drawn from H1's table so that a skeleton added to it without passing them fails". `chain-skeletons.test.ts` draws invariants 2, 3, 4, 5 and 7 from `SKELETON_NAMES`. Its header sends invariants 1 and 6, the verdict block's judge and lines, to `chain-workflow.test.ts`. There the case at line 327 runs one work item under a workflow of `inspection-alone`, and the Owl Chain's existing cases run its own. A third skeleton added to `SKELETONS` meets no case of invariants 1 and 6 until someone writes one. Today the verdict writer reads no skeleton, so the release ships no wrong verdict, and the gap is the case the row promised for the skeleton after it.

The fix, in sentences: make the case at `chain-workflow.test.ts:327` run once for each name of `SKELETON_NAMES` whose routes hold `inspection`, with a repository workflow file of that skeleton built from `SKELETONS[name].stages` the way `test/chain-command-run.ts#writeAlone` builds the file `alone`, the route "Inspection only", and the same expectations of the verdict block. The route "Inspection only" runs no round under either skeleton, so the second run adds one short chain through the fake adapter. The case's name keeps citing invariants 1 and 6, and adds that it runs under each skeleton of the table.

```iadd
verdict: fixed dcb3ca44
answer: The case of invariants 1 and 6 at `chain-workflow.test.ts` runs through `it.each` over each name of `SKELETON_NAMES` whose `SKELETONS[name].routes` hold `inspection`, with a workflow file written by `writeAlone(repo, skeleton)` from `SKELETONS[skeleton].stages`: the Owl Chain's kinds that another skeleton of the table holds and this one does not are left out. Both skeletons pass with the same expectations (17 tests of the file, 0 failed, in the listed run). Red where a skeleton is added without passing: with a third skeleton `inspection-third` put into the table for one run and then restored, the case of that name failed with `The chain stopped: ORDERS[skeleton] is not a function.`; the table file stands as committed. The case keeps its name's citation of acceptance rows 1 and 8 and invariants 1 and 6. The read of the range after the commit `142c5e3b` against HEAD: `git diff --stat 142c5e3b HEAD` names nine files, the two shots, `skeletons.ts`, `inspection-state.ts` and five test files; `git diff --check 142c5e3b HEAD` printed nothing; `git grep -n "stepAt" -- apps` prints the function at `inspection-state.ts:43`, its call in `inspectionAt` and the docstring and comment lines that describe the refusal it throws, which stand; `pnpm run typecheck` in `apps/desktop` exited 0 at HEAD.
```

### 6. After the settle, `docs/architecture.md` repeats the list of routes that `docs/iadd.md` *A work item's route* keeps

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton/frame/design.md:194-203`
evidence: executed `python3 skills/code-review/scripts/chain_check.py --baseline origin/release/v0.4.0 --root <the branch worktree> --worktree`, the plugin's, which printed the two notices quoted below; read `docs/architecture.md:357`, `docs/iadd.md:72`
```

Why it matters: the chain check printed two notices on the frame's `## Rule changes`:

```text
agentory/threads/1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton/frame/design.md:120  this `to` repeats a passage of `docs/architecture.md`: 11 of its runs of 15 words stand there, one of them "one of the routes the work item's skeleton holds, under the owl chain's the whole"
agentory/threads/1796340993-every-workflow-runs-the-rounds-then-inspection-skeleton/frame/design.md:198  this `to` repeats a passage of `docs/iadd.md`: 11 of its runs of 15 words stand there, one of them "one of the routes the work item's skeleton holds, under the owl chain's the whole"
```

The two `to` texts write the same passage into two policy documents: what the orchestrator chooses, which is one of the routes the skeleton holds, with the Owl Chain's four listed. `docs/iadd.md` *A work item's route* is where the routes and the skeleton's routes stand, and the `to` for `docs/architecture.md` *Code runs the order, the orchestrator judges* already links there. With the list in both places, the next work item that changes the routes of a skeleton changes one place and leaves the other stating the old list. The `from` at `docs/architecture.md:357` held the four routes before this work, so the copy is older than this frame. This frame rewrites the sentence, which is the change in which `skills/core/SKILL.md` *The rule a mechanism is kept against* has the copy removed. The settle writes these `to` texts as they stand, so the frame is where the fix goes. The Korean `to` for `docs/architecture.ko.md` at `frame/design.md:203` carries the same copy, and the fix covers it too.

The `to` for `docs/architecture.md`, at `frame/design.md:198`:

```markdown
  to: It names one of the routes the work item's skeleton holds ([A work item's route](iadd.md#a-work-items-route)), by one rule in every repository the daemon runs.
```

The `to` for `docs/architecture.ko.md`, at `frame/design.md:203`:

```markdown
  to: 판단이 고르는 것은 작업의 뼈대가 둔 경로 가운데 하나이고([작업의 경로](iadd.ko.md#작업의-경로)), 데몬이 돌리는 저장소마다 같은 규칙으로 고릅니다.
```

```iadd
verdict: fixed 819a9d04
answer: The orchestrator folded the `to` lines of the `docs/architecture.md` and `docs/architecture.ko.md` changes with the round's text: each names the routes the work item's skeleton holds and links *A work item's route* of `docs/iadd.md` for the list, which no longer stands twice. `agentic rules --check` printed "all 306 check lines in 15 rule files hold".
```

## Confirmations

This round's answers to what the spawn prompt asked it to judge:

What matched, the route `left`: H1 has `inspection-alone` hold a route left to the orchestrator until it is judged, and `SKELETONS["inspection-alone"].routes` holds `left` (`apps/desktop/src/shared/protocol-skeletons.ts:55`). `chain/skeletons.ts#holding` lets the judgment of such a route through (`apps/desktop/src/daemon/chain/skeletons.ts:60`), and the window's "New work item" form and "Route…" still offer it (*Scope* item 10). Acceptance row 5 has a pane's route question offer the inspection alone and direct, and `routeQuestions("inspection-alone")` offers those two and no `left` (`apps/desktop/src/daemon/chain/routing.ts:87`), pinned by `apps/desktop/test/chain-routing.test.ts`, executed in this round's run. H4's "offer those routes and no other" is kept, since no route outside H1's is offered, and the Owl Chain's own batch question shows that phrase means "no other route" and not "every route". The pane's reason for leaving `left` out is that its hint in `ROUTE_OPTIONS` names the Owl Chain's four routes, which would tell a person under `inspection-alone` something false. So the frame's H1 and row 5 do not contradict each other, and phase 2's reading is no gap. Read. The rule-change sentence at `frame/design.md:129` will read loosely in `docs/iadd.md` for a later builder of the pane's question; this changes nothing a reader now does, so it is no finding.

What matched, the `stagesOpen` carry of the merge `2991c900`: `judged-models.ts#stagesOpen` skips each pair the workflow's skeleton does not hold and lists every stage where no workflow was read (`apps/desktop/src/daemon/judged-models.ts:30-37`). Its three callers pass the work item's workflow: `daemon-route.ts:572`, and `chain-command-stages.ts:309` and `:332`. Without it, `routePrompt` would list `round` and `fix-pass` as open under `inspection-alone` with an empty role, and `routeJudgmentOf` would accept a choice for a stage that never runs, which acceptance row 7 refuses. The case at `apps/desktop/test/judged-models.test.ts` builds its workflows from `SKELETONS`. It passed in this round's run. Its `seen red` is the merge crafter's claim and was not re-run. Executed for the run, read for the rest.

What matched, the merge `df60d663`: `git show --remerge-diff df60d663` shows one hunk in `workflow.ts#stageAt`. The resolution keeps this work's `role` refusal naming `${skeleton}` and takes #756's `reads.agent(...)`. The four lines of this side that the resolution dropped, the agent's path, its pattern, its name and the refusal of a definition of another role, stand in #756's `bundleAgent` (`apps/desktop/src/daemon/workflow.ts:197-204`). `workflow-repository.ts:75-80` sends a non-own agent there and checks an own definition's role through `definitionOf`. So the role check holds for both kinds of agent. The crafter's script count, 1 carried line, is the `${skeleton}` of the role refusal. Read.

What matched, the merge `d31b71cd`: clean, and it brings #545's files, none of which this work's diff touches. Read with `git show --stat`.

What matched, the gaps phase 3 filled: `test/screenshot-command.test.ts` expects 234 files for three themes, 39 views in two appearances each, with `inspection-alone` after `inspection-only` in `VIEWS`. It passed in this round's run. `WORK_ITEM_FIELDS` and the three lists of what a look drops carry `skeleton`, and the one list it missed is finding 1. The view's name `inspection-alone` matches the shot files and the text `## Rule changes` writes for `docs/design.md` *A pull request that changes the window carries its screenshots*. Executed for the two files, read for the names.

What matched, the committed shots: in both shots the approval line holds the crafter's place, "1 commit", and the inspector's place, "Not started", with the inspection's place beside it, and no proofer's place. The heading and the "Route" fact read "Whole Owl Chain". The sidebar counts 18 work items. That is the place set `docs/design.md` *Components and their states*, the row *The approval line*, gives as `## Rule changes` at `frame/design.md:208` writes it: under `inspection-alone` a routing of the whole Owl Chain's rows holds the crafter's and the inspector's places. The crafter's "1 commit" counts the commit that holds `agentory/workflows/alone.json` outside the work item's directory, which that row's rule for the crafter's count reads as no commit of the records alone. The dark and the light shots draw the same places. Read, by opening both files; the sentence at the foot is finding 3.

What matched, the file `daemon.ts`: phase 3 claims it "added the comment's words" to the comment of `Daemon#branches`. The diff changes the map's type and not its comment, which still lists the route and who plans and builds and not the skeleton (`apps/desktop/src/daemon/daemon.ts:228`). That comment is read by the next editor alone and by no step, so the difference is no finding. Read.

What matched, the class of readers of the step: `git grep -n "stepOwed(" -- apps/desktop/src` at `d31b71cd` prints `chain/step.ts` and `chain/skeletons.ts` alone, so every reader *Scope* item 4 names asks `stepUnder`. Executed.

What matched, the chain command's end on H3: `owedHere` throws the skeleton's `ChainStop` outside each subcommand's `try`, and `chain-command.ts:75` prints it as "The chain stopped: <why>." with exit code 1, the end acceptance row 4 asks. The pane case in `apps/desktop/test/chain-command-stages.test.ts` pins it and passed in this round's run. Executed.

What matched, *Not done* in `gaps.md`: `recordIssue` writes the Owl Chain's rows where it gets no answer, and under `inspection-alone` the next step stops with H3's sentence, the same end *Scope* item 10 accepts for the form's offers. `runReframe`'s skeleton has no case, and a reframe follows a round's fold, which `inspection-alone` never owes, so that path is reached only where a commit changes the skeleton after rounds. Neither is a finding. Read.

What matched, the label of the suite: every phase record labels the whole suite and the broad gate as not run, with the orchestrator as their answerer, and `gaps.md` *Not verified* names the orchestrator for each phase's row. The label is honest. Phase 3's row's account of its narrow run is finding 1's subject. Read.

One subject: `apps/desktop/src/daemon/daemon.ts` composes the daemon from its subjects, and this work's three lines, an import, a field of the map's type and the reader handed to `ReadsSubject`, are wiring of subjects that stand in their own modules, so the file still holds that one subject at 864 lines.

One subject: `apps/desktop/test/chain-command-stages.test.ts` holds the cases of the chain command's stage subcommands, and this work's two cases run those subcommands under `inspection-alone`, so the file holds one subject at 953 lines; it stands 47 lines under the bound `apps/desktop/test/file-sizes.test.ts` fails at, so the next work that adds a case there owes the split.

One subject: `apps/desktop/test/role-bundle.test.ts` pins the role bundle's texts, and this work's one line is a pinned string of the two bundle documents it rewrote, so the file holds one subject at 867 lines.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The daemon's chain on a real `claude` login under a workflow of `inspection-alone`, and the orchestrator's judgment of a route left to it there | `frame/questions.md` Q1, `gaps.md` *Not verified* | The owner, as the release's batch of 2026-12-04 keeps every run on a real login |
| The route question printed by the built app with a daemon answering, under `inspection-alone` | `gaps.md` *Not verified*, phase 2's row | The orchestrator |
| The suite whole, the repository-wide lint and the typecheck | the broad gate, `node scripts/gate.mjs` | The orchestrator, after the rounds settle |
| The spawn prompt asked for the test files the merges touch. `node apps/desktop/scripts/tests-reading.mjs` over the paths each merge changed against its first parent names all 248 test files, the suite whole, which contract rule 2 keeps for the broad gate. This round ran the 135 files the change's own paths name, the merges' hand resolutions among them | the merges `2991c900`, `df60d663`, `d31b71cd` | The caller, the orchestrator, through the broad gate |
| The mutation runs and the `seen red` claims of the three phases and of the merge `2991c900`, carried as claims and not re-run | `trail/phases/phase-1.md`, `trail/phases/phase-2.md`, `trail/phases/phase-3.md` | The inspector, where it weighs a case's power |

## Probes

| Command | Result |
|---|---|
| `node apps/desktop/scripts/tests-reading.mjs <the 54 paths of git diff --name-only origin/release/v0.4.0...HEAD -- apps scripts>`, from the repository's top | 135 test files: 31 `logic`, 31 `process`, 59 `pty`, 14 `app` |
| `OWLERY_BACKGROUND=1 sh heavy.sh node scripts/test-in-electron.mjs <those 135 files>`, in `apps/desktop`, at `d31b71cd` | exit 1: 130 files passed, 4 skipped, 1 failed, `test/daemon-repositories.test.ts` at line 83 (finding 1); 2422 cases passed, 12 skipped, 1 failed |
| `node apps/desktop/scripts/tests-reading.mjs apps/desktop/test/daemon-run.ts` | 34 test files, `apps/desktop/test/daemon-repositories.test.ts` among them |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` | names `daemon.ts` at 864 lines (861 at the merge base), `test/chain-command-stages.test.ts` at 953 (892) and `test/role-bundle.test.ts` at 867 (866); exit 0 |
| `git grep -n "stepOwed(" -- apps/desktop/src` | `chain/step.ts` and `chain/skeletons.ts` alone |
