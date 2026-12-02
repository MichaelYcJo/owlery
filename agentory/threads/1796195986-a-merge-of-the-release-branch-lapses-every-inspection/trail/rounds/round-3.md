# Review round 3: 1796195986-a-merge-of-the-release-branch-lapses-every-inspection

```iadd
target: a20a0769, fixes 269656cb..a20a0769
```

The round read the range `269656cb..a20a0769`: the fix pass `a987940a`, the framer's fold of Q1 `80e98ca8`, the records commits, and the repair `a20a0769`. No merge of the base stands in the range. It carried from round 2 the coordinates of the readers (`chain_check.py#records`, `#follows`, `#channel`, `chain/step.ts#stepOwed`) and re-established each verdict below. The fix pass's mutation runs were carried as claims and not run again.

## Findings

No finding.

## Confirmations

```iadd
confirms: round-2#1
```
What holds: `pr-check/skills/code-review/scripts/chain_check.py#records` now sets `held` to False where `found` is `merge` or `unreadable`, after the re-walk with `merges_only=True`, so `channel` refuses the finding as owing the verifying round with no count and the confirmation loop prints nothing (`read`). The close's three inputs hold: a small tail with no merge that owes a round keeps `held`; a tail not small leaves `held` false and says its count; a merge that owes the round is the one input that changed. The case added at `apps/desktop/test/pr-check-small-change.test.ts:81` builds both histories round 2 named, with and without a small commit before the merge, and asserts the round line and the absence of the confirmation line. It ran green with the gate and chain files (`executed`: 3 files, 47 cases passed).

What matched: the repair `a20a0769` states the rule as the code reads it. The module docstring's records entry and the `channel` docstring give the small tail of one-parent commits, the merge that owes the round whatever the count, and that no finding then stands on a `confirms:` line, which is what `records` does at the lines above. `pr-check/README.md`'s rounds-arm sentence gives the same two cases in its new sentence, and `lib/small_change.py` is the reader of the count. `apps/desktop/src/daemon/chain/step.ts`'s order comment says the order reads no `Small change` bound and owes the round for a pass the check leaves to the inspector, which `stepOwed` does in this tree: no `Small change` reader stands in `apps/desktop/src/daemon/chain` (`executed`: `grep -rn -i small apps/desktop/src/daemon/chain`, which prints only `judgments.ts`'s unrelated model sentence and the new comment). The README sentence names `Small change` as the key's name, which #544 leaves in place for the check.

What matched: the fold of Q1 and the records commits read as the frame, gaps and gate record state them, at the commit the target names.

## Not judged

| What | Location | Who answers |
|---|---|---|
| The whole suite and the typecheck at the head the inspection reads; the round ran three test files only (contract rule 2), so the suite stands `unverified` | `gaps.md` `## Not verified`, row 1 | the orchestrator, by `node scripts/gate.mjs` once the rounds end |
| The check's answer at GitHub's own test merge | `frame/questions.md` Q1 | the owner, as its row names |

## Probes

| Command | Result |
|---|---|
| `OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs test/pr-check-small-change.test.ts test/pr-check-gate.test.ts test/chain.test.ts` in `apps/desktop` at `a20a0769` | exit 0: 3 files, 47 cases passed |
| `grep -rn -i small apps/desktop/src/daemon/chain` | `judgments.ts` and the new comment of `step.ts` only |
