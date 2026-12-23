# Review round 3: 1798039752-a-merge-with-a-later-edit-is-taken-back

```aicd
target: 155b61a68, fixes 8d060ad46..155b61a68
```

The range holds one commit of the work item, `f922d9eaf`, and the merge of the base `155b61a68`, which brings #1892. Round 2 left no finding open, so the round answers the comment and the frame row it noted, and the place where the two works meet.

The merge had one conflict that was resolved by hand, in the interface `ChainRunUses` of `apps/desktop/src/daemon/daemon-chain-run.ts`: two adjacent lines, of which each side had changed one. The resolution keeps both changes, `nameCopy` of this work and `mergedMeanwhile` of #1892. Nothing else of the merge differs from what git makes of the two sides by itself.

The probe is a scratch test file of the round's clone, run with `node scripts/test-in-electron.mjs test/FILE` in `apps/desktop`.

## Findings

None.

## Confirmations

What matched: the docstring of `TRIES` (`apps/desktop/src/daemon/merge-take-back.ts:299`) holds against the loop. A text saved while a copy is made costs one more try, and one saved after a try's first read costs two, the try it ends and the one that copies it. Round 2's probe G1 counts the same: a first copy and two saves, each at the abort, use up the five tries.

What matched: A6 of `frame/design.md` now says "five tries end with texts still written meanwhile", which is what the loop does, so round 2's nit is closed.

What matched: #1892's new stops leave no merge of Owlery's standing. The read of the pull request at the top of a turn comes before the turn merges the base, and `runMergePass` judges the branch before the turn ends, so no top of a turn meets a merge under way that a pass left without a sentence of its own. A stop that `ChainStageSubject.runStage` now throws before the crafter's session reaches the `catch` of `runMergePass` (`apps/desktop/src/daemon/daemon-merge-pass.ts`), which takes the merge back and joins both sentences. A start takes the merge back before the run reads the pull request (`apps/desktop/src/daemon/daemon-chain-start.ts:285`). The probe ran three of these meetings on a daemon, as `## Probes` says.

What matched: each `to:` text of the frame's *Rule changes* stands in its document at the target, and each `from:` text in the base's.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` it holds the run of a work item's chain, and the change adds three lines that hand the folder of copies to the merge pass.

One subject: `apps/desktop/test/chain.test.ts` it holds the cases of the chain's order from its records, and the change adds the expectations on `failedPass`.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| A real crafter's merge on the chain's run and stage as #1892 left them: the run the closed row names was taken at `8d060ad46`, before that merge | `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/gaps.md` | the orchestrator, who decides whether `role:run:merge` is owed again |

## Probes

| Command | Result |
|---|---|
| the probe, the pull request merges on GitHub while the crafter's pass edits a staged resolution and makes no merge | the merge was taken back, the copy held the edit, the chain stopped with the sentence that names the copy, and no later stage ran |
| the probe, the pull request merges while the pass makes the merge | the pass finished, and the next turn stopped the chain on the merged pull request, with no proofer started and no pull request stage run |
| the probe, the daemon ends during the pass, and the pull request merges before the next daemon starts | the start took the merge back and named the copy on the cut stage, and the chain stopped on the merged pull request |
| `git merge-tree --write-tree f922d9eaf e3f1529ec`, compared with the target's tree | they differ in the one conflict of `daemon-chain-run.ts` alone |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | named the two files the `One subject:` lines answer |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, no line |
| `node scripts/documents-check.mjs` | passed |
