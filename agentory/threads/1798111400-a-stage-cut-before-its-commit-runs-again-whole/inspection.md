# Inspection: 1798111400-a-stage-cut-before-its-commit-runs-again-whole

The breaks were made in a clone of the inspector's own at `81b16e601`, whose `apps/desktop/src` is the audited commit's, and restored after each run. Each command ran in `apps/desktop` as `node scripts/test-in-electron.mjs` with the file the row names.

## Claims re-run

| Claim | Source | Command | Result |
|---|---|---|---|
| The keeper taken from the round turns S1 red | `trail/phases/phase-1.md` *Each case fails with the change taken out* | `test/chain-stage-cut.test.ts`, with `keep` taken out of the place `recordRound` is given | holds: S1 for the round and the SIGKILL case failed, the second since no commit was kept |
| A cut stage runs again whole without the finishing | `trail/phases/phase-1.md`, the breaks of `cut-commit.ts` and `daemon-chain-run.ts` | `test/chain-stage-cut.test.ts`, with the call of `finishCut` taken out | holds: all 7 cases failed, and a second proofer or crafter started where only the next role should |
| The wait taken out of the chain's turn turns S10 red | `trail/phases/phase-2.md`, "One break each" | `test/chain-stage-refused.test.ts`, with the call of `leftGitEnds` taken out | holds: both S10 cases failed |
| The rethrow of `CommitKept` taken out of `build-stages.ts` turns S16 red | `trail/phases/phase-2.md`, "One break each" | `test/chain-stage-refused.test.ts` | holds: S16 failed for the fix pass alone |
| The batch taken out of `stages-before-build.ts` is red | `trail/phases/phase-3.md`, "One break each" | `test/chain-frame-cut.test.ts` | holds: 3 cases failed, 2 of them since the record held no question |
| `cell` taken out of what `stage-commit.ts` keeps is red | `trail/phases/phase-3.md`, "One break each" | `test/chain-build-cut.test.ts` | holds: all 6 cases failed |
| The breaks of a merge that stands and of the `withheld` verdict are red | `trail/phases/phase-3.md`, the two runs of `agentic mutate` on `cut-commit.ts` over a chain | `test/chain-merge-cut.test.ts` with `tookMerge` giving false, and `test/chain-inspection-cut.test.ts` with `withheld` false | holds: S9 failed in the first, with the step gone, and S4 in the second |
| A take-back removes only what no commit of the branch holds, and no stage leaves a step again that stands `left` in the same words | `trail/rounds/round-3.md` finding 1, its close | `test/cut-commit.test.ts` with the head's blocks not kept, and `test/stage-outcome.test.ts` with each step left anew | holds: 2 cases failed in the first and 1 in the second, each on the step |
| The start asks first whether the branch holds the stage's record | `trail/rounds/round-2.md` finding 1, its close | `test/cut-commit.test.ts`, once with the landed commit not looked for and once with the head's record not asked about | holds: S3 failed in the first, and 11 cases in the second |
| A person's text at a record is copied, and a file of the session that is gone takes the commit back | `trail/rounds/round-1.md` findings 3 and 4, their closes | `test/cut-commit.test.ts`, once with no copy made and once with a file that is gone not noticed | holds: 4 cases failed in the first and 1 in the second |
| The failure of the broad run at `81b16e601` is a race of the case and none of the product | `frame/plan.md` *Judgments of the run*, its last row | `test/chain-pull-request.test.ts -t "head moved after the records were read"`, three times at `81b16e601` and three times at the base `c81c330f1` | holds: 3 passed at `81b16e601`, and 2 of 3 failed at the base with the broad run's own message |
| The corrected case waits for the stage's own read of the head | `568675f55`, `apps/desktop/test/chain-pull-request.test.ts:465` | the same command at `568675f55`, twice as it stands and once with the comparison of the head in `daemon-pull-request.ts#runPullRequest` taken out | holds: 2 passed, and with the comparison out the stage opened a pull request and the case failed. It commits only once the held read has arrived, and lets go after its commit |
| Nothing goes | `frame/design.md` *Removes* | `git grep -l killed-commit`, for the base's helper that `cut-daemon-run.ts` took the place of | holds: records alone name it |

## The change against the issue

| Item of the issue | Read against | Result |
|---|---|---|
| "After such an end, the head holds the stage's step once, held by a case." | `apps/desktop/src/daemon/cut-commit.ts#finishCut`, `apps/desktop/src/daemon/decision-record-text.ts#withAddedBlocks`, `apps/desktop/src/daemon/stage-outcome.ts#stageChange`; the S1 cases of `chain-stage-cut.test.ts`, `chain-frame-cut.test.ts`, `chain-build-cut.test.ts`, `chain-merge-cut.test.ts` and `chain-inspection-cut.test.ts` | holds |
| "The stage's answer is committed and not asked for again, or the record says why it cannot be." | `apps/desktop/src/daemon/cut-commit.ts#finishes` and `#takesBack`, whose decision by `owlery` is committed under `CUT_STAGE_SUBJECT` before the stage runs again | holds |
| "A daemon that kept the finished answer in its run folder until the commit stands could commit it without running the stage again." | `apps/desktop/src/daemon/stage-commit-kept.ts`, `apps/desktop/src/daemon/stage-commit.ts#commitRecords` | holds |

The sentences the change adds or rewrites in `docs/architecture.md`, its Korean edition and the code were read against the code, and `changelog.md` against the code and the issue. None is contradicted.

## Notes

No note.

```aicd
target: 568675f557a54c547d772a8e2c734b931257d650 against c81c330f179f13a181eb3ef2b2f0c7459efea620
Verdict: cleared
```
