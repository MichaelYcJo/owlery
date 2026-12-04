# Review round 2: 1796342847-a-repositorys-inspector-module-can-name-no-check-beyond-the-broad-gate

```iadd
target: 1c8a0445, fixes 21f47820..1c8a0445
```

This is a verifying round over the diff since round 1's target, `21f47820..1c8a0445`. That range holds the fix pass `28d9170d` and its close `e8ee8447`, the merge of the release branch `84d3d55e`, `719923d4`, `da2ef38e` and the merge record `1c8a0445`. The range holds a merge of the base, so the round read it as `skills/code-review/merge-round.md` states. The code reviewed is the branch's own commits, `git log --no-merges -p 21f47820..1c8a0445 ^78a73c7a`, and the merge's resolution, `git show --remerge-diff 84d3d55e`. The text the merge brought in from the base (#653, #801, #700 item 1 and #349) is other work items' text, and this round reviews none of it. This work item's diff and the records a later step acts on were read against the tree as merged.

Carried from round 1 and not established again: the coordinates of H1 to H6 in `workflow.ts`, `gate-checks.ts`, `record-blocks.ts`, `chain/step.ts`, `chain/standing.ts`, `stage-records.ts`, `protocol-chain.ts` and `renderer/view/facts.ts`, and where the readers of the broad gate's newest run stand. Round 1's verdicts on those units were not carried. The fix diff does not change any of them, except the units named below, so this round reached no verdict of its own on the others.

## Findings

### 1. No case holds that a module's second check is owed under the skeleton `inspection-alone`, which the plan says this work adds to #349's case of invariant 5

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796342847-a-repositorys-inspector-module-can-name-no-check-beyond-the-broad-gate/frame/plan.md:70`, `apps/desktop/test/chain-skeletons.test.ts:163-170`
evidence: executed `node scripts/test-in-electron.mjs test/test_tmp_check_under_skeletons.test.ts` in `apps/desktop` of a clone at `1c8a0445`, and `git grep -n -F "holds: false" -- apps/desktop/test`; read `frame/plan.md:70`, `frame/design.md:101`, `apps/desktop/test/chain-skeletons.test.ts:26`, `:163-170`, `apps/desktop/src/daemon/chain/skeletons.ts:61-68`
```

Why it matters: the plan's *Overlap with the release* row for #349 says what this work does once #349 has merged: "this work extends #349's case of invariant 5 from the broad gate to every check of the module, inside rounds it spends anyway". H4's *Read by* cell says the same from the other side: "the frame of #349, whose cases of invariant 5 under each skeleton read this rule". The merge `84d3d55e` took #349, and this branch's only change to `apps/desktop/test/chain-skeletons.test.ts` is the two fields `checks` and `beyond` on `NOTHING`, at line 26. That literal's `beyond` is empty, and so is the `beyond` of every standing the invariant 5 case at lines 163 to 170 reads. That case checks `gateHolds`, which reads the broad gate alone. So no case under either skeleton gives the order a standing where the broad gate holds and another check does not. `git grep -n -F "holds: false" -- apps/desktop/test` prints 8 lines, all in `apps/desktop/test/gate-checks.test.ts`, which reads `checkOwed` and not the step a skeleton owes. The cases of a second check in `apps/desktop/test/chain-command-workflows.test.ts` all run under `moduleOnMain`, whose workflow is a copy of the Owl Chain's, of the skeleton `rounds-then-inspection`. So no case runs a second check under `inspection-alone`.

The code holds today. `chain/skeletons.ts#holding` returns `stepOwed`'s step unchanged, its `check` with it, or throws. The probe gave the order, under each skeleton, a standing where the broad gate holds, the newest verdict is cleared, and `lint` does not hold. Both skeletons owed `{ is: "gate", check: "lint" }`. With `lint` holding, both owed `cleared`. With `lint` never run and no verdict, both owed the gate for `lint`.

The defect is the case that the plan's sentence says stands and that does not. A reader of the plan acts on that sentence. An orchestrator weighing the overlap with #349, an inspector auditing what the frame said the work does, and the settle all take it that invariant 5 under each skeleton is held for every check by a case. Nothing holds it under `inspection-alone`, so a later change to `holding` that rebuilds the step and drops its `check`, or that owes the inspection without asking `stepOwed`, fails no case. The fix is the case the sentence names, so the sentence becomes true. The other way is to strike the sentence from the plan, which is the framer's or the orchestrator's text and not a fix pass's.

```ts
// apps/desktop/test/chain-skeletons.test.ts, in "owes no inspection and no cleared step where the broad gate does not hold at the head (invariant 5)", after the `unheld` expectation at line 169.
// A check of the module beyond the broad gate holds by its own newest run and input (H4 of #768): where the broad gate holds and `lint` does not, the skeleton owes the gate's step for `lint`, and neither the inspection nor the cleared step.
const lint = { name: "lint", command: { config: "lint" } };
const [inspected] = rowsHeld(skeleton).filter(({ inspection }) => inspection === "the inspector");
const gated = { ...NOTHING, ...inspected!, rounds: REVIEWED, checks: [lint, ...NOTHING.checks], gateCommit: A, inspected: A, verdicts: [verdict("cleared", A)], verdictCommit: A, clearedCommit: A, sinceCleared: [] };
expect(stepUnder(skeleton, { ...gated, beyond: [{ name: "lint", commit: B, holds: false, inputUnread: null }] })).toMatchObject({ is: "gate", head: HEAD, check: "lint" });
expect(stepUnder(skeleton, { ...gated, beyond: [{ name: "lint", commit: A, holds: true, inputUnread: null }] })).toMatchObject({ is: "cleared", at: A });
```

The case's name then says "where a check of the module does not hold at the head", in place of "where the broad gate does not hold at the head". Before it is committed, the case is seen red with the `beyond` read of `chain/step.ts#checkOwed` taken out, under each skeleton.

```iadd
verdict: fixed 3fdbb307
answer: Applied the paste-ready fix after reading it against `frame/plan.md:70` and `chain/step.ts#checkOwed`: it adds a case and replaces no mechanism, so no list of replaced handling is owed. The case sits in invariant 5's case under each skeleton, renamed to "where a check of the module does not hold at the head", with `lint` as a constant `LINT` of the test file, since invariant 7's case reads it too. I dropped no line of the paste-ready fix. I added the cases of the other invariants of the same file that hold the broad gate alone in the same way, which `git grep -n "gateHolds\|rowsHeld" apps/desktop/test/chain-skeletons.test.ts` lists: invariant 7 (cleared only where the broad gate holds) now holds that a cleared verdict is not the cleared step while `lint` does not hold; invariant 2 (one commit cleared) reads `sinceCleared` and the verdict, not a check, so it holds no check's run and is left; invariant 4 and the cases of the order's grants read no check. My own first draft also asserted that a standing with `lint` in `checks` and no `beyond` entry owes `lint`, which failed against the unchanged source, since `checkOwed` falls back to the broad gate's standing for a check with no entry, so I removed that line and the case holds what the code does. Shown red, as contract rule 15 reads it: with the `beyond` read of `checkOwed` taken out (`if (beyond === undefined ? !broad : !beyond.holds) return name;` to `if (!broad) return name;`), `node scripts/test-in-electron.mjs test/chain-skeletons.test.ts` failed 4 of 18, which are invariant 5 and invariant 7 under each of `rounds-then-inspection` and `inspection-alone`: `expected { is: 'cleared', ... } to match object { is: 'gate', ... }` for invariant 5, and `expected 'cleared' not to be 'cleared'` for invariant 7. Against the restored source all 18 passed. `step.ts` was restored from a copy kept in scratch, not from HEAD, and `git status` after showed the test file alone. No unit is new: `LINT` is a constant of a test file, which the fix-pass file's stop does not reach. No mutation run, since the change adds no behaviour. The files of the narrow set: `node apps/desktop/scripts/tests-reading.mjs test/chain-skeletons.test.ts` named no file beyond the changed one, which ran through `OWLERY_BACKGROUND=1 sh <scratchpad>/heavy.sh node scripts/test-in-electron.mjs test/chain-skeletons.test.ts` (18 passed), and `pnpm run typecheck` exited 0. No broad gate and no real login ran. The read of the range: `agentic range agentory/threads/1796342847-a-repositorys-inspector-module-can-name-no-check-beyond-the-broad-gate --from 1c8a0445 --out <scratch>/fix-pass-2/range.txt --fix-pass` at `38c90153` wrote 231 lines, and I read the file whole to its last line; it holds the test file's hunks, the `gaps.md` row, `round-2.md` and the changelog, and found nothing to correct. The changelog fragment needs no line, since the fix changes a test alone. The sentence of `trail/phases/phase-*.md` that this fix makes false of HEAD: none, since no phase record speaks of the cases of `chain-skeletons.test.ts` beyond the two fields on `NOTHING`.
```

### 2. The closing memo still names round 1's proofer as owing a judgment that round 1 gave

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796342847-a-repositorys-inspector-module-can-name-no-check-beyond-the-broad-gate/gaps.md:8`
evidence: read `gaps.md:8`, `trail/rounds/round-1.md:157`
```

Why it matters: the second row of `gaps.md` `## Not verified` names acceptance row 9's stop at the time limit, and the daemon's end, for a check beyond the broad gate. Its answerer is "The proofer of round 1, who judges whether the broad gate's cases of the same path suffice, or asks for a case of each." Round 1 gave that judgment at `trail/rounds/round-1.md:157`: the broad gate's cases of the same path suffice, and it asks for no case of each. At `1c8a0445` the row still reads open, with no `closed` at the head of its Item cell. The orchestrator closes the rows of `## Not verified` (`skills/implement/orchestration.md` *Orchestrator: the order inside a ticket*), and an open row counts as an unverified claim at every step that reads the memo. So the pull request body and the inspector would carry the row as still owed by a party that has already answered, and a person would read that nobody judged the path.

```text
| closed Acceptance row 9's stop at the time limit, and the daemon's end, for a check beyond the broad gate. Both take the broad gate's path with the check's name, and no case of `lint` runs them. A request's stop of `lint` has a case, both while the command runs and before it starts. | Judged by the proofer of round 1: the broad gate's cases of the same path suffice, and no case of each is asked (`trail/rounds/round-1.md`). |
```

```iadd
verdict: fixed 38c90153
answer: Applied the paste-ready row as written, after reading it against `trail/rounds/round-1.md:157` and the row at `gaps.md:8`: the row's Item cell opens with `closed`, and its answerer cell cites round 1's judgment in place of naming the proofer as still to judge. `gaps.md` is the memo's own, and the first row, the owner's real login, stays open. `git grep -n "proofer of round 1" -- agentory/threads/1796342847-a-repositorys-inspector-module-can-name-no-check-beyond-the-broad-gate` prints the row's new cell and the lines of the round records that quote it, and no other place that states the row as open. The read of the range is the account in finding 1's `answer:`.
```

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the inspection's prompt now tells a check run after the target from one run before it. `apps/desktop/src/daemon/stage-records.ts:141` sets `after` with `holdsCommit(worktree, commit, step.commit)`, which is true where the target is the check's commit or an ancestor of it (`commit-reads.ts:74-80`). The equality test before it keeps the target itself out. `apps/desktop/src/daemon/chain/prompts.ts#checkLines` then says "a commit after your target that differs from it in the work item's closing records alone". I read that claim against `chain/standing.ts:301`. The target is the broad gate's commit where only closing records follow it, and otherwise the newest commit outside the closing records after it. So every commit between the target and a later check's commit touches closing records alone. The fix replaces no mechanism, and the defect is no race. The fix pass named one surviving mutant, the dropped `commit !== step.commit` guard. It is equivalent, as the `answer:` says: where the commit is the target, the line's `commit` is null and `checkLines` returns before it reads `after`. The broad gate's own line at `prompts.ts:294` needs no change, since the walk to the target starts at `gateCommit`. The files of both new cases passed in the suite run below: `chain-prompts.test.ts`, "says of a check whose newest run passed on a commit after the target...", and `chain-command-workflows.test.ts`, "tells, in the inspection's prompt, a check the module orders after the broad gate...". The second is the probe of round 1 made into a case, on the real chain command. Executed and read.

Round 1's finding 2 is closed `deferred #836`. It stands deferred there, and this round does not write it up again.

What matched: the hand resolutions of `84d3d55e`, each read in `git show --remerge-diff 84d3d55e`. Every conflicted hunk is resolved as `trail/phases/merge-1.md` says. Each `Standing` literal holds both sides' fields. `owlChainModule` takes #349's `skeleton` argument, passes it to `moduleForm`, and keeps this branch's refusal of a second check. `chain-command-stages.ts` drops `stepOwed`, which no line of the file calls once `owedHere` asks `stepUnder`. The docstring of `daemon-chain-stage.ts#inspectorUnchanged` says "the gate's step". Read.

What matched: a module's second check runs under each skeleton, in both launches. `chain/skeletons.ts#ORDERS` maps `rounds-then-inspection` to `stepOwed` and `inspection-alone` to `holding`, which returns `stepOwed`'s step unchanged or throws. So the `check` that `checkOwed` names reaches `chain-command-stages.ts#gate` (`step.check`, then `gateRun`, which takes the turn under the check's `config` name from `Standing.checks`). It also reaches `owed`'s output (`stepHere`, line 281) and the daemon's run (`daemon-chain-run.ts:355`, `this.runGate(..., step.check)`, after `inspectorUnchanged`). The inspection's prompt reads `Standing.beyond` through `stage-records.ts#inspectionStage` under either skeleton. Executed by the probe for the order, read for the launches. Finding 1 is about the case, not this code.

What matched: one source per fact after the merge. The checks the gate runs and the prompt names come from `Standing.checks` and `Standing.beyond`, which `gate-checks.ts#checksAt` reads through `workflow.ts#checksForm`. Whether the branch changed the module comes from `chain-command-here.ts#inspectorHere` in the pane and `daemon-chain-stage.ts#inspectorUnchanged` in the daemon. Where the module does not read, `checksAt` gives the broad gate alone. The pane's `owedHere` and the daemon's `skeletonAt` then refuse the step before a check runs, since both load the workflow whole. Read.

What matched: `719923d4`. `chain/says.ts` imports `BROAD_GATE` from `shared/protocol-chain.ts:27` and nothing from `workflow.ts`. That constant is the one home of the broad gate's name, which `workflow.ts#BROAD_GATE_CHECK` already takes its name from (phase 2). So the commit removes the cycle and adds no second spelling of the name. The bundle built in this round's suite run, whose global setup builds the app. Executed and read.

What matched: `da2ef38e`. The two cases of #349 now expect `check: "broad gate"` in `owed`'s gate output. Under `inspection-alone` and the Owl Chain's module that is what `stepHere` prints, since the Owl Chain's module holds the broad gate alone. Both files passed in the suite run below. Executed.

On `Workflow.checks`, which the spawn prompt asks about: the field is #348's. It stands at the merge base `b092afeb`, filled from `Module.checks` at `workflow.ts:349`. At `b092afeb` and at `1c8a0445`, `git grep` finds no reader of it under `apps/desktop/src`, and one reader in tests, `apps/desktop/test/workflow.test.ts:58`. This work did not add it, and its checks reach the gate through `Standing.checks`, not through it. Nothing decides on it, so no reader can be told a different list than the gate runs. It is a field no code reads, not a defect the release ships, so the round opens no finding. Dropping it, with the case at `workflow.test.ts:58`, is a cleanup the orchestrator can take into this work or leave for later. `Module.checks` is read, by `owlChainModule`'s refusal of a second check. Executed (`git grep`) and read.

Outside the fix diff, read and no finding: `chain-command-stages.ts:157` words the refusal of a call the step does not owe with `stageName(step.is, ...)`. So where the gate's step owes `lint`, a call of `round` is refused with "The records owe the broad gate". The sentence then says "Ask `owed` for the step", and `owed` names `lint`, so the session that reads it does the right thing next. The merge record's sample of base sentences that name "the broad gate" (`chain/judgments.ts`, `shared/protocol-skeletons.ts`, `chain-command-here.ts#inspectorHere`) is base text. Each sentence speaks of a route or a step that runs the broad gate among its checks, so no reader chooses differently for it.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0` named no file: "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.4.0." So no file needs a line on whether it holds one subject. The fix diff puts no new subject's logic in another subject's file. `stage-records.ts` calls `holdsCommit` of `commit-reads.ts`, which is wiring.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad gate: the full suite, the repository-wide lint and the typecheck. This round ran the test files `tests-reading.mjs` names for the fix diff's paths, and the suite stays `unverified`. | the branch at `1c8a0445` | the orchestrator |
| The inspection of a real `claude` role session after `lint` and the broad gate. | `gaps.md` `## Not verified`, first row | the owner |
| The text the merge brought in from the base: #653, #801, #700 item 1 and #349, each held at its own pull request. | `84d3d55e` | their own pull requests |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/test_tmp_check_under_skeletons.test.ts`, in `apps/desktop` of a clone at `1c8a0445`. The case gives `chain/skeletons.ts#stepUnder`, under each skeleton, a standing whose module holds `lint` and the broad gate, where the broad gate holds and the newest verdict is cleared. | 2 cases passed. Under `rounds-then-inspection` and under `inspection-alone`, a `lint` that does not hold owed `{ is: "gate", check: "lint" }`, a `lint` never run with no verdict owed the same, and a `lint` that holds owed `cleared`. |
| `git grep -n -F "holds: false" -- apps/desktop/test`, at `1c8a0445` | 8 lines, each in `apps/desktop/test/gate-checks.test.ts`. |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.4.0`, at `1c8a0445` | Exit 0: no file grew past the guide. |
| `OWLERY_BACKGROUND=1 sh <scratch>/heavy.sh node scripts/test-in-electron.mjs <the files>` in `apps/desktop` of the branch worktree at `1c8a0445`, over the 120 files `node apps/desktop/scripts/tests-reading.mjs` named for the paths the fix diff changes outside `agentory/`: the 13 paths of `git show --remerge-diff --name-only 84d3d55e`, and those of `719923d4`, `da2ef38e` and `28d9170d` | Exit 0. 116 files passed and 4 were skipped. 2086 cases passed and 12 were skipped. The skipped files are `pane-first-start.test.ts`, `pane-memory.test.ts`, `role-session.test.ts` and `screenshots.test.ts`, which start only where a variable of their own is set. Among the files that passed are `chain-skeletons.test.ts`, `chain-prompts.test.ts`, `chain-command-workflows.test.ts`, `chain-command-setup.test.ts`, `chain-command-stages.test.ts`, `workflow.test.ts` and `inspector-repository.test.ts`, and the 11 built-app files, whose global setup builds the bundle. |
