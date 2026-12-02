# Review round 2: 1796195988-the-form-decides-for-the-person-what-create-does

```iadd
target: c33c5a9e against release/v0.3.3
```

This is a verifying round. Its target is the range `138395dc..c33c5a9e`: the fix pass `a7b1d705` and `7ba9ff91`, and the merge of the base `c33c5a9e`. Round 1's coordinates were carried and its verdict was not: the code of `form.ts` and the two new cases were read again at the target. The wording of records was not reviewed.

## Findings

No finding. Round 1's one finding is answered below, and the fix and the merge brought no defect of their own.

## Confirmations

```iadd
confirms: round-1#1
```
What holds: the fix closes finding 1 in both orders of the answers. The order keep, fetch, creation is read at `apps/desktop/src/renderer/form.ts:326`: `takeBase` sets `createdSays` to the fetch's sentence and appends `KEEP_FAILED` where the variable already holds it. The order fetch, keep, creation is read at `form.ts:410`: the keep's `.then` joins `KEEP_FAILED` after what the fetch said, and drops the empty part. `createdSays` is reset at `form.ts:395` before either writer can run, so a sentence of an earlier creation does not carry. A fetch answer of another base stays out through the `key === createdBase` test. The reads at `form.ts:451` and `renderer.ts:504` are unchanged. Executed: both cases pass, each at the status line of the built app, which holds `KEEP_FAILED` and the fetch's "could not be fetched (origin did not answer in 10 seconds)". The second case holds the keep's answer for 13 seconds, past the ten the daemon gives the remote, so its order cannot be the first case's.

What matched: the state the cases leave. The second case is the last of `test/work-item-form-choice.test.ts` and leaves the handler of `owlery:save-create-choice` swapped, as its comment says, and the app is closed by `afterAll` of that file, so no later case or file meets the handler. Both cases end with `unanswering.stop()` and `rmSync(CHOICE_FILE(), ...)` in `finally`. The first case leaves `origin` set to the stand-in's URL and `origin/feature` pushed, and the second case reads that push, as its comment states; run alone by name it would stand on `choose("work-item-base", "origin/feature")` with no such base. The file runs whole at the broad gate and at `check`, so this is no finding.

What matched: the merge `c33c5a9e`. `git show --remerge-diff c33c5a9e` prints no hunk, so git resolved it with no conflict and the resolution holds nothing to review. The merged-in text (`5f460565`) is other work items' and was not reviewed. It touches no file of this work item's diff, so no unit of the diff or sentence of the records is contradicted by it that this round could find.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The suite, the lint and the typecheck as a whole, labelled `unverified` | the repository | the orchestrator's broad gate, after the runs on the real path, and the inspector's spawn after it |
| The other built-app files that read `form.ts` (`test/work-item-form.test.ts`), which this round did not run, since it stays inside the fix diff | `apps/desktop/test/` | the orchestrator, at its broad run |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/work-item-form-choice.test.ts` in `apps/desktop` | exit 0; 1 file, 11 cases passed, the two new cases in 10.3 s and 13.6 s |
| `git show --remerge-diff c33c5a9e` | no hunk |
