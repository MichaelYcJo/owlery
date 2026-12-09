# Review round 1: 1796766781-the-daemons-decisions-on-a-chains-stage-the-gate-and-the-machine-are-tested-through-a-running-daemon

```iadd
target: 7c4abef9 against origin/release/v0.6.0
```

The round read the work's own diff, `044d29ff..7c4abef9`. `044d29ff` is the release branch's head and the merge base, and the merge `7c4abef9` brought it in with no resolution of its own. The diff is 26 files: the five source modules and the six test files the phases changed or added, and the work item's records. The round read `routing.md`, the three frame files, `gaps.md` and `changelog.md` whole at the target, and the two phase records. This is round 1, so no earlier round carries a verdict. The round carried two coordinates from the frame and the phase records: G8's mutants E1 to E5 and W1 to W6, of which it wrote E1, E2, E3, E5, W3, W5 and W6 again at the target, and the phases' wiring mutant tables, which it read and did not run again.

## Findings

### 1. `frame/plan.md` *Overlap with the release* says this work changes `chain-start.test.ts` and `chain-handover.test.ts`, and the target changes neither

```iadd
severity: should
kind: acted-on record
location: `agentory/threads/1796766781-the-daemons-decisions-on-a-chains-stage-the-gate-and-the-machine-are-tested-through-a-running-daemon/frame/plan.md:57`, `agentory/threads/1796766781-the-daemons-decisions-on-a-chains-stage-the-gate-and-the-machine-are-tested-through-a-running-daemon/frame/plan.md:58`
evidence: executed `git diff --name-only origin/release/v0.6.0...HEAD -- apps`; executed `git diff --name-only 044d29ff origin/refactor/1057-the-daemons-decisions-on-the-chains-start-are-tested-through-a-running-daemon -- apps docs scripts`; executed `comm -12` of the two lists; executed `git grep -n -E "this work (changes|change)|changes cases of|which this work changes" -- agentory/threads/1796766781-the-daemons-decisions-on-a-chains-stage-the-gate-and-the-machine-are-tested-through-a-running-daemon`; read `agentory/threads/1796766781-the-daemons-decisions-on-a-chains-stage-the-gate-and-the-machine-are-tested-through-a-running-daemon/trail/phases/phase-1.md:32-47`
```

Why it matters: two sentences of the plan say what this work changes, and the target contradicts both. The orchestrator reads these rows when the second of #1057 and #1058 merges the base. The inspector reads a frame sentence that says what the work does, and `agents/inspector.md` step 4 withholds the inspection where HEAD contradicts one.

The claims and what the target holds:

- The #1057 row (`frame/plan.md:57`) says "this work changes cases of `chain-start.test.ts` and `chain-workflow.test.ts`". Its grounds say "Each changes different cases of the two test files". The diff changes `chain-workflow.test.ts` and `chain-gate.test.ts`, and no line of `chain-start.test.ts`. Phase 1's H1 sorts each row of `chain-start.test.ts` `kept`, with no line changed (`trail/phases/phase-1.md:41-47`).
- The #1059 row (`frame/plan.md:58`) says "#1059's rows stand in `chain-handover.test.ts`, `chain-start.test.ts` and `chain-workflow.test.ts` among others, which this work changes too". Of those three files, the diff changes `chain-workflow.test.ts` alone.

The search printed these two rows and three other lines. G7 (`frame/design.md:64`) and *Scope* Out (`frame/design.md:112`) say what this work leaves unchanged, and the target agrees. The #1074 row (`frame/plan.md:60`) names no file. The search is a sample: a sentence that states the files in other words escapes it.

The file both branches change is `chain-gate.test.ts`. This work changes its line 301, and #1057's branch at `7fa43d0f` rewrites its case at line 383 "refuses a start where the worktree's config.json names no command under the key". The two hunks stand 80 lines apart. The row's account of #1057's branch at `265d9390` is a reading dated 2026-12-09, and it stays as a claim about that moment. The fix touches only what the rows say of this work. The row's sentence on `withoutPid` holds: both subjects still import it from `daemon-chain-start.ts`, and #1057's branch at `7fa43d0f` still declares it there.

```text
frame/plan.md:57, the #1057 row:
- In "Where both change", replace "and this work changes cases of `chain-start.test.ts` and
  `chain-workflow.test.ts`" with "and this work changes cases of `chain-workflow.test.ts` and
  `chain-gate.test.ts`, and no line of `chain-start.test.ts`".
- In "Grounds", replace "Each changes different cases of the two test files" with
  "Each changes different cases of any test file both change".

frame/plan.md:58, the #1059 row:
- Replace "which this work changes too" with "of which this work changes
  `chain-workflow.test.ts` alone".
```

```iadd
verdict: fixed 2c180953
answer: The framer's fold `2c180953` made the change, which the orchestrator's row of `frame/plan.md` *Judgments of the run* sent it: the #1057 row now says this work changes cases of `chain-workflow.test.ts` and `chain-gate.test.ts` and no line of `chain-start.test.ts`, with grounds of "any test file both change", and the #1059 row says this work changes `chain-workflow.test.ts` alone of the three files; `git diff --name-only origin/release/v0.6.0...HEAD -- apps`, run at `a600e12f`, lists `chain-workflow.test.ts` and `chain-gate.test.ts` and neither `chain-start.test.ts` nor `chain-handover.test.ts`. The finding's search, `git grep -n -E "this work (changes|change)|changes cases of|which this work changes" -- agentory/threads/1796766781-the-daemons-decisions-on-a-chains-stage-the-gate-and-the-machine-are-tested-through-a-running-daemon`, run again at `a600e12f`, prints `frame/design.md:64` and `:112`, which say what the work leaves unchanged and which the target holds, as the round read; `frame/plan.md:57` and `:58`, the fold's rows, which now agree with that diff; `frame/plan.md:60`, which names no file; and the lines of `trail/rounds/round-1.md` itself, which quote the old rows. The implementer's pass also took three things the round's confirmations named as no finding: `947964ef` rewrites `changelog.md`'s sentence on the test files' times to claim no more than both phases' H2, giving `heavy-run.test.ts` 8.6 s after against 8.4 s before; `a600e12f` says in `changelog.md` that round 1 took out the two guards of `stage-outcome.ts` the phases left, and in `gaps.md` *Not done* that `gh issue view 1074`, read on 2026-12-09, lists phase 2's places; and `f3400afd`, a test-only commit, retitles `daemon-machine-awake.test.ts` "tells no client and writes no file for the choice that already stands, and takes one of the three after it" and `stage-models.test.ts` "…the inspection's among them…", whose two files ran with `node scripts/test-in-electron.mjs test/daemon-machine-awake.test.ts test/stage-models.test.ts` in `apps/desktop` at `f3400afd`: `Test Files 2 passed (2)`, `Tests 28 passed (28)`, exit 0; each H1 row names those cases by opening words the new titles keep. The read of the range, at `f3400afd`: `agentic range agentory/threads/1796766781-the-daemons-decisions-on-a-chains-stage-the-gate-and-the-machine-are-tested-through-a-running-daemon --from 7c4abef9 --out <scratch>/fix-1/range.txt --fix-pass` printed `agentic range: 7c4abef95a557742c7ac525218f68886a6bc3e0d..f3400afdd6dee30b3285c1846ffc3c138013c565`, `wrote: …/range.txt, 351 lines`, `bound: 40 lines, printed hunks cut at it: 1` and `not printed whole` for `routing.md`, `frame/design.md`, `frame/plan.md` and `frame/questions.md`, since `--fix-pass` prints them by their hunks; the read reached line 351, the file's last; it found `changelog.md`'s sentence that two guards took no mutant, which round 1's mutants had since taken out, and `gaps.md`'s sentence that the orchestrator was still to add phase 2's places to #1074, which `gh issue view 1074 --json body -q .body | grep -n "1058"` showed it had; `a600e12f` corrects both, and `git show --stat a600e12f` prints `changelog.md` and `gaps.md`, one line each. No other statement of the range stands against HEAD; this pass changes no source file and no test's assertion, so no other test file and no mutation run is owed, and the broad gate stays the orchestrator's.
```

## Confirmations

What matched: the order of effects, arm by arm, read against the base. In `ChainStageSubject.runStage` (`apps/desktop/src/daemon/daemon-chain-stage.ts:176-244`), the hashes are still read before the session and after its process has stopped. The stage is still listed before the wait. The session's failure, then `after` inside the `try`, then the ended stage, then its listing follow in the same order. `marked` is set in the callback that `stageChange` calls when the commit applies the change. The commit of its own still runs under the condition it had before, `local !== null && !marked && directory !== null`, now `failedStageCommit`'s (`apps/desktop/src/daemon/stage-outcome.ts:93-96`), and it is awaited before the throw. Its files, its subject, its change and its log of a failed commit are the same. `sessionFailure`, `afterFailure`, `stageEnded` and `envDecision` give the same values as the inline code for every input, including an empty error string. Arguments are still evaluated left to right, `withoutPid` before the clock.

What matched: in `GateSubject` (`apps/desktop/src/daemon/daemon-gate.ts:201-209`, `:250-325`, `:342-351`), the ask, the listing of the waiting stage, the read of the head again under the same three conditions, the closed check, the unstarted failure, the command, the ledger entry, the output, the record and the notes file's removal stand where they stood. The gate's place in `gates` is unchanged. `stopKept` keeps the first stop as `??=` did. `gateEnded` reads `gate.stopped` with no await between it and `enter`, as before. `runGate` throws the same sentences under the same conditions.

What matched: reads that moved, none of them an effect. `takeKeepAwake` reads `KeepAwakeStore.get` (`apps/desktop/src/daemon/keep-awake.ts:66-68`), which returns a field, before the refusal check. This is the phase record's claim, and it holds. `!this.options.holdAwake` became `!== undefined`, which is the same test for a `HoldAwake`, a function type. `readLoadWhileAsked` now evaluates `options.load !== undefined` on every call. `gateRun` now calls `now()` for `gateWaiting`'s `startedAt` where the turn came at once, and in `unstarted` where the listed stage is no longer in the chain. It also calls `stopped()` where no turn came. Each value read where it was not before is discarded. The daemon's clock is `Date.now`, or a constant or a settable variable in each test that passes one (`grep -rn "now: " apps/desktop/test`, executed), so no stored time moves.

What matched: `daemon.ts`, `daemon-chain-run.ts`, `daemon-handlers.ts`, `daemon-pull-request.ts` and `gate-outcome.ts` change by no line (executed: `git diff --quiet origin/release/v0.6.0...HEAD -- <the five files>` exited 0). The only `export` lines or signature lines the diff adds or removes stand in the new functions (executed: a `grep` of the diff for them). `RunningGate.stopped` keeps its shape as `GateStop`.

What matched: the order mutants at the target. Each batch was run with `--bail=1`, and a batch names no case.

- Over `chain-handover.test.ts` and `chain-start.test.ts` whole, `5 mutants, 5 red`. The five are G8's E1, E2, E3 and E5, written against the target's `runStage`, and N1. N1 sets `marked` when the change is built and not at the commit's turn, which is the rejected row of `frame/plan.md:22`.
- Over `chain-gate.test.ts` and `daemon-gate.test.ts` whole, W3, W5 and W6 gave `3 mutants, 3 red`.

So the orders the phase records call pinned are pinned at the merged target too. W1, W2, W4 and E4 were not run again. Each stands unpinned at the base and after, and `gaps.md` *Not done* gives each to #1074.

What matched: guards of the new functions that the phases' accounts did not name as mutated, each run in its `logic` file with `--bail=1`:

- `envDecision`'s `kind: "local"` and `stageEnded`'s copy of the listed stage: `2 mutants, 2 red`.
- `gateAfterSecond`'s order of the two failures, `gateRereadOwed`'s `waited` and the `waits` that `gateUnstartedStage` drops: `3 mutants, 3 red`.
- `keepAwakeTaken`'s refusal of the choice that stands: red.
- `loadTimerMove`'s `running` clause of the stop: red.

A mutation score licenses *tested*, never *safe*.

What matched: the cases that left a daemon file, and where each fact now stands.

- `chain-workflow.test.ts` "the inspection's" moved to `stage-models.test.ts:169`. That case is the first that calls `stagesInForce` with a workflow model other than the Owl Chain's. The wiring it read is in two places. The workflow is read at the head through `launchReads` in `runRoute` (`apps/desktop/src/daemon/daemon-chain-run.ts:595`), the same read the kept case "keeps what an inspection was launched" pins. The workflow handed to `routeModelsOf` is pinned by the cut case's round line, as phase 1's R1 shows.
- The build line of the cut "stages'" case: its fact is `stage-models.test.ts:169`'s.
- The composed sentence of `chain-gate.test.ts` "stops the chain as before where": its composition is `gate-stage.test.ts`'s call of `gateAfterSecond`. The case still reads the same sentence word for word at `apps/desktop/test/chain-gate.test.ts:302`, so no assertion was loosened.
- The sends of `sometimes` and of no choice in `daemon-machine-awake.test.ts`: their facts are `keep-awake-store.test.ts`'s call of `keepAwakeTaken`.
- The 200 ms wait at the daemon's start in `heavy-run.test.ts`: its fact is `loadTimerMove(false, false, true)`'s `stay`. The subject calls the decision only from `MachineTurns.watch` (`apps/desktop/src/daemon/daemon-machine.ts:145-150`), and the part of the case that stays reads the queue's handing (phase 2's mutants 4 and 6).

What matched: no kept case's assertion was loosened. The diff leaves `chain-handover.test.ts`, `chain-start.test.ts`, `chain-pane.test.ts` and `daemon-gate.test.ts` unchanged. Its changes to the four daemon files are the cuts above alone (executed: `git diff` of the test files).

What matched: `## Rule changes` places after the release branch's merged designs, and with #1057's in either order. The plugin's `rule_changes.py` (AgenticSeal 0.52.0) parsed and placed, on the target's `docs/`, the operations of the release branch's designs in their first-parent merge order: 2, 94, 6, 10, 4 and 108. It then placed this design's 4 and the 4 of #1057's branch at `7fa43d0f`, once in each order. Neither run refused an operation, and each run left one `stage-outcome.test.ts` line and one `gate-stage.test.ts` line in each of `docs/architecture.md` and `docs/architecture.ko.md` (executed, `## Probes`).

What matched: the narrow run at the target passed the 10 test files the diff changes or adds. It also passed the order cases' files `chain-handover.test.ts`, `chain-start.test.ts` and `daemon-gate.test.ts`: `Test Files 13 passed (13)`, `Tests 165 passed (165)`, exit 0.

What matched: each subject stands where *Scope* items 1 to 4 place it, `stage-outcome.ts`, `gate-stage.ts`, `chain/store.ts`, `keep-awake.ts` and `machine-turns.ts`. The subjects call into them, which is wiring.

`node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` named no file. It printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.6.0.", so no file is owed a line on its subject.

The following are no finding, since no reader acts differently on them, and each is named here with its coordinate. The title of `daemon-machine-awake.test.ts:108` still names "a choice that is none of the three", though the case now sends only the one that stands. The title of `stage-models.test.ts:169` names the inspector module, though the call writes the module's stage into the workflow by hand. `frame/plan.md:38` leaves a cut case's title to the build. `changelog.md:36` says "The changed daemon test files ran faster after the change than before". Phase 2's H2 gives `heavy-run.test.ts` 8.4 s before and 8.6 s after (`trail/phases/phase-2.md:181`). The paragraph claims no saving either way.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The 44 built-app files `tests-reading.mjs` lists for each phase's paths, the whole suite, the repository's lint and the typecheck at the target; the suite is `unverified` in this round | `gaps.md` *Not verified*, rows 1, 2 and 4 | the orchestrator, by its runs on the real path and then the broad gate, as the plugin's `skills/implement/orchestration.md` *Orchestrator: the order inside a ticket* orders them, and the inspector after them |
| W1, W2, W4 and E4 of G8, and the wiring survivors (the waiting and running stage's bound, the reread refusal's trim, the load-given clause, M3, M10), which no case pins at the base or after; not run again | `gaps.md` *Not done* | the orchestrator, through #1074 |
| `## Rule changes` written into `docs/architecture.md` and `docs/architecture.ko.md` | `gaps.md` *Not verified*, rows 3 and 5 | the settle after the release that carries this work item |

## Probes

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs` in `apps/desktop` over `stage-outcome`, `gate-stage`, `chain-store`, `keep-awake-store`, `machine-turns`, `stage-models`, `chain-gate`, `chain-workflow`, `heavy-run`, `daemon-machine-awake`, `chain-handover`, `chain-start` and `daemon-gate` `.test.ts`, load 6.04 before | exit 0, `Test Files 13 passed (13)`, `Tests 165 passed (165)` |
| `agentic mutate src/daemon/daemon-chain-stage.ts --timeout 900 --tests "node scripts/test-in-electron.mjs test/chain-handover.test.ts test/chain-start.test.ts --bail=1"` with E1, E2, E3, E5 and N1 | `5 mutants, 5 red, 0 SURVIVED` |
| `agentic mutate src/daemon/daemon-gate.ts --timeout 900 --tests "node scripts/test-in-electron.mjs test/chain-gate.test.ts test/daemon-gate.test.ts --bail=1"` with W3, W5 and W6 | `3 mutants, 3 red, 0 SURVIVED` |
| `agentic mutate src/daemon/stage-outcome.ts --tests "node scripts/test-in-electron.mjs test/stage-outcome.test.ts --bail=1"`, two pairs | `2 mutants, 2 red` |
| `agentic mutate src/daemon/gate-stage.ts --tests "node scripts/test-in-electron.mjs test/gate-stage.test.ts --bail=1"`, three pairs | `3 mutants, 3 red` |
| `agentic mutate src/daemon/keep-awake.ts` over `test/keep-awake-store.test.ts --bail=1`, and `src/daemon/machine-turns.ts` over `test/machine-turns.test.ts --bail=1`, one pair each | `red: the cases failed against the mutation (exit 1)`, each |
| `git status --porcelain` of the worktree after the mutants | printed nothing |
| `python3 test_tmp_rule_changes.py` in the round's scratch folder: `rule_changes.parse` and `apply_op` over the release branch's designs in merge order, then #1058 and #1057 in each order, on the target's `docs/` | each design placed every operation, `refused 0`, in both orders |
| `node scripts/file-sizes-notice.mjs --grew origin/release/v0.6.0` | exit 0, no file named |
