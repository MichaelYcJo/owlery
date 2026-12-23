# Review round 2: 1798039752-a-merge-with-a-later-edit-is-taken-back

```aicd
target: 8d060ad46, fixes e2c7fd1b4..8d060ad46
```

The round read the work item's own commits of the range and its two merges of the base, `69adac2ae` and `8d060ad46`, whose combined diffs hold no resolution by hand beyond adjacent paragraphs of the two architecture documents. The base's change of the turn (#1894) does not touch the merge pass this work changes.

Probe A and probe B are scratch test files of the round's clone, run with `node scripts/test-in-electron.mjs test/FILE` in `apps/desktop`. `## Probes` says what their cases do.

Three things are named here and are no finding, since each leaves the behaviour the frame states:

- The comment of `TRIES`, `apps/desktop/src/daemon/merge-take-back.ts:299`, says that a text written meanwhile is taken up "twice at most". That holds where the first read found nothing to copy. Where the first read made a copy, one late save is taken up and a second ends the five tries, with the merge left under way, both later texts kept and the sentence "something went on writing in it" (probe B G1).
- `failureForAgent` also cuts a crafter's own reason where the reason holds the words `; Owlery took back its merge of `: what follows them is missing from the next pass's prompt. A reason that holds the other clause's words, or a path of a copy, keeps its text (probe A F4). The stored failure the person reads is whole.
- Where a folder inside a copy cannot be read, `keptTexts` names nothing of the work item, and the removal then left the copy standing in the probe (probe A F5), so nothing unnamed was deleted.

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `takeMergeBack` (`apps/desktop/src/daemon/merge-take-back.ts`) copies, reads again, stages and reads once more before each `git merge --abort`. With a writer that saved at random moments through the take-back, 300 runs left no last-saved text outside both the worktree and the copies. With a folder git cannot write in, the take-back failed after the staging, and `inConflictAgain` left the index equal to the one before it, each stage of each conflict among them, for a resolved path, a deleted one, a modify/delete conflict and a merge with a submodule; the next take-back then went through. The window that is left is the one *Scope* Out 5, the rule, the changelog and `pr.md` name, and `git merge --abort` alone has it too: 1 of 150 single saves within 12 ms was lost by git with no Owlery code.

```aicd
confirms: round-1#2
```
What holds: The loss the dialog shows joins each text of the copies to the untracked files and to the stamp (`apps/desktop/src/daemon/worktree-loss.ts`), so a copy alone makes a delete ask for the force. The delete of a repository's work items runs `deleteOne` for each with its own stamp (`apps/desktop/src/daemon/daemon-repositories.ts`), so it reads the same list. A work item whose folder is gone or that is archived takes the same read, and one whose repository git cannot read removes no copy. Both editions of `docs/product.md` say so.

```aicd
confirms: round-1#3
```
What holds: `stage` passes `--sparse` only where `core.sparseCheckout` is true. A path in conflict outside the cone, staged and edited again, was taken back with both texts in the copy.

```aicd
confirms: round-1#4
```
What holds: `mergesNow` reads each commit of `MERGE_HEAD`, and the merge is taken back only where the base's commit is the only one. After a handed merge that was made, a second merge stayed under way with the person's text, and the sentence named the merge commit on the branch and the commit being merged. Where a usage limit rests the chain, the sentence is not shown, which the changelog's words `where the chain stops` allow.

```aicd
confirms: round-1#5
```
What holds: `failedPass` takes `failureForAgent`, which cuts the clause and its further copies and keeps the reason that follows, but for the case named above.

```aicd
confirms: round-1#6
```
What holds: With the second removal taken out of `apps/desktop/src/daemon/daemon-work-items.ts`, the case `leaves no copy of a work item deleted while a merge of its pass is taken back, also one made once the delete was answered` failed, waiting for that removal, and it passed with the line back.

```aicd
confirms: round-1#7
```
What holds: Both editions of the rule in `docs/architecture.md` state the exceptions, and `apps/desktop/src/daemon/daemon-repositories.ts` holds its comma. Each `to:` text of the frame's *Rule changes* stands in its document at the target, and each `from:` text in the base's.

What matched: the change does what the issue asks: a merge edited after it was staged is taken back, the text is kept, and the chain's next start goes on, read at `apps/desktop/src/daemon/merge-take-back.ts` and `apps/desktop/src/daemon/merge-pass-stages.ts`.

What matched: each unit the fix added has a caller and one job, and `TakenBack` has one reading: `failed` says whether the merge stands, and `copies` lists what stands on disk either way, read at `apps/desktop/src/daemon/merge-take-back.ts` and its three callers.

What matched: the changelog, `pr.md` and the folded frame rows hold against the code, but for the nit below.

One subject: `apps/desktop/src/daemon/daemon-chain-run.ts` it holds the run of a work item's chain, and the change adds three lines that hand the folder of copies to the merge pass.

One subject: `apps/desktop/test/chain.test.ts` it holds the cases of the chain's order from its records, and the change adds the expectations on `failedPass`.

## Nits

| What differs | Location |
|---|---|
| A6 names "five tries each found a text written meanwhile" as the cause. The five tries also end with fewer such texts: a first copy and two saves, each at the abort, end them, as may a staging that git refuses five times | `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/frame/design.md` *User scenarios & acceptance* |

## Not judged

| What | Location | Who answers |
|---|---|---|
| Whether a real crafter's merge is still taken as made after the fix pass | `agentory/threads/1798039752-a-merge-with-a-later-edit-is-taken-back/gaps.md` | the orchestrator, with `role:run:merge` |
| The staging and the marking of conflicts again with a git older than the 2.54 of this machine | `apps/desktop/src/daemon/merge-take-back.ts:285` | nobody in this run; the code leaves the merge under way where git refuses |

## Probes

| Command | Result |
|---|---|
| probe A F1, twice | 150 take-backs each while a writer saved a merged or a conflicted file at random moments: 91 and 95 left the merge under way, and 0 lost the last saved text. An earlier form of the probe compared the copies wrongly and is not counted |
| probe A F2 | a take-back that git fails after the staging, in 4 states: the index equal to the one before it in each, and the next take-back went through |
| probe A F3 | 6 states: `takeMergeBack` took back each one that `git merge --abort` alone took back, and one that it refused; a required filter that fails was refused by both |
| probe A F4, F5 | a reason that imitates the clause, and a copy with a folder that cannot be read, as said above |
| probe B G1 | one or two saves just before `git merge --abort`, with and without a first copy: only a first copy with two saves left the merge under way |
| probe B G2, G3 | the sparse state and the second merge, as the confirmations of findings 3 and 4 say |
| a script of 150 merges with one save within 12 ms of `git merge --abort`, no Owlery code | git refused 88 and lost 1 |
| `node scripts/test-in-electron.mjs test/daemon-merge-pass-left.test.ts -t "leaves no copy of a work item deleted"` | failed with the second removal taken out, passed with it back |
| `node scripts/file-sizes-notice.mjs --grew origin/release/next` | named the two files the `One subject:` lines answer |
| `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next` | exit 0, no line |
| `node scripts/documents-check.mjs` | passed |
