# Phase 3: 1798312220-a-stopped-merge-says-why

## What this phase found

### Departures from the frame, and gaps filled

- **A pull request the queue let go is asked for again once its head or its checks change.** The third row of `## Rule changes` read that Owlery asks none again by itself. S11 has the same merge asked again at a new head, and `mergeTurn` asks so of every merge. The row and both editions of `docs/architecture.md` now end with that bound.
- **A pull request that is not open counts as held by GitHub.** The queue's answer carries the pull request's state, and the next read of the pull request then says that it merged or closed.
- **The sentence of a pull request the queue let go names no press of Owlery's.** The press "Merge" of the work item's view reads a merge that GitHub only queued as merged, so the sentence asks the person to put the pull request back or to merge it on GitHub.
- **A check GitHub does not list waits for the person after two reads and a look at the runs.** GitHub lists a check some seconds after a push. So the hold is `check` only where a read at least five minutes earlier found it unlisted at the same head, and no workflow run of that head has still to end. A stored hold stands over the daemon's start. Judged against the row `check` of H1.
- **A pull request head that differs is the person's only where nothing here can still bring the two together.** That is no running chain, no agent at work, no pane's stage and no chain that stands stopped, whose line says its stop first. Where Owlery pushed the branch's head and that head holds GitHub's, no wait for the person is set, which is S5.
- **A second pull request stands until a read lists one again.** Where `gh pr list` failed, the stored hold says what the last list said.
- **A failed read keeps each new value only while nothing it learnt ends it.** `pull-request-watch.ts#holdKept` has an ending for `head`, `several`, `check` and `queue`, each with a case. A read that failed after it had found a hold ended no longer keeps that hold, which phase 2 did for a read that failed late.
- **A hotfix press that sent a head with no records waits for an inspection, and not for records.** This mends the limit phase 2 left. A renamed or moved directory keeps the hold `record`, since what was sent there held a cleared inspection.
- **Git's failure at `inspection.md` fails the read of the merge.** This mends the other limit phase 2 left. The reader of a file at a commit gives nothing both for no file and for a failure, so the merge asks git once more where it gives none.
- **#2074 merged into the base as #2127 during the phase.** A merge that lands while a hold of this work stands ends the hold, and the line says that the pull request merged. A case of the daemon and one of the line hold that.

### The choices left to the build

- **The lines of `daemon-pull-request.ts`.** What takes more than one read stands in `merge-holds.ts`, and the queue in `merge-queue.ts`. The file stands at 978 lines of 1000.
- **How the queue is read.** One `gh api graphql` call for each later read of a merge GitHub took, at the same head and checks, and none otherwise.

### What the next phases need

- `apps/desktop/src/daemon/merge-end.ts#MergeCalls.letGo` says of a release's merge whether the queue let it go. The close's sentence stands in the dialog, and nothing tells it yet.
- `MergeCalls` is in memory alone. A daemon that starts again asks a release's merge once more.
- `apps/desktop/src/daemon/head-runs.ts#runUnended` answers null where GitHub did not say, and a caller decides what that means.

### The statements of R3

Each row marked `rewritten` is, and the first row's two statements stand. The search found no further place.

### The files run

The searches below find the cases that read a changed unit and those that count git's processes. Their files ran but for `apps/desktop/test/screenshots.test.ts`, with `citations`, `file-sizes` and `layers` beside them.

```
git grep -lE "personHold|heldForPerson|mergeOwed|mergeLeft|mergesLeft|changesHold|recordHold|\bheld:|\.held\b|holdShown|inspectionOf|inspectionRead|readRunUnended|runUnended|delegatedMerge|MergeCalls|openAfter|mergeBecame|askInQueue|failedAs|withFailedRead|mergeTurn|PullRequestSubject|watch-merge-cases|release-settle-world|heavy-merge-cases|pr merge|destination: \"merge\"|\"merge\", answeredAt|chain-delegated" -- apps/desktop/test
git grep -lE "traced\(|watchedGit|git-calls|notedGit" -- apps/desktop/test
```

The last run of each file at the phase's code, each command run in `apps/desktop` under the launcher:

```
node scripts/test-in-electron.mjs <119 files: 33 of the layer logic, 18 process, 57 daemon, 2 pty, 9 app>
      Tests  2 failed | 2058 passed | 1 skipped (2061)
node scripts/test-in-electron.mjs test/daemon-bring-up.test.ts test/wait-merge.test.ts test/file-sizes.test.ts test/citations.test.ts
      Tests  61 passed (61)
```

Both failures were what this phase changes, and no source changed after that run. A head made elsewhere now has the first work item's own line wait too, and the case of `wait-merge.test.ts` asks for that. A git that reads nothing in the worktree now fails at the inspection too, beside the clone's remotes, so the case of `daemon-bring-up.test.ts` takes either's words. One wait of `watch-merge-unread.test.ts` ran out under load in two runs, alone among them, at its tenth to thirteenth read of 30 s. The case now bounds each of the thirteen reads by itself.

### The cases shown able to fail

Each unit of values was broken one place at a time, in a clone of the branch. One place of `endedBefore` survived a first run, the count of one listed pull request, and its case now asks for it:

```
agentic mutate apps/desktop/src/daemon/merge-queue.ts --tests "node apps/desktop/scripts/test-in-electron.mjs --bail 1 test/merge-queue.test.ts" <6 --replace pairs>
agentic mutate: 6 mutants, 6 red, 0 SURVIVED, 0 with no verdict (17.4s)
agentic mutate apps/desktop/src/daemon/merge-holds.ts --tests "node apps/desktop/scripts/test-in-electron.mjs --bail 1 test/merge-holds.test.ts" <13 --replace pairs>
agentic mutate: 13 mutants, 13 red, 0 SURVIVED, 0 with no verdict (40.8s)
agentic mutate apps/desktop/src/daemon/pull-request-watch.ts --tests "node apps/desktop/scripts/test-in-electron.mjs --bail 1 test/pull-request-watch.test.ts" <21 --replace pairs>
agentic mutate: 21 mutants, 20 red, 1 SURVIVED, 0 with no verdict (32.8s)
agentic mutate apps/desktop/src/daemon/pull-request-watch.ts --tests "node apps/desktop/scripts/test-in-electron.mjs --bail 1 test/pull-request-watch.test.ts" <the survivor>
red: the cases failed against the mutation (exit 1) (2.1s)
agentic mutate apps/desktop/src/daemon/chain/pull-request.ts --tests "node apps/desktop/scripts/test-in-electron.mjs --bail 1 test/pull-request-owed.test.ts" <13 --replace pairs>
agentic mutate: 13 mutants, 13 red, 0 SURVIVED, 0 with no verdict (17.4s)
agentic mutate apps/desktop/src/shared/merge-left.ts --tests "node apps/desktop/scripts/test-in-electron.mjs --bail 1 test/merge-left.test.ts" <5 --replace pairs>
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (7.9s)
agentic mutate apps/desktop/src/daemon/merge-end.ts --tests "node apps/desktop/scripts/test-in-electron.mjs --bail 1 test/merge-end.test.ts" <2 --replace pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (3.0s)
agentic mutate apps/desktop/src/daemon/head-runs.ts --tests "node apps/desktop/scripts/test-in-electron.mjs --bail 1 test/head-runs.test.ts" <3 --replace pairs>
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (4.3s)
```

What only a daemon over git shows was broken in two groups, each in a clone. The first took the hold of an older head that Owlery pushed past, the count of the open pull requests, the wait for an unlisted check, the read of the queue, the second read of the inspection and the look at what the hotfix press sent. The case of a check that judged nothing passes there, since its value comes from `mergeOwed`, which is broken above. The second took what a stored hold, a chain at rest or a stored merge says, and turned the look at the hotfix press around:

```
node scripts/test-in-electron.mjs test/watch-merge-persons.test.ts
      Tests  8 failed | 1 passed (9)
node scripts/test-in-electron.mjs test/watch-merge-persons.test.ts
      Tests  6 failed | 3 passed (9)
```

The mark of a release's merge that the queue let go was taken out alone:

```
node scripts/test-in-electron.mjs test/release-merge.test.ts test/daemon-release-settle.test.ts -t "let go|GitHub took"
      Tests  1 failed | 2 passed | 48 skipped (51)
```

The cases of the watch's merge that this phase adds or changes also pass with the stand-in's `gh pr view` slowed by 2 s. `watch-merge-unread.test.ts` was not slowed, as in phase 2:

```
node scripts/test-in-electron.mjs test/watch-merge-persons.test.ts test/watch-merge-end.test.ts
      Tests  22 passed (22)
```

### The runs on the real path

The branch's own reads, `github.ts#viewPullRequest` and `merge-queue.ts#readQueue`, bundled as a script and run through the person's `gh`, which wrote nothing. An open pull request of this repository answers that no queue holds it, and a merged one that GitHub has nothing to let go:

```
node test_tmp_queue.cjs https://github.com/MichaelYcJo/owlery/pull/2131
{"number":2131,"state":"open","base":"release/next","queue":{"is":"let-go"}}
node test_tmp_queue.cjs https://github.com/MichaelYcJo/owlery/pull/2124
{"number":2124,"state":"merged","base":"release/next","queue":{"is":"holds"}}
```

No answer of a queue that holds a pull request was read from GitHub, since this repository has no merge queue. The stand-in gives that one.

S5 and `head` ran on a daemon over a real clone and a bare remote, in `watch-merge-persons.test.ts`, with GitHub's CLI a stand-in.

Cases that drive another program:

- `apps/desktop/test/watch-merge-persons.test.ts` "waits for nobody while GitHub still names an older commit": the older head stands on the first read, shown reached by the wait on its hold; each value stands on a whole read, shown reached by the answer to `readLists`, which waits for the reads it asked for; the end stands on the merge, shown reached by the wait on `merged`
- `apps/desktop/test/watch-merge-persons.test.ts` "is the person's, through a list that fails": the second pull request stands on the first read, shown reached by the wait on its hold; the values stand on whole reads, shown reached by the answer to `readLists`; the end stands on the merge, shown reached by the wait on `merged`
- `apps/desktop/test/watch-merge-persons.test.ts` "is the person's at the read that finds it judged nothing": the value stands on the first read, shown reached by the wait on its hold; the end stands on the merge, shown reached by the wait on `merged`
- `apps/desktop/test/watch-merge-persons.test.ts` "is the person's where GitHub does not list it": the second read stands on a rest wait after the first, which measures time on purpose; the values stand on whole reads, shown reached by the answer to `readLists`; the kept hold stands on the second daemon's own read, shown reached by the same
- `apps/desktop/test/watch-merge-persons.test.ts` "stays as it was taken while a queue holds it": the values stand on whole reads, shown reached by the answer to `readLists`; the notice stands on the window gone, shown reached by its connection's end, and on the program's run, shown reached by the wait on it; the queue that takes it back stands on a read, shown reached by the wait on the sentence
- `apps/desktop/test/watch-merge-persons.test.ts` "ends as the person's once they merged the pull request on GitHub" and "asks again by itself after GitHub let it go": the values stand on whole reads, shown reached by the answer to `readLists`; the second merge stands on the merge, shown reached by the wait on `merged`
- `apps/desktop/test/watch-merge-persons.test.ts` "says that git failed where it fails at the inspection": the failing git stands on the first read, shown reached by the wait on its hold; the sentences stand on whole reads, shown reached by the answer to `readLists`; the end stands on the merge, shown reached by the wait on `merged`
- `apps/desktop/test/watch-merge-persons.test.ts` "waits for an inspection, and asks for no records": the commit stands on the daemon closed, shown reached by its close's end; each value stands on a whole read, shown reached by the answer to `readLists`
- `apps/desktop/test/watch-merge-unread.test.ts` the wait for the hour: it stands on the thirteen reads that make it, each shown reached by its call within the bound of one wait, and no longer on one wait for all thirteen
- `apps/desktop/test/release-merge.test.ts` the cases of a merge GitHub took: `gh` and git run to their end in the case's own process, and no wait stands
- `apps/desktop/test/daemon-release-settle.test.ts` and `apps/desktop/test/watch-merge-end.test.ts` the cases of a merge GitHub took: the queue's answer is given before the read, and each wait stands on the read that gives the sentence
- none in `apps/desktop/test/merge-holds.test.ts`, `apps/desktop/test/merge-queue.test.ts`, `apps/desktop/test/merge-end.test.ts`, `apps/desktop/test/merge-left.test.ts`, `apps/desktop/test/line-state.test.ts`, `apps/desktop/test/pull-request-watch.test.ts`, `apps/desktop/test/pull-request-owed.test.ts`, `apps/desktop/test/head-runs.test.ts`: judgments of values
