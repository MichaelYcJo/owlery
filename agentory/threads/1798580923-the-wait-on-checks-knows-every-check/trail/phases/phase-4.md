# Phase 4: 1798580923-the-wait-on-checks-knows-every-check

## What this phase found

**One function holds the whole rule of H3 for the three merges**, `apps/desktop/src/daemon/merge-runs.ts#runsForMerge`. The watch asks it through `merge-reads.ts#readForMerge`, and the two merges of a release through `release-merge.ts#delegatedMerge`. It judges in this order: what `head-runs.ts#headRunsOf` holds, the older run that still runs among it; the changed base; the older run that did not pass. The last asks GitHub, so it stands last, and no call is made where something before it holds. Judged against H3, "asked only where such a run stands and nothing else of the runs holds the merge".

**The question of the changed base costs no call.** The frame did not say which call asks it. It is one field more of the GraphQL query that reads the reviews (`merge-reviews.ts#REVIEWS_QUERY`), which each of the three merges makes at every read. The answer is the last of the pull request's changes of base and its reopenings. So the ordinary merge makes the calls it made at the base commit.

**A hold for a changed base has a reason of its own, `base`**, beside `running`, `failed` and `unread` (`head-runs.ts#HeadRuns`). The three judges now ask whether a hold ends by itself or was not read, and take every other as the person's `check`, so a reason added later cannot turn into a wait nobody is told of.

**Gaps of the frame filled.** The proofer reads the results.

- H3 leaves an older run that waits for an approval out of those that still run, and does not say what it is. It counts here as one that did not pass: it holds the merge where another open pull request stands on the commit, and the sentence asks for the approval in place of a rerun.
- GitHub names no pull request of a fork by the commit it stands on. Six open ones of public repositories were asked, by REST and by GraphQL, and neither gave one. So a failed run of the repository's own branch, behind a newer one of another repository's branch, holds the merge for the person with a sentence of its own and no call. A run names both repositories.
- Where the base was changed and GitHub gives no time of a run, or where its answer does not say whether the base was changed, the merge is a read that failed, as A26 has it for the other question.

**The sentence of A25 says that Owlery cannot tell which of the pull requests the failed run judged**, where the frame says that GitHub does not tell it. The frame's words are false where the two pull requests are of different branches: each run of GitHub's answer names its branch (`head_branch`) and its repository, as reads of this repository's runs on 2026-12-30 showed. The build holds the merge there as the frame asks, which costs a person one rerun or one close.

**The rule on the changed base** speaks of a run for a pull request's event, as H3 does, where the row of *Rule changes* and A27 said "a run of its head". A run that a push started says nothing of the base. The row is rewritten with it, and A27 still reads the old way.

**R4.** The build rewrote each statement the table names, and three it does not: the comment over `release-settle.ts#settleMergeOwed`, the one over `pull-request-watch.ts#readsEnded` and the opening of `run-checks.ts`. In `docs/aicd.md` the clause on the newest run of each workflow stands, since a merge still asks it, and the two older states follow in sentences of their own.

**The reads of H3 through the real `gh`, on 2026-12-30.** A script in the scratch directory called the code's own `readRuns`, `readMergeReviews`, `runsForMerge` and `othersOn` with the person's `gh`. It only read.

- #2185: two runs ended and passed, no change of base, and the merge goes in after the call of the runs and the one of the reviews. The pull requests of its head: #2185 alone, closed.
- #2184: an older run of `inspection` was cancelled behind a newer one that passed. The one call more was made, GitHub named #2184 alone, and the merge goes in.
- The 30 newest pull requests of this repository: 29 go in, and one is held by a newest run of `check` that failed.
- A public pull request whose base a person had changed after its runs were created: `reason: "base"`, with the sentence of A27. Four of eight such ones were held so, and the others by a run that ran or failed, or by nothing where each run was created after the change.
- Two public pull requests, both open on one commit: each read names the other as open there, and leaves out the ones GitHub lists for the commit whose head is another.

A merge held by a failed run beside another open pull request was found on no public repository, so its two halves were read apart, and the cases hold the whole.

**Seen red.** Each unit was broken in a clone of the branch at `6b051a70e`, one run for each break. From values, in `apps/desktop`, with the break in `--replace` and the cases in `--tests "env OWLERY_BACKGROUND=1 node scripts/test-in-electron.mjs --bail 1 <cases>"`:

```
agentic mutate src/daemon/merge-runs.ts … test/merge-runs.test.ts
agentic mutate: 13 mutants, 13 red, 0 SURVIVED, 0 with no verdict (29.0s)
```

What the runs hold themselves let go; a change of base read the other way round, and left out; a run with no time; a closed pull request, one whose head moved and the pull request itself counted as another; a full page read as none; the newer run of a fork's branch left out; the question left out; a call that failed and an answer that does not read let go; the words on an approval.

```
agentic mutate src/daemon/head-runs.ts … test/head-runs.test.ts test/merge-runs.test.ts
agentic mutate: 8 mutants, 7 red, 1 SURVIVED, 0 with no verdict (19.4s)
agentic mutate src/daemon/head-runs.ts --replace 'newer === run || ' '' … test/head-runs.test.ts
red: the cases failed against the mutation (exit 1) (4.8s)
```

An older run that still runs let go; one that waits for an approval counted as one that runs, and left out; a push's run counted for the base; each run read as the repository's own, and a fork's failed run read as one; the time of the last attempt in place of the run's creation. The survivor, the newest run counted among the older ones, got a case at `12ffb65b9`, and the second command shows it red.

```
agentic mutate src/daemon/merge-reviews.ts … test/merge-reviews.test.ts
agentic mutate: 5 mutants, 5 red, 0 SURVIVED, 0 with no verdict (13.5s)
```

An answer that does not say read as no change; GitHub's own change of base left out; an event Owlery does not know, and one with no time, read as none; the last page's answer dropped.

```
agentic mutate src/daemon/chain/pull-request.ts … test/pull-request-owed.test.ts
red: the cases failed against the mutation (exit 1) (3.9s)
agentic mutate src/daemon/release-close.ts … test/release-close.test.ts
red: the cases failed against the mutation (exit 1) (5.2s)
agentic mutate src/daemon/release-settle.ts … test/release-settle.test.ts
red: the cases failed against the mutation (exit 1) (5.0s)
agentic mutate src/daemon/run-checks.ts … test/run-checks.test.ts
red: the cases failed against the mutation (exit 1) (4.0s)
```

The first three take the reason `base` as a wait that ends by itself, and the last forgets a merge's answer for the word.

Over the running daemon, each break in a clone of its own:

| The break | The run in `apps/desktop` | Red |
|---|---|---|
| the watch and the merges of a release judge the runs alone, `runs: read.runs` in `merge-reads.ts` and in `release-merge.ts`, at `a2f410798` | `node scripts/test-in-electron.mjs test/watch-merge-runs.test.ts test/daemon-release-close.test.ts test/daemon-release-settle.test.ts test/release-merge.test.ts -t "#2128"` | `Tests 7 failed \| 1 passed \| 83 skipped (91)`: each case of the four files for A25 to A28. The one that passed is A24's |
| an older run that still runs holds nothing, in `head-runs.ts`, at `01701e9d9` | `node scripts/test-in-electron.mjs test/watch-merge-runs.test.ts` | `Tests 3 failed \| 3 passed (6)`: the case of A24, and the two of A25 that begin with such a run |

The case of A26 waited for the daemon's wait in words it does not have, so it was red in the first run for a reason of its own. It was corrected at `b16d3dab0`, and passes in each run below.

**The runs**, in `apps/desktop`:

- The 104 files of the layer `logic` that the listing prints, at `12ffb65b9`: exit 0, 2066 passed.
- The 198 of the layer `daemon`, at `a2f410798`: 2312 passed, 7 skipped and 1 failed, the case of A26 named above. The commits after it change `watch-merge-runs.test.ts` and `daemon-release-settle.test.ts` alone, and both passed since, in the next three runs.
- `watch-merge-runs.test.ts`, `watch-merge.test.ts`, `watch-merge-persons.test.ts`, `daemon-release-close.test.ts`, `daemon-release-settle.test.ts` and `release-merge.test.ts` slowed with `OWLERY_TEST_SLOW=1`, at `01701e9d9`: exit 0, 132 passed.
- The new cases of the first and the fourth and fifth of those files with each call of the stand-in for `gh` 2 seconds late, at `01701e9d9`: exit 0, 8 passed. Before it, two cases ran past the suite's bound of 30 seconds, since each waited for many calls at once. One was cut in two, and the other waits for one state at a time.
- `citations.test.ts`, `file-sizes.test.ts` and `watch-merge-runs.test.ts`, at `01701e9d9`: exit 0, 30 passed.
- Beside them, `release-merge.test.ts`, `gh-stand-in.test.ts`, `archived-pull-request.test.ts`, `merged-of-branch.test.ts`, `pull-request-send-head.test.ts`, `pull-request.test.ts` and `hand-push.test.ts` of `process`, and `daemon-open-pull-request-pane.test.ts` of `pty`, at `a2f410798`: exit 0. The rest of `process`, `pty` and `app` is the broad gate's.
- `pnpm run typecheck` and, at the top, `node scripts/documents-check.mjs`: exit 0.
- `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`: exit 0, no line.

The files come from `node apps/desktop/scripts/tests-reading.mjs` over the paths `git diff --name-only d9505aaa8 HEAD` prints, all of its layers `logic` and `daemon`, and from `git grep -lE` over `apps/desktop/test` for each changed unit and helper: `readForMerge|readMergeReviews|mergeReviewsOf|MergeReviews`, `readRuns|headRunsOf|HeadRuns|forMerge`, `delegatedMerge`, `mergeOwed|closeMergeOwed|settleMergeOwed`, `sample-gh`, `chain-run"`, `release-settle-world` and `watch-merge-cases`, each file of the layer `daemon` among the listing's. No git call was added, so no case that counts git processes is among them.

Cases that drive another program:
- `apps/desktop/test/watch-merge-runs.test.ts` "waits for an older run that still runs": the reads at 56 and 57 and the run's end at 58 stand on a judged read, shown by `firstRead` at 55; the read at 61 stands on the merge, shown by `merged` at 60
- the same file, "is the person's while a pull request of another branch", both rows: the answers set at 70 and 71 stand on a judged read, shown at 69; the reads at 73 to 75 and the way on at 76 stand on answered `readLists`, shown by `readAgain` at 39; the end stands on the merge, shown at 78
- the same file, "goes in at its first read, with one call more": the read at 84 stands on the merge, shown at 83
- the same file, "goes in nowhere while GitHub does not say": the read at 93 and the acts at 94 to 96 stand on the stored failed read, shown at 92; the window's leaving at 99 stands on the wait for the merge, shown at 98; the read at 104 stands on two more reads that asked, shown at 102, and the span at 103 is one an exit must not come in; the end stands on the store, shown at 106
- the same file, "is the person's where the base was changed": the read at 114 and the answer at 115 stand on a judged read, shown at 112; the reads at 116 and 117 and the answer at 118 stand on an answered `readLists`, shown at 116; the read at 121 stands on the merge, shown at 120
- `apps/desktop/test/daemon-release-close.test.ts` "holds the release's merge as a stop at its head while another pull request is open": the read of the remote's branch at 453 and the answers at 455 and 456 stand on the close's sentence of a running check, shown at 452; the reads at 458 and 459 and the answer at 460 stand on its sentence of the hold, shown at 457; the end stands on the closed release, shown at 461
- `apps/desktop/test/daemon-release-settle.test.ts` "holds the settle's merge as a stop at its head where its base was changed": the drop at 727 stands on the close's sentence of a running check, shown at 726; the reads at 729 and 730 and the answer at 731 stand on the sentence of the hold, shown at 728; the end stands on the sentence of the merge, shown at 732
- `apps/desktop/test/release-merge.test.ts` "judges the workflow runs as a work item's merge does": the read of the calls stands on the end of the merge the case awaited, whose programs have ended by then
- none in `apps/desktop/test/head-runs.test.ts`, `apps/desktop/test/merge-reviews.test.ts`, `apps/desktop/test/merge-runs.test.ts`, `apps/desktop/test/pull-request-owed.test.ts`, `apps/desktop/test/release-close.test.ts`, `apps/desktop/test/release-settle.test.ts`, `apps/desktop/test/run-checks.test.ts`: functions called with values; `apps/desktop/test/chain-run.ts`, `apps/desktop/test/release-settle-world.ts`, `apps/desktop/test/reviews-answer.ts`, `apps/desktop/test/watch-merge-cases.ts`: what a stand-in for `gh` answers of the reviews, the runs and the pull requests of a commit
