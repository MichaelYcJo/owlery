# Merge 1: 1796342847-a-repositorys-inspector-module-can-name-no-check-beyond-the-broad-gate

The release branch was merged into this work item's branch at `84d3d55e`, to take #653, #801, #700 item 1 and #349. The branch stood at `e8ee8447`, with its rounds settled: round 1's first finding fixed at `28d9170d` and its second deferred to #836. The release branch's head was `78a73c7a` when it was fetched on 2026-12-04. Its last merge into this branch was `373dddb7`.

## What conflicted, and how each hunk was resolved

`git show --remerge-diff --format= --name-only 84d3d55e` prints the thirteen paths below, and no other. Twelve conflicted. The thirteenth, `apps/desktop/test/chain-skeletons.test.ts`, is new on the base and was edited in the merge because `tsc` refused its `Standing` literal.

| Path | Hunk | Resolution, and why |
|---|---|---|
| `apps/desktop/src/daemon/chain/step.ts` | The imports. This branch imported `BROAD_GATE_CHECK` and `Check` from `../workflow`; the base imported `FindingChain` (#801). | Both. Git merged the rest: `Standing` holds this branch's `checks` and `beyond` and the base's `atThird`, and the step `gate` keeps its `check`. |
| `apps/desktop/src/daemon/chain/prompts.ts` | The type imports. This branch imported `CheckChange`; the base imported `FindingChain`. | Both. Git merged the bodies: the inspection prompt's `check:` lines and the config lines (`checkLines`, `checkChangeLines`) stand beside the fix pass prompt's class line (`FIX_CLASS_SECTION`, #700 item 1) and its chain lines (`returning`, #801). Neither prompt function was changed by both sides. |
| `apps/desktop/src/daemon/chain-command-stages.ts` | The imports of `chain/says` and `chain/step`. This branch added `gateStoppedSays`; the base dropped `stepOwed` and added `stepUnder` from `chain/skeletons` (#349). | `gateStoppedSays` and `stepUnder`, and no `stepOwed`, which no line of the file calls once the base's `owedHere` reads every step. Git merged `gate`: it reads its step under the work item's skeleton (`owedHere`), stops under a changed module (`inspectorHere`), then runs the step's `check` with this branch's sentences. |
| `apps/desktop/src/daemon/daemon-chain-stage.ts` | The docstring above `inspectorUnchanged`. This branch wrote "Stops the gate's step"; the base put `skeletonAt` above it and kept "the broad gate's step". | The base's `skeletonAt`, then this branch's "the gate's step". A check of any name runs at that step and stops there under a changed module, as the file's head comment says. |
| `apps/desktop/src/daemon/workflow.ts` | The imports. This branch imported `CHECK_NAME`; the base imported `listedWords`. | Both. |
| `apps/desktop/src/daemon/workflow.ts` | `owlChainModule`. This branch refuses a second check in the Owl Chain's module; the base gave the function and `moduleForm` the argument `skeleton`. | The base's signature and its call of `moduleForm` with `skeleton`, and this branch's refusal and its docstring sentence. The resolution first left one closing brace too many, which `tsc` refused (TS1128), and that brace was removed before the merge was committed. |
| `apps/desktop/test/chain-build.test.ts`, `chain-frame.test.ts`, `chain-settlement.test.ts`, `chain.test.ts`, `pr-check.test.ts` | The `Standing` literals. This branch added `checks` and `beyond`; the base added `atThird`. | One literal with every field. A script under the scratch directory made the union from the base's side and asserted that the result, with `atThird` taken out, is this branch's side exactly. |
| `apps/desktop/test/inspector-repository.test.ts` | The end of the first case. This branch added the case of two checks; the base gave every `repositoryModuleOf` call the argument `SKELETON`. | The base's call, then this branch's two checks, its call given `SKELETON` too. |
| `apps/desktop/test/workflow.test.ts` | The imports. This branch imported `SKELETON` from `workflow.ts` and `checksForm`; the base takes `SKELETON` from `shared/protocol-skeletons.ts` as `OWL_CHAIN_SKELETON` and imports `holdsStage`. | The base's `SKELETON`, with `checksForm` and `holdsStage` both imported from `workflow.ts`. |
| `apps/desktop/test/chain-skeletons.test.ts` | Not conflicted. The base's `NOTHING` lacked `checks` and `beyond`, so `tsc` refused it (TS2739). | The two fields, as every other literal holds them. |

## Where both sides decide one thing

- **The step `gate`.** The base reads every step under the work item's skeleton (`chain/skeletons.ts#stepUnder`). Both of its orders call `chain/step.ts#stepOwed`: `rounds-then-inspection` directly, and `inspection-alone` through `holding`, which only adds a refusal. So the `check` that `checkOwed` names reaches the gate under either skeleton, in the pane's `gate` and `owed` and in the daemon's run (`daemon-chain-run.ts`, `this.runGate(..., step.check)`). No skeleton reorders the checks.
- **What the inspection and the gate read of the module.** Each fact has one source:
  - which module the work item runs: the workflow choice at the head;
  - the module's list of checks: its file through `workflow.ts#checksForm`, which the standing reads through `gate-checks.ts#checksAt` as `Standing.checks`; the gate's step, the gate's command and the inspection prompt's `check:` lines all read `Standing.checks` or `Standing.beyond`;
  - whether the branch changed the module: the base's `chain-command-here.ts#inspectorHere` in the pane and `daemon-chain-stage.ts#inspectorUnchanged` in the daemon.
  The `Workflow` that the base's `owedHere` returns also holds `checks`, read through the same `checksForm`, and no line reads it, so it is no second source. Where the module does not read, `checksAt` gives the broad gate alone. The pane's `owedHere` then refuses the step, and so does the daemon's `skeletonAt`, so no check runs on that fallback.
- **The `Standing` fields.** `checks` and `beyond` stand after `directory`; `atThird` stands after `settlements`, where each side put them.

## What the merge broke, and the commits after it

- `719923d4` breaks an import cycle that the merge made. The base's `workflow.ts` imports `listedWords` from `chain/says.ts` (#349), and this branch's `chain/says.ts` imported `BROAD_GATE_CHECK` from `workflow.ts` and read its `name` at the module's top level (`GATE_WAITS_SAYS`, `GATE_AGAIN_SAYS`). In the bundle, `says.ts` was evaluated before `BROAD_GATE_CHECK` existed, so `node build.mjs` stopped with "Cannot read properties of undefined (reading 'name')". Every test file then stopped in the built app's global setup (`test/app-build.ts`). `says.ts` now reads the name from `shared/protocol-chain.ts#BROAD_GATE`, which is the value `BROAD_GATE_CHECK.name` holds, and imports nothing from `workflow.ts`. The closure of `workflow.ts`'s imports, read with `apps/desktop/scripts/import-closure.mjs`, holds 14 other files, and none of them reaches `workflow.ts` back. No case was planted: the red is the run at `84d3d55e` below.
- `da2ef38e` gives two of #349's cases the `check: "broad gate"` that this branch's `owed` prints with the step `gate`: `test/chain-command-setup.test.ts` (acceptance row 5) and `test/chain-command-stages.test.ts` (acceptance rows 2, 4, 7 and 9). The other cases of `owed` already expect the field.

## Runs

- `pnpm run typecheck` in `apps/desktop`: executed. At the first resolution it refused `workflow.ts` (TS1128, one extra brace) and then `test/chain-skeletons.test.ts` (TS2739). After both fixes, before `84d3d55e` was committed, it exited 0, and it exited 0 again on the tree of `719923d4`.
- `node apps/desktop/scripts/tests-reading.mjs` over the 86 paths that `git diff --name-only 84d3d55e^1 84d3d55e` names outside `agentory/` (the hand-resolved paths among them), and again with `apps/desktop/src/daemon/chain/says.ts` added: executed. It named 147 test files both times.
- Those 147 files, through `OWLERY_BACKGROUND=1 sh <scratch>/heavy.sh node scripts/test-in-electron.mjs ...` in `apps/desktop`:
  - at `84d3d55e`: executed, exit 1. Every file stopped in the built app's global setup on the import cycle above.
  - at `719923d4`: executed, exit 1. 140 files passed, 5 were skipped and 2 failed (2587 cases passed, 13 were skipped and 2 failed). The two failures are the cases that `da2ef38e` corrects.
  - `test/chain-command-setup.test.ts` and `test/chain-command-stages.test.ts` on the tree of `da2ef38e`: executed, 55 passed.
- The broad gate: unverified. It is the orchestrator's to run (contract rule 2).
- The screenshot run: not owed, read. The merge and `719923d4` change paths that the `screenshots` entry of `Check inputs` selects (`apps/desktop/src/renderer/`, `apps/desktop/src/shared/`, the screenshot harness and `chain/says.ts`). But the work item's directory holds no `screenshots/` folder, and CLAUDE.md *Work items across sessions and machines* says that a work item that commits no shot runs the screenshot run at no merge.

## What a review round should read

- The thirteen paths of the remerge diff above, and `owlChainModule` in `apps/desktop/src/daemon/workflow.ts` most closely, since both sides changed its signature and its body.
- `apps/desktop/src/daemon/chain-command-stages.ts#gate`, where the base's `owedHere` and `inspectorHere` now stand before this branch's run of one check.
- Sentences of the base that name "the broad gate" where the step now runs any check of the module. They are a sample, found by searching the base's added lines for `broad gate`. The route labels in `chain/judgments.ts` and the skeletons in `shared/protocol-skeletons.ts` say "the broad gate and the inspection". This branch's text said the same before the merge, and every module names the broad gate, so these were left as they stand. `chain-command-here.ts#inspectorHere` says the step "runs under that module, the broad gate's or the inspection's". This branch's earlier text of that function said the same, and it too was left as it stands.
