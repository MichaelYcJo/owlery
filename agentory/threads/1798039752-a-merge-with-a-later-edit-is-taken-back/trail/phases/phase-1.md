# Phase 1: 1798039752-a-merge-with-a-later-edit-is-taken-back

## What this phase found

The frame held. Every `chosen` row and H1 are built as stated, and H2 in the sentence of a stop. The points below are judged against `frame/design.md`, whose *Scope* item 2 asks that no written text goes without a copy.

One fact of the tree the frame does not hold, for the proofer. Git's record of its merge, `AUTO_MERGE`, is overwritten by another act of git that merges. After `git stash apply` during the merge pass it holds the tree that act made, with the staged resolution in it, so the resolution would read as git's own and go without a copy. `apps/desktop/src/daemon/merge-take-back.ts#mergedByGit` therefore trusts the record only where it is not newer than `MERGE_HEAD`, which `git merge` writes after it. Otherwise the row of *Alternatives considered* for a merge with no record holds, and each standing file is copied.

Three readings of the frame's *Written text*, for the proofer:

- A file is compared by its bytes, with what the repository's filters give for git's object, and not by git's own comparison. A clean filter can drop a line from what git compares, and that line would go without a copy.
- A file that holds what the head holds is no written text, also where git's merge put something else there, since the take-back writes the same bytes again. A staged text that is the head's is none either.
- A file that stands under two names, as on a disk that reads two cases of a name as one, is copied once.

Two gaps of the frame, filled, which the proofer reads:

- A path whose name is no UTF-8 stops the take-back before anything is changed, since no copy could be read by the name.
- A socket, a pipe or a device at a path of the merge is no text and is not copied. Git cannot stage one, so such a take-back can fail with git's words.

Choices taken from the rows `left to the build` of `frame/plan.md` *Alternatives considered*:

- How a copy appears whole: it is made in a folder beside its number whose name opens `part-`, and renamed once whole. A copy that goes again is renamed to such a name first. The next copy of the work item removes what is left of one.
- The words of a sentence outside H2 and H3. A copy that cannot be made reads `could not take it back: no copy of what was written in it could be kept, so nothing was changed: <why>`. A merge in conflict that nobody was handed reads `stopped in conflict at <paths>, and Owlery took it back and keeps ...` where a copy stands. Where the pass's prompt could not be written, `; the merge was still under way, and Owlery took it back ...` follows the stop.
- A path with a quote, a backslash or a control character, such as a newline, stands in the sentence as a quoted string, so the sentence stays on one line.
- Comments that said git can refuse the take-back over an edited file, rewritten in place: the docstrings of `apps/desktop/src/daemon/merge-pass-stages.ts#afterMergePass`, `apps/desktop/src/daemon/daemon-merge-pass.ts#runMergePass`, `apps/desktop/src/daemon/take-base.ts#mergeBase`, `apps/desktop/src/daemon/take-base.ts#takeBackHanded`, `apps/desktop/src/daemon/daemon-chain-run.ts#ChainRunSubject.runChain` and `apps/desktop/src/daemon/daemon-chain-start.ts#ChainStartSubject.beginChain`. The sentence H3 changes stands as it was, for phase 2.

The refresh of the index before `git merge --abort` is gone, a removal the frame did not name. Staging what stands answers a file written again with its own content too, and the cases of that state hold it.

What phase 2 builds on:

- `apps/desktop/src/daemon/taken-back-copies.ts#copySays` gives the clause of H2, and nothing where no copy stands. `apps/desktop/src/daemon/merge-take-back.ts#takenBackSays` gives the whole half-sentence after `Owlery`.
- `apps/desktop/src/daemon/take-base.ts#takeBackHanded` gives how the take-back ended with its copy, or null where no such merge stood. `apps/desktop/src/daemon/daemon-chain-start.ts` does not read it yet, so until phase 2 a copy a start makes is named nowhere.
- The case `under way` of `apps/desktop/src/daemon/merge-pass-stages.ts#MergeJudgment` holds its sentence and no copy. The stage's clause of A7 needs the copy there.
- `apps/desktop/src/daemon/taken-back-copies.ts#takenBackFolder` gives the folder A11 removes.

The files that `node apps/desktop/scripts/tests-reading.mjs` prints for the phase's paths are 243, near the whole suite, since most cases start the daemon. This departs from the phase's *Verified by* cell: the phase ran each printed file of the layers `logic` and `process`, and of the layer `daemon` the files on the merge pass, the bring-up, the prerequisites, the usage hold and the chain's start, resume and restart, in groups of four. The machine's slots were held by other work items' whole suites, and the broad run reads the other files. `gaps.md` holds them.

The cases of A1, A7 and A9 seen red against the code before the change, with the start after a rest:

```
agentic red --timeout 1800 --from 227bf2bb1 --tests "pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs test/daemon-merge-pass-left.test.ts test/take-base.test.ts" apps/desktop/src/daemon
agentic red: red (exit 1 with the paths as 227bf2bb1 holds them, exit 0 at HEAD 43c033ca3; 0 of 1 paths did not stand at 227bf2bb1, and 2 files of HEAD's were taken out; 110.9s): a file HEAD holds under the paths did not stand at 227bf2bb1, so a case that loads one fails at its import whatever the change did; read the failing line above
```

Each case of A2 also asks `git merge --abort` alone first and sees it refuse with the merge under way.

The mutation claims follow. In each command `<run>` is `pnpm --filter @owlery/desktop exec node scripts/test-in-electron.mjs`, `<daemon>` is `apps/desktop/src/daemon`, and `<breaks>` is the `--replace` pairs the sentence above the block names.

`merge-take-back.ts`, against 28 breaks of its reads, comparisons, guards and git options. Of the 11 that survived, three broke code that did nothing and is gone: the option that shows a path added with intent to add, the status of a path in conflict, and the refresh of the index. One, the comparison by git's object before the filters are asked, only saves a git process for each file, and stays. The other seven, and the one with no verdict, were each run again with a case added or changed for it.

```
agentic mutate <daemon>/merge-take-back.ts --tests "<run> test/merge-take-back.test.ts --bail 1" <breaks>
agentic mutate: 28 mutants, 16 red, 11 SURVIVED, 1 with no verdict (958.1s)
```

The second run over those eight, after the cases were added:

```
agentic mutate <daemon>/merge-take-back.ts --tests "<run> test/merge-take-back.test.ts --bail 1" <breaks>
agentic mutate: 8 mutants, 5 red, 1 SURVIVED, 2 with no verdict (747.9s)
```

The third run over the last three: a link told from a file, a submodule's folder left alone, and a staged text that is the head's. The case `a file staged as the head holds it but for its mode, and then edited` holds the last.

```
agentic mutate <daemon>/merge-take-back.ts --timeout 1800 --tests "<run> test/merge-take-back.test.ts --bail 1" <breaks>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (79.7s)
```

`taken-back-copies.ts`, against 11 breaks. The one that survived lets a file be written over another in the copy. The case `makes no copy rather than write one text over another at one path` holds it, and the same break of a staged text, in the second block.

```
agentic mutate <daemon>/taken-back-copies.ts --tests "<run> test/merge-take-back.test.ts --bail 1" <breaks>
agentic mutate: 11 mutants, 10 red, 1 SURVIVED, 0 with no verdict (74.2s)
```

```
agentic mutate <daemon>/taken-back-copies.ts --timeout 1800 --tests "<run> test/merge-take-back.test.ts --bail 1" <breaks>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (22.6s)
```

The sentences of `take-base.ts#mergeBase` and the folder it hands on, and the failure of `take-base.ts#takeBackHanded`:

```
agentic mutate <daemon>/take-base.ts --tests "<run> test/take-base.test.ts --bail 1" <breaks>
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (33.0s)
```

`daemon-merge-pass.ts#runMergePass` where the prompt could not be written, and the stop on a rewritten branch:

```
agentic mutate <daemon>/daemon-merge-pass.ts --tests "<run> test/merge-pass-stages.test.ts --bail 1" <breaks>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (18.8s)
```

The seams, under `daemon-merge-pass-left.test.ts`: the two calls of `afterMergePass` in `daemon-merge-pass.ts#runMergePass` given no folder, and the stop in place of the rest put back:

```
agentic mutate <daemon>/daemon-merge-pass.ts --tests "<run> test/daemon-merge-pass-left.test.ts --bail 1" <breaks>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (74.6s)
```

The folder that `daemon-chain-run.ts` hands on, and the one that `daemon-chain-start.ts` does, each taken out alone:

```
agentic mutate <daemon>/daemon-chain-run.ts --tests "<run> test/daemon-merge-pass-left.test.ts --bail 1" <breaks>
red: the cases failed against the mutation (exit 1) (192.2s)
```

```
agentic mutate <daemon>/daemon-chain-start.ts --timeout 1800 --tests "<run> test/daemon-merge-pass-left.test.ts --bail 1" <breaks>
red: the cases failed against the mutation (exit 1) (71.7s)
```
