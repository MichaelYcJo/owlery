# Phase 2: 1798312220-a-stopped-merge-says-why

## What this phase found

### Departures from the frame, and gaps filled

- **A key `Test runner` that does not read holds no merge.** S21 and the *Verified by* cell name such a key as a read that fails for an hour. The tree reads a value it cannot take as the local run, so that merge goes. What holds a merge is a base whose `config.json` git fails to read. The case of S21 therefore commits a key that does not read to the base and has git fail at that file for the hour. It then shows that the merge goes once git reads the file, whatever the key holds there.
- **A failed read keeps the hold of the person's that the last read to come through left.** The sentence of the failure stands after the hold's own words. The hold goes where the failed read had already learnt that it is over: the pull request is no draft any more, its base or its head changed, or the folder or the branch stands again. `pull-request-watch.ts#holdKept` lists this for each value, judged against S9 and the row `unread` of H1.
- **"Cleared" of the row `unread` is what the daemon last read of the branch.** The daemon reads the branch again where the branch moved since, as it does while no window is connected. Where git gives no inspection either, the head Owlery last sent with the body stands for it, as H1 says for a daemon that read nothing since its start.
- **An hour with no cleared inspection says the same sentence and does not put the line under "Needs you".** H1 asks for a cleared inspection, and H2 asks for a sentence wherever no merge is made.
- **A hold that needs no reading of the branch still says itself first.** Where the head holds no one directory of the work item, a draft, another base and a head that differs keep the order they had, and the value `record` comes after them. It is given only on a pull request Owlery has sent a cleared inspection with, as H1 has it.
- **A routing at the head that gives the merge to the person is `record` once the inspection there is cleared.** Before that the sentence stands with #2017's mark alone. While a change of the route waits for its commit, the wait's sentence stands in its place, since that commit is what puts the file right.
- **Between the chain's pull request stage and the next read, the lists say that the next read judges the merge.** The store holds no sentence there, and H2 asks for one. The sentence stands also where a person's press found another head and stored no hold.
- **A start of the bring-up that was refused says both parts, each once.** The pull request says that its head lacks commits of the base, and then why the chain's start was refused. It said the second alone before, with #2054's refusal over a loose record and beside an agent at work among them, so it did not say what the merge itself waits for.
- **Several pull requests whose reads fail for one cause each count and each say their own hold.** The reads of one turn of the watch arrive in one list, so the daemon's own grouping of notifications joins more than three. The frame gives each work item its own notification, and nothing more was built.
- **The count outlives nothing, and the hold does.** A daemon that starts inside the hour counts from the start. One that finds the hold stored keeps it with its time from its first failed read on, and tells nobody again.

### The choices left to the build

- **The lines of `daemon-pull-request.ts`.** The pull request stage moved to a file of its own, in the first commit of this phase, which changes nothing else. The watch's cases of a merge moved out of `chain-pull-request.test.ts` in the same commit. The file stands at 937 lines, so phase 3 has 60 to add.
- **The text of each sentence.** H2 asks that a sentence says what ends the hold. The sentences of `mergeOwed` and of `head-runs.ts` that named only what holds the merge now also say what ends it.

### What the next phases need

- `apps/desktop/src/daemon/read-failures.ts#ReadFailures` counts for any id and knows nothing of a work item. A release's close takes an instance of its own.
- `pull-request-watch.ts#holdKept` keeps a value it does not name through a failed read. Phase 3 adds `head`, `several`, `check` and `queue`, and each asks there for what a failed read can already show of its end, such as another head.
- A read that judged nothing and failed at nothing goes through `askedNone`. One that failed goes through `failedAs`, and any other through `judgedAs`. Phase 3's read of the queue that fails is `neither`, by H7.
- `merge-left.ts#HOLDS` tells an hour from another by `unreadSince`.

### The statements of R2

Each row marked `rewritten` is. The second row of `## Rule changes` stands in both editions of `docs/architecture.md`, and the clause of the first row on an hour of failed reads in both editions of `docs/product.md`. The searches found no further place.

### The files run

The search below finds the cases that read a changed unit. Its files ran, and beside them the daemon's cases whose work item holds a delegated merge, `citations`, `file-sizes` and `layers`. `apps/desktop/test/screenshots.test.ts` was not run.

```
git grep -lE "personHold|heldForPerson|mergeOwed|mergeLeft|mergesLeft|changesHold|recordHold|pushTarget|bringUp|keptLists|withLineStates|pr merge|\bheld:|\.held\b|holdShown|baseAgain|baseTestRunner|askMerge|isPullRequest|pullRequestOf" -- apps/desktop/test
git grep -lE 'destination: "merge"|watch-merge-cases|heavy-merge-cases|chain-delegated|"merge", answeredAt' -- apps/desktop/test
```

The last run of each file at the phase's code, each command run in `apps/desktop` under the launcher:

```
node scripts/test-in-electron.mjs <30 files of the layer logic>
      Tests  597 passed (597)
node scripts/test-in-electron.mjs <37 files of the layers process and daemon>
      Tests  14 failed | 547 passed (561)
node scripts/test-in-electron.mjs <the 8 files that failed, and 5 beside them>
      Tests  1 failed | 177 passed (178)
node scripts/test-in-electron.mjs test/daemon-bring-up.test.ts <16 further files with a delegated merge>
      Tests  374 passed (374)
node scripts/test-in-electron.mjs <6 files of the layer app, layers, and 5 files of the watch's merge>
      Tests  100 passed (100)
```

The fourteen failures and the one after them each pinned that a waiting merge said nothing, or the start's sentence without the tip's. Their cases now read the sentence that H2 asks for, and no source changed after that run.

### The cases shown able to fail

The cases of values that follow code from before the phase were seen red against that code:

```
agentic red --from ea78da478 --tests "sh -c 'cd apps/desktop && node scripts/test-in-electron.mjs <7 files>'" apps/desktop/src
      Tests  31 failed | 104 passed (135)
```

The units of values were broken one at a time, in a clone of the branch. The count of the hour, what a merge waits for and what a failed read leaves, one file each. The mark of a failed read in `mergeTurn` survived a first run, and a case was added:

```
agentic mutate apps/desktop/src/daemon/read-failures.ts --tests "node apps/desktop/scripts/test-in-electron.mjs --bail 1 test/read-failures.test.ts" <5 --replace pairs>
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (11.6s)
agentic mutate apps/desktop/src/daemon/merge-waits.ts --tests "node apps/desktop/scripts/test-in-electron.mjs --bail 1 test/merge-waits.test.ts" <10 --replace pairs>
agentic mutate: 10 mutants, 10 red, 0 SURVIVED, 0 with no verdict (30.9s)
agentic mutate apps/desktop/src/daemon/pull-request-watch.ts --tests "node apps/desktop/scripts/test-in-electron.mjs --bail 1 test/pull-request-watch.test.ts" <12 --replace pairs>
agentic mutate: 12 mutants, 12 red, 0 SURVIVED, 0 with no verdict (24.7s)
agentic mutate apps/desktop/src/daemon/pull-request-watch.ts --tests "node apps/desktop/scripts/test-in-electron.mjs --bail 1 test/pull-request-watch.test.ts" <2 --replace pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.6s)
```

The seams that the change touches, in `chain/pull-request.ts`, `merge-left.ts`, `base-bring-up.ts`, `base-again.ts`, `heavy-reads.ts` and `github.ts`:

```
agentic mutate apps/desktop/src/daemon/chain/pull-request.ts --tests "node apps/desktop/scripts/test-in-electron.mjs --bail 1 test/pull-request-owed.test.ts" <2 --replace pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (5.9s)
agentic mutate apps/desktop/src/daemon/chain/pull-request.ts --tests "node apps/desktop/scripts/test-in-electron.mjs --bail 1 test/pull-request-owed.test.ts" <7 --replace pairs>
agentic mutate: 7 mutants, 7 red, 0 SURVIVED, 0 with no verdict (11.6s)
agentic mutate apps/desktop/src/shared/merge-left.ts --tests "node apps/desktop/scripts/test-in-electron.mjs --bail 1 test/merge-left.test.ts" <4 --replace pairs>
agentic mutate: 4 mutants, 4 red, 0 SURVIVED, 0 with no verdict (12.2s)
agentic mutate apps/desktop/src/daemon/base-bring-up.ts --tests "node apps/desktop/scripts/test-in-electron.mjs --bail 1 test/base-bring-up.test.ts" <2 --replace pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (4.7s)
agentic mutate apps/desktop/src/daemon/base-again.ts --tests "node apps/desktop/scripts/test-in-electron.mjs --bail 1 test/base-again.test.ts" <1 --replace pair>
red: the cases failed against the mutation (exit 1) (3.5s)
agentic mutate apps/desktop/src/daemon/heavy-reads.ts --tests "node apps/desktop/scripts/test-in-electron.mjs --bail 1 test/heavy-reads.test.ts" <1 --replace pair>
red: the cases failed against the mutation (exit 1) (4.1s)
agentic mutate apps/desktop/src/daemon/github.ts --tests "node apps/desktop/scripts/test-in-electron.mjs --bail 1 test/repositories.test.ts" <2 --replace pairs>
agentic mutate: 2 mutants, 2 red, 0 SURVIVED, 0 with no verdict (12.2s)
```

What only a daemon over git shows was broken in two groups, each break in a case of its own, since each run waited for the machine's slots. The first group left out the lists' sentence of a wait, the sentence of a branch that is gone, the value of a head with no one directory and the failure of git, and took every inspection for cleared. The second left out the wait in the last look before the merge, the sentence of a routing that names the person, the one of a busy worktree, the hold another daemon finds and the hold a failed read keeps:

```
node scripts/test-in-electron.mjs test/watch-merge-waits.test.ts test/watch-merge-unread.test.ts
      Tests  8 failed | 4 passed (12)
node scripts/test-in-electron.mjs test/watch-merge-waits.test.ts test/watch-merge-unread.test.ts
      Tests  6 failed | 6 passed (12)
```

A read that came through and did not end the count passed the first group, so the case of the hour now asks when the next hour began, and fails without it:

```
node scripts/test-in-electron.mjs test/watch-merge-unread.test.ts -t "tells of each"
      Tests  1 failed | 2 skipped (3)
```

The changed cases of the watch's merge also ran with the stand-in's `gh pr view` slowed by 2 s. One case of `merge-ask.test.ts` read the merge at an answer that waits five seconds at most for the reads. It now waits for the merge, and passes slowed. `watch-merge-unread.test.ts` was not slowed, since thirteen reads of 2 s take nearly the whole of a case's wait:

```
node scripts/test-in-electron.mjs <7 files> -t "<the changed cases>"
      Tests  1 failed | 31 passed | 68 skipped (100)
node scripts/test-in-electron.mjs test/merge-ask.test.ts -t "M4"
      Tests  1 passed | 13 skipped (14)
```

### The runs on the real path

`watch-merge-waits.test.ts` and `watch-merge-unread.test.ts` are those runs: a daemon over a real clone and worktree, with the branch renamed and the directory moved by git itself, the chain and the route's commit the daemon's own, and the wait between two reads shortened by the daemon's option. GitHub's CLI is a stand-in in each, and so is the git that fails:

```
node scripts/test-in-electron.mjs test/watch-merge-waits.test.ts test/watch-merge-unread.test.ts
      Tests  12 passed (12)
```

Cases that drive another program:

- `apps/desktop/test/watch-merge-waits.test.ts` "is said from the lists that carry the chain as running": the commit that lapses the inspection stands on the draft's hold, shown reached by the wait on its value; the stored hold stands on the chain that runs, shown reached by the wait on the chain's sentence, and the inspector's session waits for the case; the reading of every list stands on the chain's end, shown reached by the wait on its state
- `apps/desktop/test/watch-merge-waits.test.ts` "is said while a hook refuses the commit of a change": the change stands on the first read, shown reached by the wait on its hold; the stored sentence stands on a read that met the change with no commit under way, shown reached by the reads repeated until one says no busy worktree; the last commit's subject stands on the commit, shown reached by the wait on another sentence than the route's
- `apps/desktop/test/watch-merge-waits.test.ts` "names the branch that was renamed with git": the rename stands on the first read, shown reached by the wait on its hold; the rename back stands on the branch's hold, shown reached by the wait on its sentence; the end stands on the merge, shown reached by the wait on `merged`
- `apps/desktop/test/watch-merge-waits.test.ts` "says that the head holds no one directory of the work item where it holds": the commit stands on the first read, shown reached by the wait on its hold; the value stands on the read of that commit, shown reached by the wait on the sentence
- `apps/desktop/test/watch-merge-waits.test.ts` "says that the routing at the head gives the merge to the person": each commit stands on the read before it, shown reached by the wait on that read's hold; the value `record` stands on the read of the second commit, shown reached by the wait on it
- `apps/desktop/test/watch-merge-waits.test.ts` "says that git failed, with its words": the failing git stands on the first read, shown reached by the wait on its hold; the marks stand on the failed read, shown reached by the wait on its sentence; the end stands on the merge, shown reached by the wait on `merged`
- `apps/desktop/test/watch-merge-waits.test.ts` "says that something was under way in the worktree": the change of the route stands on the read held at GitHub's comparison, shown reached by the wait on that call; the comparison's answer stands on the commit under way, shown reached by the wait on the file its hook writes; the sentence stands on that read's end, shown reached by the wait on the store
- `apps/desktop/test/watch-merge-waits.test.ts` "keeps a hold of the person's that the last read to come through left": each change of the stand-in stands on the read before it, shown reached by the wait on that read's sentence or, for the second failed read, by the answer to `readLists`; the end stands on the merge, shown reached by the wait on `merged`
- `apps/desktop/test/watch-merge-unread.test.ts` "tells of each work item whose reads failed for the hour once": the failing reads stand on the first read of each, shown reached by the wait on both holds, and on the window gone, shown reached by its connection's end; the notices stand on the program's runs, shown reached by the wait on two; the kept hold stands on sixteen further reads of the second daemon, shown reached by the count of the calls; the absence of another notice then measures time on purpose; the hold gone and the next hour stand on the store, shown reached by the waits on each
- `apps/desktop/test/watch-merge-unread.test.ts` "makes the hour of a git that fails at the base's Test runner": the base's commit and the failing git stand on the first read, shown reached by the wait on its stored hold; the sentence stands on the hour, shown reached by the wait on the value; the end stands on the merge, shown reached by the wait on `merged`
- `apps/desktop/test/watch-merge-unread.test.ts` "leaves a draft's hold in its place through an hour of failed reads": the failing reads stand on both holds, shown reached by the waits on each; both stored holds stand on the second's hour and thirteen further reads of the first, shown reached by the wait on the sentence and the count of the calls
- `apps/desktop/test/watch-merge-cases.ts` `failingGit` starts no wait, and its end is the case's to call; `repo-fails` fails the call at once
- `apps/desktop/test/watch-merge.test.ts` the cases of a base that changed, of a base not read, of rules not read and of a release's hold: only the sentence waited for or read changed, and each wait stands on the read that gives it
- `apps/desktop/test/heavy-merge-head.test.ts` "calls the person to the record of a head that holds": the hold stands on the daemon's read, shown reached by the answer to `readLists`
- `apps/desktop/test/daemon-bring-up.test.ts` the three cases that read the first hold: it stands on the first read that judged the merge, shown reached by the wait on a sentence other than the one of a merge not judged yet; "frees the turn at the read that finds the holder's branch deleted": the sentence stands on the read that freed the turn, shown reached by the wait on the other's merge of the base
- `apps/desktop/test/daemon-stage-turn.test.ts` "is said lost no more once a read gives it back": the stored hold stands on the read before the chain's start, shown reached by the wait on the chain's sentence
- `apps/desktop/test/heavy-reads-merge.test.ts` "is asked at once where a window reports the read" and `apps/desktop/test/merge-ask.test.ts` "merges nothing where a hook holds a commit": only the sentence read changed, after the waits that stood
- `apps/desktop/test/watch-merge-end.test.ts` "drops the hold at a person's press": only the sentence read changed, after the wait on the other head
- `apps/desktop/test/cut-files-merge.test.ts` `watched`: the sentences read leave out the one of a merge not judged yet, and the waits stand as they did
- none in `apps/desktop/test/read-failures.test.ts`, `apps/desktop/test/merge-waits.test.ts`, `apps/desktop/test/base-again.test.ts`, `apps/desktop/test/base-bring-up.test.ts`, `apps/desktop/test/head-runs.test.ts`, `apps/desktop/test/heavy-reads.test.ts`, `apps/desktop/test/merge-left.test.ts`, `apps/desktop/test/pull-request-owed.test.ts`, `apps/desktop/test/pull-request-watch.test.ts`, `apps/desktop/test/repositories.test.ts`: judgments of values; `apps/desktop/test/base-turn-reads.test.ts`, `apps/desktop/test/daemon-merge-leaves.test.ts`, `apps/desktop/test/test-runner.test.ts`: git run to its end in the case's own process; `apps/desktop/test/heavy-merge-cases.ts`, `apps/desktop/test/daemon-merge-pass.test.ts`, `apps/desktop/test/chain-pull-request-merge.test.ts`, `apps/desktop/test/chain-pull-request.test.ts`: a sentence, or an import and a world no case used
