# Review round 2: 1798136103-an-inspection-that-leaves-a-step-stands

```aicd
target: 192783c67, fixes 503922b40..192783c67
```

## Findings

None.

## Confirmations

```aicd
confirms: round-1#1
```
What holds: `apps/desktop/src/renderer/index.html:1443` says that an inspection lapses if a later commit changes more than the closing records. After "Mark taken" the place reads "Cleared at" with the inspected commit, and the note agrees with it: `docs/aicd.md:112` counts a commit that only marks a step taken as a closing record, and `apps/desktop/src/daemon/left-steps.ts#lapsesSince` reads it so. `docs/design.md:555` and `docs/product.md:7`, with their Korean editions, say the same. The search of the finding now prints the note, the two quotes of it, `docs/product.md:7` and the new case, each in the new words, and no old sentence.

The sentences the fix found by itself hold in both editions. `docs/product.md:114` speaks of a commit of the branch's own and leaves a merge of the base to its next sentence, as `docs/aicd.md` does. Lines 152, 161 and 173 speak of an edit, of a commit from the Changes tab and of a save. Each of the three can make a commit of a mark alone, since `apps/desktop/src/daemon/hand-save.ts` saves `decisions.md`, and such a commit lapses nothing. Line 173 still agrees with its later sentence on the closing records, which the window never saves: that sentence and the refusal in `hand-save.ts:110` speak of the files no reading counts at all.

```aicd
confirms: round-1#2
```
What holds: the case stands in `apps/desktop/test/left-steps.test.ts:229`. This round broke `apps/desktop/src/daemon/chain/standing.ts:375` again, and both rows of the case failed on the commit the next inspection is owed on. Both pass at the target.

What matched: the sample of the sentences the fix calls unread. This round read what `README.md`, the policy documents, their Korean editions, `pr-check/README.md`, the role bundle and the strings of the window and the daemon say of a lapse, of a new inspection, of a head that moved and of a step marked taken, by searches on those words and on the Korean ones. It found no sentence that a commit of a mark or of the inspector's step makes false. Three were read closely. `docs/architecture.md:514` says a commit that is no closing record would lapse the inspection. `docs/architecture.md:535` speaks of a commit of `routing.md`. `docs/roadmap.md:25` speaks of a commit of one hunk. The searches are a sample.

What matched: the last look #705 brought reads no inspection, so it holds no second rule on one. `apps/desktop/src/daemon/merge-ask.ts#askMerge` compares the branch's head with the head its caller judged, and both callers judged it by `inspectionOf`, which reads `left-steps.ts#lapsesSince`. A mark committed between the judgment and the look moves the head, so nothing merges. The watch asks again at a later read, and that read takes the mark as a closing record. A mark whose commit is under way holds the worktree's turn, which the look reads as busy. A person's press is told that the head moved, and never that the inspection lapsed. The case S13 of `apps/desktop/test/chain-left-steps.test.ts` runs through the new look and passes at the target.

What matched: the merge of the base is git's own. `git merge-tree --write-tree` over its two parents gives the tree of `192783c67`, and nothing it brought contradicts this work's sentences or records.

What matched: the tests protect the fix. The seams it touches are the note with its two quotes and the read of `standing.ts:375`, and each break of the probes below fails a case.

One subject: `apps/desktop/src/daemon/commit-reads.ts` holds the reads of commits and paths that git answers, and its four added lines give a walk's reader its type and await its answer.

The candidates `case-candidates.mjs --new` prints:

- `left-steps.test.ts:179`, `:278` and `:388`, bodies alike: they stand. The first expects both readers to keep the inspection. The second expects both to name the file over a record that existed, and the third the same over a record the commit creates.
- `left-steps.test.ts:179` and `:278`, titles equal: they stand. The title is each row's name, and the two tables hold opposite answers.
- `chain-build-cut.test.ts:109` and `chain-inspection-cut.test.ts:67`, titles alike: they stand. One holds a phase's refused commit, and the other an inspection's with the step beside its verdict.
- `chain-frame-cut.test.ts:97` and `chain-inspection-cut.test.ts:67`, titles alike: they stand, with a frame's commit in place of a phase's.

The note and `docs/product.md:7` leave one state out: a clean merge of the base changes more than the closing records and still keeps the inspection. The old words left it out too, `docs/product.md:27` and `:114` state it, and it is no part of this issue, so it is no finding.

Carried from round 1 and not established again: the probe of histories over the rule itself. The range changes only a sentence of the docstring of `pr-check/lib/left_steps.py`, and the new row of `CHANGES` holds that sentence for both readers.

## Nits

| What differs | Location |
|---|---|

## Not judged

| What | Location | Who answers |
|---|---|---|
| The issue's two promises on the real path | `gaps.md` *Not verified*, row 2 | the orchestrator |
| The suite, the repository-wide lint and the typecheck | `gaps.md` *Not verified*, row 1 | the broad run |

## Probes

Each ran in a clone at the target, from `apps/desktop`.

| Command | Result |
|---|---|
| `node scripts/test-in-electron.mjs test/themes.test.ts test/left-steps.test.ts test/chain-left-steps.test.ts test/merge-ask.test.ts test/watch-merge.test.ts` | 5 files, 109 cases passed, so the rule and the last look of #705 hold together. The run named `left-steps.test.ts` past its layer's budget, 82.9 s of 60.0 s, beside other agents' runs |
| `closingIn(worktree, from(directory))` of `src/daemon/chain/standing.ts:375` read as `(path) => closingRecord(path, from(directory))`, then `node scripts/test-in-electron.mjs test/left-steps.test.ts -t "Test runner"` | Both rows of the new case failed, on the commit the inspection is owed on |
| The quote of `docs/design.ko.md:555` put back to its old words, then `node scripts/test-in-electron.mjs test/themes.test.ts` | "quotes the note the page holds under the inspection's words, in both editions (#1977)" failed and named `docs/design.ko.md`; the other 17 passed |
