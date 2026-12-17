# Review round 2: 1797483312-the-release-merge-answer-says-every-check-must-pass

```iadd
target: 25207b568, fixes 3551ff6a6..25207b568
```

This is a verifying round over a merge of the base. The range `3551ff6a6..25207b568` holds one commit, the merge `25207b568` of `origin/release/v0.10.1` at `b4f105bb0`, which brought in #1383's change (pull request #1421, a check that concluded neutral). `git log --ignore-submodules=none --no-merges 3551ff6a6..25207b568 ^origin/release/v0.10.1` prints no commit, so the branch's own commits in the range are none, and the code the round reviews is the merge's resolution alone. The commits between round 1's target `a0a170bb9` and `3551ff6a6` touched the work item's records alone, and the inspection at `3ee0b27ce` read them. Each record was read whole at `25207b568` after stage 1: `routing.md`, `frame/plan.md` *Judgments of the run* first (two rows, no correction row), then `frame/design.md`, `frame/plan.md`, `frame/questions.md`, `gaps.md`, `changelog.md`, `trail/phases/phase-1.md` and `trail/rounds/round-1.md`. The round read issue #1395 with `gh issue view 1395`. `agentory/parity.json` is not declared.

The round re-established that the merge left the branch's own change whole. The lines that `git diff 59a1f079e 3551ff6a6 -- apps` adds and removes are byte for byte those of `git diff b4f105bb0 25207b568 -- apps` (`cmp` exit 0). The base changed none of the files this work changes under `apps/`. So the stage 1 answers of round 1 on `apps/desktop/src/shared/protocol-release.ts` and its cases stand at this target with no new reading.

Carried from round 1: the coordinates of finding 1, the sentences of a held merge at `apps/desktop/src/daemon/release-close.ts:207`, `apps/desktop/src/daemon/chain/pull-request.ts:134` and `apps/desktop/src/daemon/head-runs.ts:67`. Round 1 closed that finding `deferred #1420`, and it stands deferred to issue #1420, open in milestone 5 ("after the PR, and limits"). This round does not write it up again. Round 1 closed no finding `fixed` or `rejected`, so this round owes no `confirms:`, `reopens:` or `regression:` line.

The orchestrator's claims that `node scripts/documents-check.mjs` passed and that `tsc --noEmit` in `apps/desktop` exited 0 at `25207b568` were not run again. The round did not need them: the resolution changed no code, and the round read the two paragraphs directly.

## Findings

The round has no finding.

## Confirmations

What matched: the resolved paragraph of `docs/architecture.md` holds both sides and drops nothing either wrote. The round word-diffed the merge base `59a1f079e`, each parent of `25207b568` and the merge, with `git diff --no-index --word-diff=plain`. The change from the first parent `3551ff6a6` to the merge holds exactly the words #1383 changed from the merge base to `b4f105bb0`: "concluded neutral", the count of neutral and skipped checks, "Neutral", the sentence on a check that judged neither way, "(#1375, #1383)", and "has passed, concluded neutral or was skipped" in the release close's paragraph. The change from the second parent `b4f105bb0` to the merge holds exactly the words this work changed from the merge base to `3551ff6a6`, which is the sentence of `## Rule changes`. Executed.

What matched: the Korean edition `docs/architecture.ko.md` holds both sides the same way. Its change from `3551ff6a6` to the merge equals #1383's change, "중립으로 끝난 검사와", "각각", "\"Neutral\"이나", the sentence on a check that judged neither way, "(#1375, #1383)" and "통과했거나, 중립으로 끝났거나,". Its change from `b4f105bb0` to the merge equals this work's sentence. Executed.

What matched: the `to:` sentences of `frame/design.md` `## Rule changes` stand verbatim in the merged tree, and the `from:` sentences are gone. `grep -c -F` with each `to:` line counted one match in `docs/architecture.md` and one in `docs/architecture.ko.md`. The same search with the `from:` lines counted none in either file. Executed.

What matched: nothing the merge brought in contradicts H1 or the reading in the rule's sentence. After #1383, `checkOf` stores `NEUTRAL` as `neutral` (`apps/desktop/src/daemon/pull-request-checks.ts:22`, `:38`). `checksOf` still gives `passed` where no check failed or is pending (`pull-request-checks.ts:117`). So `closeMergeOwed` lets a neutral check other than `inspection` through and holds a pending or failed one (`apps/desktop/src/daemon/release-close.ts:207-210`). It still asks for `inspection` concluded `SUCCESS`, so a neutral inspection holds the merge. H1 says the merge goes "once Owlery's inspection of its pull request has passed and no other check of it has failed or is still running", which holds for each of the five states. G6 of `frame/design.md` and the #1383 row of `frame/plan.md` *Overlap with the release* said so before #1383 merged, and the merged code bears them out. The rule's sentence says the 0.9.0 and 0.10.0 merges went ahead over a skipped check, as the merge does now. A neutral check passed under those builds too: `PASSING_CONCLUSIONS` holds `NEUTRAL` at `v0.9.0` and at `v0.10.0` (`apps/desktop/src/daemon/pull-request-checks.ts:16` at each tag). So "the same merge" in that sentence still holds. Read.

What matched: the merge's resolution touches no seam of the code. It changed two paragraphs of the policy documents, and no test reads their words. No break is owed. Read.

What matched: no file grew past the guide. `node scripts/file-sizes-notice.mjs --grew origin/release/v0.10.1` printed "No file under apps/desktop/src or apps/desktop/test grew past the guide of 800 lines since the merge base with origin/release/v0.10.1." and exited 0. Executed.

What matched: no case candidate needs a judgment. `node apps/desktop/scripts/case-candidates.mjs --new origin/release/v0.10.1` printed no line and exited 0. Executed.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The broad run at the merge commit. `trail/gate.md` records the gate at `3ee0b27ce` against `59a1f079e`, and the merge brought in #1383's code and cases after it. The run after a merge of the base is the orchestrator's broad run or `agentic pr-wait`, and no round takes it. | `agentory/threads/1797483312-the-release-merge-answer-says-every-check-must-pass/trail/gate.md` | the orchestrator |

## Probes

| Command | Result |
|---|---|
| In the round's scratch directory, the merge base, both parents and the merge of `docs/architecture.md` and `docs/architecture.ko.md` written with `git show`, then `git diff --no-index --word-diff=plain --word-diff-regex='[^[:space:]]+'` from merge base to each parent and from each parent to the merge | for each file, the words from the first parent to the merge equal those from the merge base to the second parent, and the words from the second parent to the merge equal those from the merge base to the first parent |
| `git diff 59a1f079e 3551ff6a6 -- apps` and `git diff b4f105bb0 25207b568 -- apps`, their added and removed lines written to two files and compared with `cmp` | exit 0: the branch's change under `apps/` is the same before and after the merge |
| `grep -c -F` with each `to:` line, then each `from:` line, of `frame/design.md` `## Rule changes`, over `docs/architecture.md` and `docs/architecture.ko.md` at `25207b568` | `to:` one match in each file; `from:` no match in either |
