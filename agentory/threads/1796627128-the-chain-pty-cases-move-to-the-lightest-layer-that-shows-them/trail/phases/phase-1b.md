# Phase 1b: 1796627128-the-chain-pty-cases-move-to-the-lightest-layer-that-shows-them

## What this phase found

The phase moved the eight cases of `apps/desktop/test/chain-inspection.test.ts` that `frame/design.md` G9 sorts `function now` and phase 1 left in `pty`, as the row of 2026-12-07 in `frame/plan.md` *Judgments of the run* decides. Each now calls the unit G9 names, or the unit its body reaches, on the chain command's world (`chain-command-run.ts#commandWorld`, built once per file through `worlds.ts#world`), and none starts a daemon, pane, pty or Electron. At `7f5f44b0`, `chain-inspection.test.ts` holds ten cases: nine that `trail/phases/phase-1.md` H1 sorts `running system` or `after a split`, and the arm of a daemon given no version, which H1's row "writes no verdict where the daemon cannot name who" keeps in `pty` because the daemon refuses it before `recordVerdict` is called. No file under `apps/desktop/src` changed (executed: `git diff --stat be952aae -- apps/desktop/src` printed nothing).

### The records each case needed

`gaps.md` *Not done* named the gap: no builder gave the records a chain writes across several stages. The phase added four builders to `apps/desktop/test/chain-roles.ts`, each committing one record the way the daemon's stage does, with the subject the standing reads:

| Builder | What it commits | Subject |
|---|---|---|
| `commitFixPass` | The routing, round 1 with one finding, a fix and its close block `fixed`, which is a last fix pass small by count | `chore: record the fix pass of round 1` |
| `commitGateRun` | A run of `trail/gate.md` naming HEAD and the base, both as commit ids, since `run: <head> against main` does not read whole | `chore: record the broad gate's run` |
| `commitVerdict` | A run of `inspection.md` with a verdict and its `confirms:` lines, naming the commit given as `at` | `chore: record the inspector's verdict` |
| `commitRuling` | A decision by the orchestrator in `decisions.md` | `chore: record the orchestrator's ruling on the inspector's question` |

`commitVerdict` takes `at` because `chain/step.ts#unconfirmedBy` owes the verifying round only where the verdict names the commit the gate ran at (`standing.verdictCommit === standing.inspected`); a verdict naming its own record's commit owes the inspection again, which is not what the daemon writes (read: `chain/step.ts`, and the first run of the S4 case, which failed that way).

### H1. The sort of the eight cases, and where each stands now

`apps/desktop/test/chain-inspection.test.ts`

| Case | Sort | Stands in | Function or tangle | Grounds |
|---|---|---|---|---|
| counts the undecided verdicts alone toward the ceiling of rulings | function now | logic, `chain.test.ts`; process, `stage-records.test.ts` | `chain/step.ts#inspectionBefore`; `stage-records.ts#recordVerdict` | Split by what each part pins. The count, a withheld verdict being none of the undecided ones, `defer` offered at the second and the questions carried past the ceiling, is `inspectionBefore` with a ceiling of 1 in `chain.test.ts`. The refusal of an `undecided` answer where only `cleared` and `withheld` were offered is `recordVerdict` with `offersUndecided: false` in `stage-records.test.ts`. That the daemon's ruling prompt offers `step or defer>` stays in the kept case "rules on the first two undecided verdicts of an inspection where the daemon's options name no ceiling". |
| runs the ruling on the newest verdict's question at the next start | function now | process, `chain-standing.test.ts` | `chain/standing.ts#standingOf`, `chain/step.ts#inspectionBefore` | Rewritten as calls: a verdict then no ruling reads `unruled`, the ruling is owed before another inspection with `defer` past the ceiling, and once a ruling carries the question (`carriedDecided`), the inspection names it. The stage that failed and the sentence of the cut are the daemon's wrap, and stay unshown by this file. |
| runs the ruling on the verdict's question before another inspection where a merge of the base stands between them | function now | process, `chain-standing.test.ts` | `chain/standing.ts#standingOf` | Rewritten as calls on a world with a merge git made: the gate is owed first, then the ruling, then inspection run 2, and the merge's subject hides neither record. |
| runs the round and the gate before the ruling where that merge carries a resolution | function now | process, `chain-standing.test.ts` | `chain/standing.ts#standingOf` | Rewritten as calls on a merge whose resolution writes `resolved.txt` outside the work item's directory: round 2, then the gate, then the ruling. |
| hands the inspector that follows a lapsed inspection the part that changed since the cleared commit | function now | process, `stage-records.test.ts` | `stage-records.ts#inspectionStage`, `#recordVerdict` | Rewritten as calls: a commit after the cleared inspection owes round 2 on the commits after round 1's target, then the gate; the prompt `inspectionStage` composes names run 1 and its cleared commit and holds the paths that differ since it and not `feature.txt`; verdict run 2 names the new gate's head. The pull request that carried the inspection, and the inspection state the client reads, are the daemon's. |
| hands the inspector the whole branch since its base where the cleared commit is no ancestor of the gate's commit | function now | process, `stage-records.test.ts` | `stage-records.ts#inspectionStage` | Rewritten as calls after a rebase onto a base that gained a commit: the prompt does not follow run 1, names the branch since it left its base with `feature.txt`, and not the base's own commit. The routing that stops before the pull request was the daemon's way to rest the chain, and the call needs none. The case's gate run and the base it hands `inspectionStage` name `main`'s commit before the base gained its commit, where the daemon would name the commit after it; the prompt's paths are read against the branch `main` (`ChainBase.reads`), so the assertions read the same either way, and a unit that read them against the stale commit would list `on-main.txt` and fail the case (read; no mutant ran it). |
| runs the gate and the inspection after a last fix pass small by count, with no round 2 | function now | process, `chain-standing.test.ts` | `chain/standing.ts#standingOf`, `chain/step.ts#stepOwed` | Rewritten as calls: the gate, then inspection run 1 owing `round-1#1` with no round 2 record, then `cleared`; a record committed after it owes inspection run 2 with `round-1#1` again. The prompt naming `round-1#1` and the verdict's `confirms:` line with the daemon's lines below it are held by `stage-records.test.ts`'s case S6, which phase 1 moved. |
| stops at a withheld verdict that leaves the owed finding unconfirmed | function now | process, `chain-standing.test.ts` | `chain/step.ts#stepOwed` (`unconfirmedBy`) | Rewritten as calls: a withheld verdict at the gate's head owes round 2 with the target `<head>, fixes <routed>..<head>`, and after round 2 confirms `round-1#1` and the gate runs, inspection run 2 owes nothing. The chain's stop sentence is the daemon's wrap. |

Facts the eight cases pinned that no call shows, and where each stands at `7f5f44b0`: the ruling prompt's `step or defer>` (the daemon's `runRuling`, in the kept case at `chain-inspection.test.ts:204`), and the ruling prompt's list that names the question, which the two merge cases asserted and which the calls show as the `question` `inspectionBefore` gives the ruling; the `Decision N` lines of the inspector's prompt (`chain-prompts.test.ts:564` and `:587`); the pull request that carries the inspection and its `gh` calls, and the sentences of a failed stage and of a stopped chain (the daemon's, in the kept `running system` cases of `chain-inspection.test.ts` and of the files `frame/plan.md` *Phases* gives to phase 2). Each was judged against `frame/design.md` *Scope* item 2, which keeps in `pty` what the daemon decides.

### H2. Each changed file alone, before and after

Each run is `node scripts/test-in-electron.mjs test/<file>` in `apps/desktop`, one at a time, with nothing else of the phase running (executed). The time is vitest's `Duration`. Before ran at `be952aae`, after at `7f5f44b0`, each with a clean tree. The load is the 1-minute figure of `sysctl -n vm.loadavg` before and after each run.

| File | Before, s | After, s | Ratio | Expected ratio |
|---|---|---|---|---|
| `apps/desktop/test/chain-inspection.test.ts` | 32.65 | 16.07 | 0.49 | 0.30 |
| `apps/desktop/test/chain-standing.test.ts` | 1.29 | 3.99 | - | - |
| `apps/desktop/test/stage-records.test.ts` | 3.71 | 5.70 | - | - |
| `apps/desktop/test/chain.test.ts` | 0.311 | 0.308 | - | - |

The 1-minute load before and after each run: `chain-inspection.test.ts` 3.07 and 3.12 before, 3.92 and 3.35 after; `chain-standing.test.ts` 3.12 and 3.12 before, 3.35 and 3.24 after; `stage-records.test.ts` 3.12 and 4.07 before, 3.24 and 3.20 after; `chain.test.ts` 4.07 and 4.07 before, 3.20 and 3.20 after. G7's expected ratio of `chain-inspection.test.ts`, 0.30, is of its time before phase 1, 47.28 s, and the file stands at 0.34 of it.

A first after-run at the same commit took 33.53 s, 8.19 s, 11.11 s and 0.633 s at a load of 17.6 to 18.8, while other sessions' suites ran; the phase measured again at a load comparable to the before runs and reports that second run.

`chain-inspection.test.ts` lost 16.58 s and the two light files gained 4.69 s, so the four files together run 11.9 s faster. The light files stand under their budgets: `chain-standing.test.ts` and `stage-records.test.ts` under the `process` budget of 60 s, `chain.test.ts` under the `logic` budget of 5 s (acceptance row 6).

`chain-inspection.test.ts` stands at 0.34 of its time before phase 1, where G7 expects 0.30. Every case G9 sorts `function now` in it has now moved, but for the arm of a daemon given no version that the opening paragraph names. What separates 0.34 from 0.30 was not measured: one run on each side does not separate the daemon's fixed cost per case from the load.

### Departures from the frame, with their grounds

- **The ceiling case is split between a `logic` and a `process` file.** G9 sends it whole to `chain.test.ts`, but one of its facts, that an `undecided` answer offered none is refused and nothing of the run is written, is `recordVerdict`'s, which needs a repository. That part went to `stage-records.test.ts`, beside the other cases of `recordVerdict`.
- **Two cases G9 names under `chain/standing.ts#standingOf` call `chain/step.ts#stepOwed` as well, and stand in `chain-standing.test.ts`.** The cases of the small fix pass pin the step the standing owes, which `stepOwed` derives from the standing `standingOf` reads from git; the file's opening comment names both units, and a case that read the standing by hand in `chain.test.ts` would test the derivation and not the read (`frame/plan.md` *Alternatives considered*, the row on a decision made over a repository).
- **The `process` cases of the ruling and of the merge build a world of their own kind per file, not per case.** `chain-standing.test.ts` copies `builtWork` and `smallWork`, each built once through `worlds.ts#world`, as `frame/design.md` *Scope* item 4 asks.

### Each light file seen red against a broken unit

Each run is `agentic mutate` at `7f5f44b0`, and each mutant was red (executed). `agentic mutate` restored each file from its own copy, and `git status --short apps` printed nothing after the last run (executed).

| Light file | Unit | Mutant | Result |
|---|---|---|---|
| `chain-standing.test.ts` | `chain/standing.ts#standingOf` | the newest verdict read as unruled whatever subject its newest record carries (`unruled = recorded !== undefined`) | red |
| `chain-standing.test.ts` | `chain/standing.ts#standingOf` | the ruling's subject not read as a record of the inspection | red |
| `chain-standing.test.ts`, `chain.test.ts` | `chain/step.ts#unconfirmedBy` | no round owed for a withheld verdict that leaves a close unconfirmed (`false`) | red |
| `chain-standing.test.ts`, `chain.test.ts` | `chain/step.ts#inspectionBefore` | `defer` offered at the ceiling rather than past it | red |
| `chain-standing.test.ts`, `chain.test.ts` | `chain/step.ts#inspectionBefore` | no question carried to the inspection past the ceiling | red |
| `chain.test.ts`, the new case alone (`-t 'a ceiling of rulings of 1'`) | `chain/step.ts#inspectionBefore` | the two mutants above, each | red, red |
| `stage-records.test.ts` | `stage-records.ts#inspectionStage` | no cleared commit read, so no lapsed inspection is followed | red |
| `stage-records.test.ts` | `stage-records.ts#inspectionStage` | the cleared commit taken as an ancestor of the gate's commit whatever git reads | red |
| `stage-records.test.ts` | `stage-records.ts#recordVerdict` | no refusal of an `undecided` verdict the inspection did not offer | red |

The run of the new `chain.test.ts` case alone and the run of `stage-records.ts` overlapped in time, against the rule of one run at a time. Each mutated a different file, and the mutants of `stage-records.ts` ran after the run of `chain/step.ts` had ended and restored its file: the last `chain/step.ts` mutant ended at 22:21:33 and the three `stage-records.ts` mutants took the last 22 s of a run that ended at 22:21:59 (read: the two outputs' times). The overlap fell on the baseline of `stage-records.test.ts`, which passed.

### The runs of the phase

- `pnpm run typecheck` in `apps/desktop` exited 0 at `7f5f44b0` (executed).
- `node scripts/file-sizes-notice.mjs --grew origin/release/v0.5.0` named `apps/desktop/test/chain.test.ts`: 815 lines, past the guide of 800, and 806 at the merge base (executed). The phase grew it by one case of nine lines. It still holds one subject, what a chain owes at each step as `chain/step.ts` decides it, and the case sits in its describe of the step `inspection`.
- `node apps/desktop/scripts/tests-reading.mjs` over the five paths the phase changed listed the test files it prints at `7f5f44b0`, because `chain-roles.ts` is a helper those files' imports reach. The four files of H2 ran alone there; the rest of the list ran as one run of `node scripts/test-in-electron.mjs <files>` in the launcher's turn, and exited 0 with 85 files passed and `screenshots.test.ts` skipped, as it is outside a screenshot run (executed). The phase changed no existing function of `chain-roles.ts`: its diff from `be952aae` removes only the import it widens (read). That run named four files past their layer's budget, `chain-pull-request.test.ts`, `chain-judgments.test.ts`, `chain-start.test.ts` and `chain-command-stages.test.ts`, none of which the phase changed; `frame/plan.md` *Phases* gives the first three to phase 2.
- `OWLERY_TEST_SLOW=1 OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/<file>` ran once, alone, for each `process` and `pty` file the phase changed, and each exited 0 (executed). Slowed, `chain-inspection.test.ts` took 102.1 s, over the 60 s of a file's budget, against 155.9 s slowed after phase 1; `chain-standing.test.ts` took 21.6 s and `stage-records.test.ts` 37.5 s. `chain.test.ts` is a `logic` file and has no slowed run.
