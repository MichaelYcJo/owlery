# Review round 3: 1796339494-nobody-sees-which-model-each-stage-ran-on

```iadd
target: bf9e1f5a, fixes 28ded6d5..bf9e1f5a
```

This round reads the orchestrator's resolution of the merge of the base at `bf9e1f5a`, and nothing else of the diff. It read it with `git show --remerge-diff HEAD`, which printed three conflicted hunks, and it read each resolved hunk against both parents: the branch's side, which records each stage's `model` and the outcomes of cleared work items, and the base's side, which is #347's work, where `handed` and `stagesInForce` take the work item's `workflow` as a parameter. It then listed every caller of the units whose signature either side changed.

## Findings

The round found nothing to raise. The three hunks keep both sides' behaviour, and no other place of the merged tree calls a changed unit in a way the merge left inconsistent.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: the eighteen links of `gaps.md` *Not done* each name a commit that holds its file as the head holds it. For each link, `git rev-parse <commit>:<path>` against `git rev-parse HEAD:<path>` printed the same blob, eighteen times, and `git diff --stat 28ded6d5 bf9e1f5a` over the work item's `screenshots/` printed nothing, so the merge moved none of them (executed).

What holds in `stepHere` (`apps/desktop/src/daemon/chain-command-stages.ts:255`): the resolution keeps the base's order, where the choice of models and then the workflow are read before any prompt is written (`routedHere` at line 255, `workflowHere` at line 256), and it keeps the branch's `stage` with its `model`, which each of the three step branches now takes from `given.model` (lines 259, 263, 267). `handed` at line 83 takes `workflow` as its second parameter and returns `model`, and all four callers (lines 248, 258, 262, 266) pass `workflow` second. The `const stage = { kind, round }` that the base kept is gone, and `git grep -n "stage" -- apps/desktop/src/daemon/chain-command-stages.ts` shows no other use of that name inside the function (read). The `workflow` of the route branch at line 247 sits in the block of its `if`, and the one at line 256 sits in the function's scope after the early returns, so the two do not collide, which `tsc` agrees with (executed).

What holds in `routeModelsHere` (`chain-command-stages.ts:283`): it takes the `workflow` as a parameter, as the base's side has it, passes it to `stagesInForce` (`stage-models.ts:118`, which takes `Workflow | null`), and gives `modelRecord` (`stage-models.ts:172`) the ledger's entries and the outcomes of the repository, as the branch's side has it. The `repo` the resolution takes once serves both reads, where each side alone would have called `repositoryOf` once. Its one caller, line 248, passes `workflow` third (read).

What holds in `RouteSubject.routeModelsOf` (`daemon-route.ts:556`): the signature is the base's, `(repo, workflow)`, and the body is the branch's, `modelRecord(this.ledger.ofRepository(repo), this.outcomes.ofRepository(repo))`. `outcomes` comes through `RouteUses` (line 77), the field (line 129) and the constructor (line 158), and `daemon.ts:352` passes it, so no part of the branch's wiring is lost. Its one caller, `daemon-chain-run.ts:550`, passes `workflow`, which it reads from `launchReads` on the line before. `git grep -n -E "routeModelsOf|routeModelsHere|workflowHere|workflowNow" -- apps/desktop/src apps/desktop/test` lists every use of the changed units (executed). `workflowNow` stays in `daemon.ts:848`, `daemon-route.ts:117` and `daemon-route.ts:590` (`stageModelsOf`), which neither side changed. `workflowHere` at `chain-command-setup.ts:257`, which only the base's side touched, gives `modelRecord` the branch's two arguments as well (`chain-command-setup.ts:261`). No test constructs a `RouteSubject` or its uses, so none misses `outcomes` (read).

What matched, claim by claim of the caller: "`pnpm run typecheck` exits 0". Run again at `bf9e1f5a`, it exited 0 (executed, `## Probes`). "Ten test files that read those units, 126 cases passed". The round ran six of the ten narrowly and 84 cases passed, so it confirms those six and not the other four, and it makes no claim of the 126 (executed).

The comments the resolution kept state what the code does: the one above `routed` names the choice of models and the workflow and says a row, a key or a file that does not read leaves no prompt behind, and the docstring of `routeModelsOf` names the work item's `workflow` and the ledger. The resolution leaves no statement of the records contradicted by the merged tree, as far as it touched them: `changelog.md`, `gaps.md` and `routing.md` are not part of the three hunks.

One subject: `apps/desktop/src/daemon/daemon.ts` is the daemon's root, which builds each subject and hands it its uses. It stands at 856 lines against 848 at the merge base, and the resolution did not touch it, since the eight lines it grew are the branch's import, field, construction and passes of the record of cleared work items (`daemon.ts:38`, `:202`, `:273`, `:352`, `:489`), which round 2 judged.

One subject: `apps/desktop/src/renderer/index.html` is the window's markup and its one stylesheet, on the exceptions list of `scripts/file-sizes.mjs`. It stands at 1397 lines against 1396 at the merge base, and the resolution did not touch it. Its one added line is a rule for a cell of the sheet's grid beside its sister cells, as round 2 judged.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` named those two files and no other (executed).

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate: the full suite, `test:app`, the lint and the typecheck after the merge. The round ran the typecheck and six test files narrowly, so the suite stays `unverified`. | `apps/desktop` | the orchestrator, by its broad run at the head the inspection reads, since the merge changed code after the inspection's broad run |
| The screenshot run after the merge. The merge's diff of paths that `Check inputs` names for `screenshots` was not read, since this round reads the resolution alone. | `agentory/threads/1796339494-nobody-sees-which-model-each-stage-ran-on/screenshots/` | the orchestrator, by `CLAUDE.md` *Work items across sessions and machines* on a heavy check's input |
| The parts of the diff outside the resolution, which this round did not read by its target. | the branch's diff against the base | rounds 1 and 2 and the inspector, who read them before the merge |

## Probes

| Command | Result |
|---|---|
| `git show --remerge-diff HEAD` | three conflicted hunks printed, two in `chain-command-stages.ts` and one in `daemon-route.ts`, each resolved without a marker left |
| `git diff 9abd7d05 HEAD -- apps/desktop/src/daemon/chain-command-stages.ts apps/desktop/src/daemon/daemon-route.ts` | the resolved files differ from the base's side only by the branch's own additions: the `ModelOutcomes` import and calls, the `model` of each stage, and the `outcomes` wiring |
| `sh heavy.sh pnpm run typecheck` in `apps/desktop` | exit 0 |
| `sh heavy.sh pnpm run test test/chain-command-stages.test.ts test/chain-workflow.test.ts test/stage-models.test.ts test/daemon-model-outcomes.test.ts test/chain-command-setup.test.ts test/daemon-route-work-item.test.ts` | 6 files passed, 84 cases passed |
