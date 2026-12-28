# Phase 1: 1798312220-a-stopped-merge-says-why

## What this phase found

### Departures from the frame, and gaps filled

- **One judgment gives `personHold` and #2017's `heldForPerson`.** The frame was written before #2017 merged. `frame/design.md` *Data & interfaces*, under "Where this meets #2017's `heldForPerson`", now says where the two meet and which holds carry the mark alone. In `mergeOwed` each hold names who ends it, and both fields follow from that name. The spawn asked for this.
- **A build that waits for the work item reads its line as it stands without a hold that carries the mark.** Read by the line itself, a build behind a draft would have gone from "Needs you" to "Working" the moment the work item's own line began to wait. The choice is a row of `frame/plan.md` *Alternatives considered*. `apps/desktop/src/shared/line-state.ts#withLineStates` holds it in one expression, so the other reading is one line away.
- **`local` also covers a base the clone holds no branch of.** #2017 marked that hold as the person's, and nothing fetches such a base. H1 names a local base and a clone whose remotes name none. The table now names all three.
- **A clone that names no remote no longer ends the read as an error.** `github.ts#pushTarget` threw one error for that and for a git that failed. The first is now `NoRemoteNamed` and a hold `local`. The second still ends the read, is logged and says nothing on the pull request, which is S9 of phase 2.
- **S20's request of a bot is told once for the review's own id.** The daemon keeps whose request holds the merge in `changesHold`. The newest review of a bot among those authors names the request, so a second request by the same bot is told again, and a read that finds the first one again is not.
- **`step` is told apart by the first step left.** H1 says that a push does not tell it again. A step left after the person took the first is another reason, and it is told.
- **The daemon kept no decision, step or refused line in the lists it judges a notification from.** With no window, a hold `read` or `record` that went and came back was therefore told twice, before this work too. `notices.ts#keptLists` now keeps what `merge-left.ts#tellsApart` names. S3 needs it for `step`.

### What the next phases need

- `apps/desktop/src/shared/merge-left.ts#HOLDS` is the one list of the values. A value added to `PersonHold` asks there for its words, for whether a push tells it again, and for what else tells two of it apart. The store reads a value through `isPersonHold`, and the line needs no change. Phase 3 adds `branch`, `head`, `several`, `check` and `queue` there, #2097 a value for the route.
- `mergeOwed`'s `held(why, ends)` takes the value in place of `"person"`, and gives the mark with it. The holds that phase 3 names pass `"person"` today.
- Where `repositoryFacts` or a rule's read fails, the hold of that read takes the place of a standing one, and the line leaves "Needs you" until the next read that comes through. S9 of phase 2 asks that such a read leaves the standing hold. The notification is not repeated.
- The clause of the first row of `## Rule changes` on an hour of failed reads is not written yet. It waits for `unread` of phase 2.
- `apps/desktop/src/daemon/daemon-pull-request.ts` and `apps/desktop/test/chain-pull-request.test.ts` stand close under the limit of lines of `scripts/file-sizes.mjs`.

### The statements of R1

Each row marked `rewritten` is. A search for #2017's mark also found the comment of `apps/desktop/src/daemon/daemon-bring-up.ts` on the holds it marks as the person's. No row of the table names it, and it is rewritten.

### The files run

`node apps/desktop/scripts/tests-reading.mjs <the changed paths>` prints nearly the whole suite, since the changed files stand under the daemon's start. The files run in its place are those that this search finds, but for `apps/desktop/test/screenshots.test.ts`, with the cases of the daemon's reads, of the notices and of a release's close beside them:

```
git grep -lE "personHold|heldForPerson|mergeOwed|mergeLeft|mergesLeft|changesHold|recordHold|pushTarget|bringUp|keptLists|withLineStates|pr merge" -- apps/desktop/test
```

### The cases shown able to fail

The cases of values were seen red against the code before the phase:

```
agentic red --from d5d3f88d2 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs --project logic <9 files>'" apps/desktop/src
      Tests  23 failed | 200 passed (223)
```

Each unit was broken alone, in a clone of the branch.

The table of the values, the two ways that tell two of one value apart, the bot's request and what is kept of the lists, in `src/shared/merge-left.ts`:

```
agentic mutate src/shared/merge-left.ts --tests "node scripts/test-in-electron.mjs --project logic test/merge-left.test.ts test/notices.test.ts test/view-line-state.test.ts --bail 1" <16 --replace pairs>
agentic mutate: 16 mutants, 16 red, 0 SURVIVED, 0 with no verdict (25.3s)
```

The build that waits, in `src/shared/line-state.ts`. One mutant survived a first run, and a case for a hold `read` with no mark was added:

```
agentic mutate src/shared/line-state.ts --tests "node scripts/test-in-electron.mjs --project logic test/line-state.test.ts --bail 1" <2 --replace pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.9s)
```

The value of each hold, the inspection it asks for and the mark beside it, in `src/daemon/chain/pull-request.ts` and `src/daemon/chain/says.ts`:

```
agentic mutate src/daemon/chain/pull-request.ts --tests "node scripts/test-in-electron.mjs --project logic test/pull-request-owed.test.ts --bail 1" <9 --replace pairs>
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (15.0s)
agentic mutate src/daemon/chain/says.ts --tests "node scripts/test-in-electron.mjs --project logic test/pull-request-owed.test.ts test/heavy-reads.test.ts test/chain-store.test.ts --bail 1" <2 --replace pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.2s)
```

The lists kept, the values the store takes and the local base, in `src/shared/notices.ts`, `src/daemon/github.ts` and `src/daemon/base-bring-up.ts`:

```
agentic mutate src/shared/notices.ts --tests "node scripts/test-in-electron.mjs --project logic test/notices.test.ts --bail 1" <1 --replace pair>
red: the cases failed against the mutation (exit 1) (3.0s)
agentic mutate src/daemon/github.ts --tests "node scripts/test-in-electron.mjs --project logic test/repositories.test.ts --bail 1" <2 --replace pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.4s)
agentic mutate src/daemon/base-bring-up.ts --tests "node scripts/test-in-electron.mjs --project logic test/base-bring-up.test.ts --bail 1" <1 --replace pair>
red: the cases failed against the mutation (exit 1) (3.1s)
```

The units only a daemon or git shows were broken together, in one run of a clone, since each run waited many minutes for the machine's slots. Each of the four breaks fails cases of its own: the value `folder` left out, a clone with no remote answered as no chosen base, a base the clone holds no branch of without its value, and a git that failed taken for a clone with no remote. The same files pass without the breaks.

```
node scripts/test-in-electron.mjs test/watch-merge.test.ts test/chain-pull-request.test.ts test/daemon-bring-up.test.ts test/pull-request.test.ts -t 'folder is gone|cannot name the base|frees the turn at the read|for a merge held on the base|where the branch goes'
      Tests  7 failed | 24 passed | 92 skipped (123)
```

No case holds that a merge the person never chose gets no `folder` value once its worktree is gone. The case of S1 fails where the value is left out altogether.

The cases of these four files that hold what this phase changed were also run with the stand-in's `gh pr view` slowed by 2 s:

```
node scripts/test-in-electron.mjs test/watch-merge.test.ts test/daemon-notices-merge.test.ts test/heavy-reads-merge.test.ts test/wait-merge.test.ts -t '2016|folder is gone|a step they have not taken|#2017'
      Tests  10 passed | 34 skipped (44)
```

### The run on the real path

A script built from the branch's own code read this repository's open pull request #2112 with `github.ts#viewPullRequest` and `github.ts#repositoryFacts`, named the chosen base with `github.ts#pushTarget`, and gave them to `chain/pull-request.ts#mergeOwed` as a merge the person chose. No open pull request of this repository goes into its default branch today, so the run took the reverse of the *Verified by* cell: the pull request goes into `release/next`, and the chosen base is `main`. Both reach the comparison of the two bases, which stands before the one that reads the default branch. The judgment took the inspection as cleared in the first line and as absent in the second. The run asked nothing of GitHub but reads.

```
node test_tmp_into.cjs https://github.com/MichaelYcJo/owlery/pull/2112
{"number":2112,"state":"open","base":"release/next","chosen":"main","default":"main","cleared":true,"answer":{"owed":false,"why":"The pull request merges into release/next, and the person chose the merge into main in Owlery's window, so Owlery does not merge it.","personHold":"into","heldForPerson":true}}
{"number":2112,"state":"open","base":"release/next","chosen":"main","default":"main","cleared":false,"answer":{"owed":false,"why":"The pull request merges into release/next, and the person chose the merge into main in Owlery's window, so Owlery does not merge it.","heldForPerson":true}}
```

Cases that drive another program:

- `apps/desktop/test/watch-merge.test.ts` "waits for the person at a draft and at another base": the lines of both work items stand on the daemon's read of both pull requests, shown reached by the wait on each line's `merge`, at line 162; the read of the merged pull request stands on the merge of each, shown reached by the wait on `merged`, at line 170
- `apps/desktop/test/watch-merge.test.ts` "says that the worktree's folder is gone": the removal of the folder stands on a read that held the merge, shown reached by the wait on that hold's sentence, at line 144; the marks and the line stand on the read after it, shown reached by the wait on the folder's sentence, at line 149
- `apps/desktop/test/daemon-notices-merge.test.ts` "is handed to the program once while no window is connected at a draft": the draft taken back stands on the first notification, shown reached by the wait on the program's run, at line 124; the draft set again, and the other base, stand on the stored hold gone and back, shown reached by the waits on the store, at lines 128 and 130; what the program was handed stands on its second run, shown reached by the wait at line 132; the count after the restart stands on a read of the daemon started anew, shown reached by the answer to `readLists`, at line 138, and then measures time on purpose
- `apps/desktop/test/heavy-reads-merge.test.ts` "waits for the person on a step left for them until they mark it taken": the first read of the line stands on the daemon's read of GitHub, shown reached by the answer to `readLists`, at line 174; the end of the wait stands on the lists after the mark, shown reached by the wait at line 179
- `apps/desktop/test/wait-merge.test.ts` "waits for the person while a step they have not taken holds the merge the build waits for": both lines stand on the daemon's first reads, shown reached by the wait at line 60
- `apps/desktop/test/chain-pull-request.test.ts` "makes no merge where git cannot name the base the person chose": the hold stands on the watch's reads of the pull request, shown reached by the wait on the third read, at line 687, which starts once the second ended
- `apps/desktop/test/daemon-bring-up.test.ts` "frees the turn at the read": the loss of the remote or of the folder's git stands on the second's hold and on the first's chain at rest, shown reached by the waits at lines 738 and 739; the merge into the second stands on the turn freed, shown reached by the wait at line 744; the first's hold stands on the store of that read, shown reached by the wait at line 748
- `apps/desktop/test/heavy-merge-head.test.ts` "says of a draft whose worktree lost the folder" and "says of a draft with the decision unread": the hold stands on the daemon's read, shown reached by the answer to `readLists` above it in the case
- `apps/desktop/test/merge-ask.test.ts` "asks no merge of the watch, and says why, where the person took the base": the hold stands on the read released by the case, shown reached by the wait on the hold's sentence before it
- `apps/desktop/test/heavy-merge-cases.ts` the walk of `walked`: the value of each hold stands on the read whose sentence the walk met, shown reached by the wait on another sentence and the two answers to `readLists` at the end of each turn of the walk
- none in `apps/desktop/test/base-bring-up.test.ts`, `apps/desktop/test/chain-store.test.ts`, `apps/desktop/test/heavy-reads.test.ts`, `apps/desktop/test/line-state.test.ts`, `apps/desktop/test/merge-left.test.ts`, `apps/desktop/test/notices.test.ts`, `apps/desktop/test/pull-request-owed.test.ts`, `apps/desktop/test/repositories.test.ts`, `apps/desktop/test/view-line-state.test.ts`: judgments of values; `apps/desktop/test/daemon-merge-leaves.test.ts`, `apps/desktop/test/pull-request.test.ts`: git run to its end in the case's own process
