# Phase 3: 1798580923-the-wait-on-checks-knows-every-check

## What this phase found

**One call of the runs serves the merge and the word**, the choice `frame/plan.md` *Alternatives considered* left to the build. A merge asks in its own turn of the base, as at the base commit, and its answer then stands for the word too (`apps/desktop/src/daemon/run-checks.ts#RunChecks`). So a read of a merge given to Owlery takes 6 calls and not the 7 the frame counts: 720 an hour while a run goes on, 360 of each kind, where `frame/plan.md` *Operational impact* and F22 of `frame/grounding.md` say "up to 840". `apps/desktop/measurements/daemon-stay.md` publishes 720, and `daemon-stay-calls.test.ts` holds the calls. Judged against H2, which asks for the runs of the head and not for a call of its own.

**No read that reaches a merge waits longer than at the base commit.** Every other read of an open pull request whose list would read `passed` or `none` makes the added call, which ends at the limit every call of `gh` has, 60 seconds, and then keeps GitHub's list (A15).

**The turn of a base stands on the word**, as A12 asks. The case of `daemon-bring-up.test.ts` on a holder whose listed checks passed while a run goes on said that the turn is freed there (#1081). It now says that the turn is kept until the run has ended. `waiting` counts as running in it, and its six hours end it.

**Which failures are a run's is handed beside the list** (`ofRuns`), and not read from an entry's address: the commit status `inspection` of this repository carries the address of the run that posted it, so the address does not tell the two apart. The event of such a failure has the output `none` from its first store, and no call is made for it (A18, A19).

**A merge GitHub took is known by the checks GitHub listed.** The daemon knows it after a restart by the stored list, where an entry of H2 can stand by then, so `merge-end.ts#askedAt` leaves the entries out (A22). A merge is asked only where no listed check runs or failed, so each entry of these two states is a run's.

**Which places store the entries.** The watch's read, its adoption of a pull request opened elsewhere, the chain's stage, the press that opens one and the press of "Merge". The two merges of a release read GitHub's list and their own runs, and no surface shows their checks. A read for an archived work item stores GitHub's list alone, so the rule of `docs/architecture.md` says what an archived one shows, which the frame's row did not name.

**For phase 4.** `runsIn` reads the answer and `newestOf` gives the newest run of each workflow for an event. `headRunsOf` still judges the newest alone, so an older run that goes on is an entry of the list and holds no merge yet. `RunChecks.forMerge` is the one place where a merge asks for the runs, so a second question of A25 stands there and leaves the word as it is. `RunsRead` keeps the two judgments of one answer apart.

**The stand-in for `gh` of `apps/desktop/test/chain-run.ts` counts the reads of the runs apart** (`runReads`), as it does the comments reads, since nearly every read of an open pull request makes one and the cases that list whole calls ask about others.

**R3.** The build rewrote each statement the table marks so, and the ones it marks as standing still hold: `pull-request-checks.ts` reads GitHub's list alone, the two sentences of `docs/architecture.md` tell of the later read and of the turn's own fallback, and `docs/product.md` leaves what counts to the rule.

**Seen red.** Each unit was broken in a clone of the branch.

From values, each command run in `apps/desktop` as `agentic mutate src/daemon/<file> --replace <old> <new> … --timeout 0 --tests "node scripts/test-in-electron.mjs <cases> --bail 1"`, with the pairs named after it:

```
agentic mutate src/daemon/head-runs.ts … test/head-runs.test.ts test/run-checks.test.ts
agentic mutate: 9 mutants, 9 red, 0 SURVIVED, 0 with no verdict (53.0s)
```

An approval counted, an older run that goes on left out, an older failed run counted, `failure` alone read as failed, the address, the start, a list that does not read, a call that fails, and the checks of the answer.

```
agentic mutate src/daemon/run-checks.ts … test/run-checks.test.ts
agentic mutate: 9 mutants, 8 red, 1 SURVIVED, 0 with no verdict (55.9s)
```

The state of the pull request, each of the two words, the kept answer of a merge, the head it is kept by, the count. The one that survived puts the entries after GitHub's own checks: the list sorts by state, and none of GitHub's checks runs or failed where an entry stands, so no reader sees a difference.

```
agentic mutate src/daemon/merge-end.ts … test/merge-end.test.ts test/pull-request-watch.test.ts
agentic mutate: 3 mutants, 3 red, 0 SURVIVED, 0 with no verdict (14.0s)
agentic mutate src/daemon/pull-request-watch.ts … test/pull-request-watch.test.ts
agentic mutate: 2 mutants, 1 red, 1 SURVIVED, 0 with no verdict (12.9s)
agentic mutate src/daemon/pull-request-watch.ts --replace 'const asked = askedAt(stored);' 'const asked = asksAt(stored.head, stored);' … test/pull-request-watch.test.ts test/check-failures.test.ts
red: the cases failed against the mutation (exit 1) (11.2s)
agentic mutate src/daemon/check-failures.ts … test/check-failures.test.ts
agentic mutate: 3 mutants, 2 red, 1 SURVIVED, 0 with no verdict (15.6s)
```

The survivor of `pull-request-watch.ts` got a case, and the third command shows it red. The one of `check-failures.ts` knows a run by its name in place of its place in the list: an entry stands only where no check GitHub lists failed, so two failed checks of one name never meet there.

Over the running daemon, each break in a clone of its own at `112b0f723` or with that commit's cases, since a run of these files waits for the machine's slots. The first three are the command's, the others one replacement in the clone and one run:

```
agentic mutate src/daemon/daemon-merge-pull-request.ts --replace 'await runChecks(cli).among(fields)' '{ read: fields }' --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-merge-pull-request.test.ts -t #2128 --bail 1"
red: the cases failed against the mutation (exit 1) (5518.8s)
agentic mutate src/daemon/daemon-pull-request.ts --replace '(await runs.among(viewed)).read.checks' 'viewed.checks' --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-bring-up.test.ts -t #2128 --bail 1"
red: the cases failed against the mutation (exit 1) (5493.8s)
agentic mutate src/daemon/daemon-pull-request.ts --replace '(at) => runs.forMerge(at)' '(at) => runChecks(cli).forMerge(at)' --timeout 0 --tests "node scripts/test-in-electron.mjs test/daemon-stay-calls.test.ts --bail 1"
red: the cases failed against the mutation (exit 1) (5480.5s)
```

| The break | The run in `apps/desktop` | Red |
|---|---|---|
| the watch's read stores no run, `const among = { read, ofRuns: [] };` | `node scripts/test-in-electron.mjs test/watch-run-checks.test.ts test/daemon-stay-calls.test.ts test/watch-merge.test.ts` | `Tests 16 failed \| 33 passed (49)`: 12 cases of `watch-run-checks.test.ts`, the three changed ones of `daemon-stay-calls.test.ts` and the one of `watch-merge.test.ts` |
| the watch's read hands no failure on as a run's, `among.read, []` | `node scripts/test-in-electron.mjs test/watch-run-checks.test.ts` | `Tests 2 failed \| 13 passed (15)`: the cases of A18 and A19 |
| the adoption reads no run, and the adoption hands no failure on as a run's | the same file, one run for each | `Tests 1 failed \| 14 passed (15)` twice: the case of the look |
| the stage reads no run, and the press that opens one reads none | the same file with `--bail 1`, one `agentic mutate` for each, stopped after its first mutant | `mutant 1: red (exit 1, 3068.2s)` and `mutant 1: red (exit 1, 3082.4s)`: the case of the stage and the one of the press |
| the stage hands no failure on as a run's, and the press neither | the same file, one run for each | `Tests 1 failed \| 14 passed (15)` twice: the same two cases |
| a merge GitHub took is known by the whole stored list, `asksAt(stored.head, stored)` | `node scripts/test-in-electron.mjs test/watch-merge-persons.test.ts -t "#2128"` | `Tests 1 failed \| 12 skipped (13)`: the case of A22 |

**The runs**, in `apps/desktop`:

- The 170 files of the layer `logic` that the listing prints, at `112b0f723`: exit 0, 3434 passed.
- The 197 of the layer `daemon`. 145 files of the two layers ran before the first commit, on the code of `85f7571dd` but for a comment: 130 passed and 14 failed, in 49 cases, each on a list of calls or of waits without the added read, but the turn's case named above. Those 14 were changed and passed since. The other 158, with `daemon-merge-pull-request.test.ts`, `citations.test.ts` and `file-sizes.test.ts`, ran at `85f7571dd`: exit 0, 2247 passed and 6 skipped. The 26 that read the calls of the changed stand-in ran again at `112b0f723`: exit 0, 309 passed.
- The 12 files whose cases of the layers `daemon` and `process` changed, slowed with `OWLERY_TEST_SLOW=1`, at `112b0f723`: exit 0, 222 passed.
- `watch-run-checks.test.ts` and `daemon-merge-pull-request.test.ts` with each call of the stand-in for `gh`, and `daemon-stay-persons.test.ts` and `daemon-stay-limit.test.ts` with the program that shows notices, 2 seconds late: exit 0, 50 passed.
- Beside them, `archived-pull-request.test.ts`, `gh-stand-in.test.ts`, `hand-push.test.ts`, `merged-of-branch.test.ts`, `pull-request-send-head.test.ts` and `pull-request.test.ts` of `process`, and `daemon-open-pull-request-pane.test.ts` and `daemon-merge-pull-request-pane.test.ts` of `pty`, in runs that ended with exit 0. The rest of `process`, `pty` and `app` is the broad gate's.
- `pnpm run typecheck` and, at the top, `node scripts/documents-check.mjs`: exit 0.
- `node apps/desktop/scripts/case-candidates.mjs --new origin/release/next`: exit 0, no line.

The files come from `node apps/desktop/scripts/tests-reading.mjs` over the changed paths, all of its layers `logic` and `daemon`, and from `git grep -l` over `apps/desktop/test` for the changed fields and for the stand-in's `calls()`, which gave the files of `process` and `pty`. No git call was added, so no case that counts git processes is among them.

Cases that drive another program:
- `apps/desktop/test/watch-run-checks.test.ts` "is said to have checks that run where": the window's leaving at 113 and the reads at 111 and 112 stand on the daemon's store holding the run, shown reached by `holdsRun` at 110; the run's end at 118 stands on further reads that kept the daemon, shown by `readsOn` at 114, and the span at 116 is one an exit must not come in; the reads at 120 stand on the daemon's request to exit, which waits for the program that shows notices, shown by `exit` at 119
- the same file, "is never said to have passed between a job": the read at 126 stands on four reads of the pull request, shown by `readsOn` at 125; each change of what GitHub lists, at 130, 133 and 136, stands on the read that stored the one before, shown at 129, 131 and 134; the read at 138 stands on the exit, shown at 137
- the same file, "is read again by a daemon that starts again": the first daemon's end at 144 stands on the run in its store, shown at 143; the read at 148 and the window's leaving at 149 stand on the second daemon's read, shown by `says` at 147; the read at 151 stands on the exit, shown at 150
- the same file, "keeps a daemon no longer than the six hours": the window's leaving at 157 stands on the run in the store, shown at 156; the clock's last step at 161 stands on reads made at the step before, shown by `readsOn` at 159; the read at 163 stands on the exit, shown at 162
- the same file, "is said so by %s that opened it": the reads at 172 and 173 stand on the stage's end or the answered press, shown by the chain's rest at 170 and by the answer at 171
- the same file, "is said so by the look that finds one": the reads at 183 and 184 stand on the stored pull request, shown at 182
- the same file, "is said to have a check that failed, linked": the reads at 194, 198 and 203 stand on the store holding the failed run and on further reads, shown at 193, 195 and 197; the read at 202 stands on the event of the run's new start, shown at 201
- the same file, "tells the check that failed where no window": the window's leaving at 209 stands on the run in the store, shown at 208; the read at 212 stands on the exit, shown at 211
- the same file, "asks for no text of the run where a check": the reads at 219 and 220 stand on the stored failure and further reads, shown at 217 and 218
- the same file, "is said to have passed, as GitHub lists it": the reads at 234 and 235 and the window's leaving at 236 stand on the stored word, shown at 233; the read at 238 stands on the exit, shown at 237
- `apps/desktop/test/stay-merges.ts` `leaves`: the socket's close at 40 stands on the wait for each merge, shown at 39
- `apps/desktop/test/daemon-stay-merge.test.ts` "stays while a workflow run of the head and then a check": the run's end at 59 stands on a read that stored the check itself as running, shown at 57; the reads at 64 stand on the exit, shown at 63
- the same file, "goes on through reads that GitHub or git did not answer": each answer given back at 93 stands on both merges unread, shown at 89, and the acts at 96 and 97 on reads that judged them, shown at 94; the read at 99 stands on the exit, shown at 98
- the same file, "ends once each merge waits for the person, here as a draft" and "ends once each merge waits for %s": the run's end at 114 and at 133 stands on the end of each merge's wait, shown at 112 and at 131; the reads after stand on the exit, shown at 115 and at 134
- the same file, "holds no wait for a work item whose id is free": the drop at 158 stands on a read that judged both merges, shown at 157
- `apps/desktop/test/daemon-stay-persons.test.ts` "ends where git refused the commit": the refusing hook at 73 stands on the wait for the first merge, shown at 72; the run's end at 77 stands on the stored hold, shown at 75; the read at 80 stands on the exit, shown at 79
- the same file, "ends where the base %s once they left": the run's end at 145 stands on the end of the merge's wait and on the notice of the lapse, shown at 143; the reads at 149 stand on the exit and on both notices, shown at 146 and 148; the read at 153 stands on three more reads, shown at 152
- `apps/desktop/test/daemon-stay-limit.test.ts` "makes at the last read a merge": the changed answers at 45 to 48 stand on the end of the reads under way, shown at 44; the read at 52 stands on the last read's merge and the program's run, shown at 49, and the span at 51 is one an exit must not come in; the reads at 56 to 58 stand on the exit, shown at 54
- `apps/desktop/test/daemon-stay-calls.test.ts` "asks for the pull request and the runs", "asks for the pull request a build waits for" and "asks for a merge given to Owlery": the calls read at 135, 140 and 165 stand on a last read that ended and asked what the one before it asked, shown by `oneRead` at 82 to 89
- `apps/desktop/test/daemon-bring-up.test.ts` "keeps the turn while every check listed": the reads at 816 and 818 stand on the stored hold and on two answered reads, shown at 812 and 815; the read at 822 stands on the bring-up's merge, shown at 821
- `apps/desktop/test/daemon-merge-pull-request.test.ts` "says in what it stores that a check runs": the press at 351 stands on the watch's answered read, shown by `pressing`, and the read at 352 waits for the stored word itself
- `apps/desktop/test/watch-merge.test.ts` "holds the merge while a workflow run of the head has not ended": the read at 193 and the run's failure at 194 stand on both holds, shown at 189; the read at 197 stands on the hold of the failure, shown at 196
- the same file, "holds each merge with the release's sentence": the reads at 369 and 370 stand on an answered `readLists`, shown at 368
- `apps/desktop/test/watch-merge-persons.test.ts` "is asked no second time where a workflow run of the head began": the run's start at 238 stands on the first judged read, shown at 236; the reads at 239, 240, 250, 252 and 253 each stand on an answered `readLists`, shown by `readAgain` at 48
- `apps/desktop/test/chain-pull-request-merge.test.ts` "merges, with no client connected, the cleared pull request": the reads at 69 to 72 stand on the merge's call, shown at 65
- `apps/desktop/test/daemon-pull-request.test.ts` "reads the pull request at a client's hello and again while its checks run": the reads at 93 and 95 stand on the stored word, shown at 92
- the same file, "reads the pull request again at a `readLists` with one gh pr view": its title alone changed; the reads at 902 and 903 stand on the answered `readLists`, shown at 900
- `apps/desktop/test/gh-stand-in.test.ts` "answers the reads a merge takes" and "refuses with exit 97 a gh api": the reads at 261 to 265 and at 285 and 286 stand on the end of each program the case started, shown at 257 and 284
- none in `apps/desktop/test/chain-run.ts`: what the stand-in's lists of calls hold; `apps/desktop/test/check-failures.test.ts`, `apps/desktop/test/head-runs.test.ts`, `apps/desktop/test/pull-request-watch.test.ts`, `apps/desktop/test/run-checks.test.ts`: functions called with values
